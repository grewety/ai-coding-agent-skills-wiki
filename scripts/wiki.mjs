#!/usr/bin/env node
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  atomicWrite,
  datePattern,
  generateChangeId,
  git,
  lanes,
  laneTitle,
  monthUtc,
  moveFile,
  parseFrontmatter,
  projectNames,
  readText,
  slugPattern,
  todayUtc,
  upsertField,
  vaultRoot,
  withLock,
} from "./lib.mjs";

const help = `Usage:
  node scripts/wiki.mjs brief-new --project <name> --slug <slug> --title <title> --lane <lane>
  node scripts/wiki.mjs brief-move --project <name> --change-id <id> --lane <lane>
  node scripts/wiki.mjs brief-ship --project <name> --change-id <id> --summary <text> --commit <sha> [--receipt <sha>] [--issue <n>] [--prs <n,n>] [--date YYYY-MM-DD]
  node scripts/wiki.mjs log-new --project <name> --slug <slug> --summary <text> [--title <title>] [--date YYYY-MM-DD]
  node scripts/wiki.mjs view [--project <name>]
  node scripts/wiki.mjs reconcile
`;

function main() {
  const { positionals, values } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      root: { type: "string" },
      project: { type: "string" },
      slug: { type: "string" },
      title: { type: "string" },
      lane: { type: "string" },
      "change-id": { type: "string" },
      summary: { type: "string" },
      commit: { type: "string" },
      receipt: { type: "string", default: "none" },
      issue: { type: "string" },
      prs: { type: "string" },
      date: { type: "string" },
    },
  });
  const command = positionals[0];
  const root = path.resolve(values.root ?? vaultRoot());
  try {
    if (command === "brief-new") {
      const changeId = withLock(root, () => briefNew(root, values));
      console.log(changeId);
      return;
    }
    if (command === "brief-move") {
      withLock(root, () => briefMove(root, values));
      console.log("brief-move ok");
      return;
    }
    if (command === "brief-ship") {
      withLock(root, () => briefShip(root, values));
      console.log("brief-ship ok");
      return;
    }
    if (command === "log-new") {
      const rel = withLock(root, () => logNew(root, values));
      console.log(rel);
      return;
    }
    if (command === "view") {
      console.log(renderView(root, values.project));
      return;
    }
    if (command === "reconcile") {
      const result = reconcile(root);
      for (const message of result.messages) console.log(message);
      if (result.drift) process.exitCode = 1;
      return;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    return;
  }
  console.error(help);
  process.exitCode = 1;
}

function briefNew(root, values) {
  const project = requireProject(root, values.project);
  const lane = requireLane(values.lane);
  const title = requireSingleLine(values.title, "Title");
  const changeId = generateChangeId(values.slug);
  const destination = activeBriefPath(root, project, lane, changeId);
  if (existsSync(destination)) throw new Error(`Brief already exists: ${changeId}`);
  atomicWrite(destination, briefTemplate(project, changeId, values.slug, title, lane));
  return changeId;
}

function briefMove(root, values) {
  const project = requireProject(root, values.project);
  const lane = requireLane(values.lane);
  const changeId = requireChangeId(values["change-id"]);
  const source = locateActiveBrief(root, project, changeId);
  const destination = activeBriefPath(root, project, lane, changeId);
  let text = readText(source);
  text = upsertField(text, "project", project);
  text = upsertField(text, "lane", lane);
  text = upsertField(text, "updated", todayUtc());
  atomicWrite(source, text);
  moveFile(root, source, destination);
}

function briefShip(root, values) {
  const project = requireProject(root, values.project);
  const changeId = requireChangeId(values["change-id"]);
  const summary = requireSingleLine(values.summary, "Summary");
  if (!values.commit) throw new Error("brief-ship requires --commit");
  const date = requireDate(values.date ?? todayUtc());
  const source = locateActiveBrief(root, project, changeId);
  const destination = shippedBriefPath(root, project, monthUtc(date), changeId);
  let text = readText(source);
  text = upsertField(text, "project", project);
  text = upsertField(text, "lane", "shipped");
  text = upsertField(text, "status", "shipped");
  text = upsertField(text, "shipped_date", date);
  text = upsertField(text, "shipped_commit", values.commit);
  text = upsertField(text, "receipt_sha256", values.receipt || "none");
  if (values.issue) text = upsertField(text, "github_issue", values.issue);
  if (values.prs) text = upsertField(text, "prs", values.prs.split(",").map((p) => p.trim()).filter(Boolean).join(", "));
  text = upsertField(text, "summary", summary);
  text = upsertField(text, "updated", date);
  atomicWrite(source, text);
  moveFile(root, source, destination);
}

function logNew(root, values) {
  const project = requireProject(root, values.project);
  const slug = values.slug;
  if (!slug || !slugPattern.test(slug)) throw new Error("Expected a lowercase kebab-case --slug");
  const summary = requireSingleLine(values.summary, "Summary");
  const title = requireSingleLine(values.title ?? summary, "Title");
  const date = requireDate(values.date ?? todayUtc());
  const rel = path.posix.join("logs", monthUtc(date), `${date}-${slug}.md`);
  const destination = path.join(root, rel);
  if (existsSync(destination)) throw new Error(`Log entry already exists: ${rel}`);
  atomicWrite(destination, [
    "---",
    `title: ${title}`,
    "type: log-entry",
    `date: ${date}`,
    `project: ${project}`,
    `summary: ${summary}`,
    "---",
    "",
    `# ${title}`,
    "",
    `- **${date}** — ${summary}`,
    "",
  ].join("\n"));
  return rel;
}

function renderView(root, selectedProject) {
  const targets = selectedProject ? [requireProject(root, selectedProject)] : projectNames(root);
  const out = [];
  for (const project of targets) {
    out.push(`# ${project}`);
    for (const lane of lanes) {
      const items = readLaneBriefs(root, project, lane);
      out.push(`## ${laneTitle[lane]} (${items.length})`);
      for (const item of items) {
        const issue = item.data.github_issue ? ` (#${item.data.github_issue})` : "";
        const stage = item.data.stage ? ` · ${item.data.stage}` : "";
        out.push(`- ${item.data.change_id}${issue} [${item.data.status ?? "brief"}${stage}] — ${item.data.title ?? ""}`);
      }
    }
    const shipped = readShippedBriefs(root, project).slice(0, 5);
    out.push(`## Shipped (${shipped.length} recent)`);
    for (const item of shipped) {
      out.push(`- ${item.data.shipped_date ?? item.data.updated ?? "?"} ${item.data.change_id} (${String(item.data.shipped_commit ?? "").slice(0, 8)}) — ${item.data.summary ?? item.data.title ?? ""}`);
    }
    out.push("");
  }
  return out.join("\n").trimEnd();
}

function readLaneBriefs(root, project, lane) {
  const dir = path.join(root, "projects", project, "briefs", lane);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => {
      const file = path.join(dir, entry.name);
      return { file, data: parseFrontmatter(readText(file)).data };
    })
    .sort((a, b) => String(b.data.updated ?? "").localeCompare(String(a.data.updated ?? "")) || a.file.localeCompare(b.file));
}

function readShippedBriefs(root, project) {
  const base = path.join(root, "projects", project, "briefs", "shipped");
  if (!existsSync(base)) return [];
  const items = [];
  for (const month of readdirSync(base, { withFileTypes: true })) {
    if (!month.isDirectory()) continue;
    const dir = path.join(base, month.name);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const file = path.join(dir, entry.name);
      items.push({ file, data: parseFrontmatter(readText(file)).data });
    }
  }
  return items.sort((a, b) => String(b.data.shipped_date ?? "").localeCompare(String(a.data.shipped_date ?? "")) || b.file.localeCompare(a.file));
}

export function reconcile(root) {
  const localFile = path.join(root, "_meta", "local.md");
  if (!existsSync(localFile)) return { drift: false, messages: ["reconcile skipped: no _meta/local.md"] };
  const local = readText(localFile);
  const repoRoot = local.match(/\$REPO_ROOT`\):\*\*\s+`([^`]+)`/)?.[1];
  if (!repoRoot) throw new Error("Missing $REPO_ROOT in _meta/local.md");
  const worktreeLine = local.split("\n").find((line) => line.includes("Active Worktree"));
  const worktree = worktreeLine?.match(/`(\/[^`]+)`/)?.[1];
  const projects = projectNames(root).filter((name) => parseFrontmatter(readText(projectFile(root, name, "PROJECT.md"))).data.repo);
  if (projects.length !== 1) throw new Error("reconcile expects exactly one project with repo frontmatter");
  const project = projects[0];
  const repo = parseFrontmatter(readText(projectFile(root, project, "PROJECT.md"))).data.repo;
  const active = readLaneBriefs(root, project, "now");
  const messages = [];
  let drift = false;

  const head = git(repoRoot, ["rev-parse", "HEAD"]).stdout.trim();
  const repoPorcelain = git(repoRoot, ["--no-optional-locks", "status", "--porcelain", "--untracked-files=all"]).stdout.trim();
  if (repoPorcelain) {
    drift = true;
    messages.push(`${project} primary checkout dirty at ${head}`);
  }

  const expectedIssues = new Set();
  const expectedPulls = new Set();
  for (const item of active) {
    for (const id of idSet(item.data.github_issue)) expectedIssues.add(id);
    for (const id of idSet(item.data.prs)) expectedPulls.add(id);
  }
  const issues = ghNumbers(repo, "issue");
  const pulls = ghNumbers(repo, "pr");
  if (!sameSet(expectedIssues, issues) || !sameSet(expectedPulls, pulls)) {
    drift = true;
    messages.push(`${project} github drift: briefs/now issues ${show(expectedIssues)} pulls ${show(expectedPulls)}; github issues ${show(issues)} pulls ${show(pulls)}`);
  }

  if (worktree) {
    const wtHead = git(worktree, ["rev-parse", "HEAD"]).stdout.trim();
    const porcelain = git(worktree, ["--no-optional-locks", "status", "--porcelain", "--untracked-files=all"]).stdout.trim();
    const flag = porcelain ? "dirty" : "clean";
    const matched = active.find((item) => item.data.worktree_head === wtHead);
    if (active.length === 0) {
      drift = true;
      messages.push(`${project} worktree drift: Active Worktree present (${flag} ${wtHead}) but briefs/now/ is empty`);
    } else if (active.some((item) => item.data.worktree_head) && !matched) {
      drift = true;
      messages.push(`${project} worktree drift: actual ${flag} ${wtHead} does not match any briefs/now/ worktree_head`);
    }
  }

  if (!drift) {
    messages.push(`reconcile ok (${project} main ${head.slice(0, 8)}; active ${active.length}; issues ${show(issues)}; pulls ${show(pulls)})`);
  }
  return { drift, messages };
}

function ghNumbers(repo, kind) {
  const result = spawnSync("gh", [kind, "list", "--repo", repo, "--state", "open", "--json", "number"], { encoding: "utf8" });
  if (result.status !== 0) throw new Error((result.stderr || `gh ${kind} list failed`).trim());
  const rows = JSON.parse(result.stdout || "[]");
  return new Set(rows.map((row) => row.number));
}

function idSet(value) {
  if (value == null) return new Set();
  const text = String(value).trim();
  if (!text || text === "none" || text === "null") return new Set();
  return new Set(
    text
      .split(/[\s,]+/)
      .map((part) => Number(part.replace(/[^\d]/g, "")))
      .filter((num) => Number.isInteger(num) && num > 0),
  );
}

function sameSet(left, right) {
  if (left.size !== right.size) return false;
  for (const value of left) if (!right.has(value)) return false;
  return true;
}

function show(values) {
  return values.size ? [...values].sort((a, b) => a - b).join(",") : "none";
}

function briefTemplate(project, changeId, slug, title, lane) {
  return [
    "---",
    `title: Change Brief — ${title}`,
    "type: brief",
    `project: ${project}`,
    `slug: ${slug}`,
    `change_id: ${changeId}`,
    "github_issue: null",
    `lane: ${lane}`,
    "status: brief",
    `updated: ${todayUtc()}`,
    "---",
    "",
    `# Change Brief: ${title}`,
    "",
    "## Goal",
    "",
    "## Scope",
    "",
    "## Hard Invariants",
    "",
    "## Non-Goals",
    "",
    "## Done Looks Like",
    "",
  ].join("\n");
}

function activeBriefPath(root, project, lane, changeId) {
  return path.join(root, "projects", project, "briefs", lane, `${changeId}.md`);
}

function shippedBriefPath(root, project, yearMonth, changeId) {
  return path.join(root, "projects", project, "briefs", "shipped", yearMonth, `${changeId}.md`);
}

function locateActiveBrief(root, project, changeId) {
  const matches = lanes
    .map((lane) => activeBriefPath(root, project, lane, changeId))
    .filter((file) => existsSync(file));
  if (matches.length === 0) throw new Error(`Missing active brief ${changeId}`);
  if (matches.length > 1) throw new Error(`Duplicate active brief ${changeId}`);
  return matches[0];
}

function projectFile(root, project, name) {
  return path.join(root, "projects", project, name);
}

function requireProject(root, project) {
  if (!project || !projectNames(root).includes(project)) throw new Error(`Unknown project ${project ?? ""}`.trim());
  return project;
}

function requireLane(lane) {
  if (!lanes.includes(lane)) throw new Error("lane must be now, next, later, or parked");
  return lane;
}

function requireChangeId(changeId) {
  if (!changeId) throw new Error("Missing change id");
  return changeId;
}

function requireSingleLine(value, label) {
  if (!value || /[\]|\n\r]/.test(value)) throw new Error(`${label} must be a single line without ] or |`);
  return value;
}

function requireDate(value) {
  if (!datePattern.test(value)) throw new Error("date must be YYYY-MM-DD");
  return value;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
