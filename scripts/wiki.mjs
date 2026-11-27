#!/usr/bin/env node
import { existsSync, unlinkSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  atomicWrite,
  generateChangeId,
  git,
  lanes,
  laneTitle,
  parseFrontmatter,
  projectNames,
  readText,
  todayUtc,
  upsertField,
  vaultRoot,
  withLock,
} from "./lib.mjs";

const help = `Usage:
  node scripts/wiki.mjs brief-new --project <name> --slug <slug> --title <title> --lane <lane>
  node scripts/wiki.mjs brief-move --project <name> --change-id <id> --lane <lane>
  node scripts/wiki.mjs brief-ship --project <name> --change-id <id> --summary <text> --commit <sha> [--receipt <sha>] [--issue <n>] [--prs <n,n>]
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
  const title = requireTitle(values.title);
  const changeId = generateChangeId(values.slug);
  const destination = briefPath(root, project, changeId);
  if (existsSync(destination)) throw new Error(`Brief already exists: ${changeId}`);
  atomicWrite(destination, briefTemplate(project, changeId, values.slug, title, lane));
  const bullet = `- **[[${briefLink(project, changeId)}]]** — ${title}`;
  insertUnderLane(projectFile(root, project, "TRAIN.md"), lane, bullet);
  insertIndexBrief(path.join(root, "index.md"), project, changeId, title);
  return changeId;
}

function briefMove(root, values) {
  const project = requireProject(root, values.project);
  const lane = requireLane(values.lane);
  const changeId = values["change-id"];
  const source = briefPath(root, project, changeId);
  if (!existsSync(source)) throw new Error(`Missing brief ${changeId}`);
  atomicWrite(source, upsertField(upsertField(readText(source), "lane", lane), "updated", todayUtc()));
  const train = projectFile(root, project, "TRAIN.md");
  const { text, bullet } = takeLine(readText(train), `[[${briefLink(project, changeId)}]]`);
  atomicWrite(train, text);
  insertUnderLane(train, lane, bullet);
}

function briefShip(root, values) {
  const project = requireProject(root, values.project);
  const changeId = values["change-id"];
  const summary = requireTitle(values.summary);
  if (!values.commit) throw new Error("brief-ship requires --commit");
  const source = briefPath(root, project, changeId);
  if (!existsSync(source)) throw new Error(`Missing brief ${changeId}`);
  const date = todayUtc();
  let text = readText(source);
  text = upsertField(text, "status", "archived");
  text = upsertField(text, "lane", "archived");
  text = upsertField(text, "shipped_commit", values.commit);
  text = upsertField(text, "receipt_sha256", values.receipt || "none");
  text = upsertField(text, "updated", date);
  const archived = path.join(root, "projects", project, "briefs", "archive", `${date}-${changeId}.md`);
  atomicWrite(archived, text);
  unlinkSync(source);
  const link = `[[${briefLink(project, changeId)}]]`;
  const train = projectFile(root, project, "TRAIN.md");
  atomicWrite(train, takeLine(readText(train), link).text);
  const index = path.join(root, "index.md");
  atomicWrite(index, takeLine(readText(index), link).text);
  appendShipped(root, project, { date, changeId, summary, commit: values.commit, receipt: values.receipt || "none", issue: values.issue, prs: values.prs });
  prependLog(path.join(root, "log.md"), `- **${date}** — Shipped \`${changeId}\` (${summary}).`);
  clearState(root, project, changeId);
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
  const state = readText(projectFile(root, project, "STATE.md"));
  const repo = parseFrontmatter(readText(projectFile(root, project, "PROJECT.md"))).data.repo;
  const messages = [];
  let drift = false;
  const head = git(repoRoot, ["rev-parse", "HEAD"]).stdout.trim();
  const baseline = state.match(/^- \*\*Baseline:\*\* `([0-9a-f]{40})`$/m)?.[1];
  if (baseline !== head) {
    drift = true;
    messages.push(`${project} baseline drift: state ${baseline ?? "missing"} head ${head}`);
  }
  const issues = ghNumbers(repo, "issue");
  const pulls = ghNumbers(repo, "pr");
  const open = state.match(/^- \*\*Open GitHub State:\*\* issues ([^;]+); pulls (.+)$/m);
  if (!open || !sameSet(idSet(open[1]), issues) || !sameSet(idSet(open[2]), pulls)) {
    drift = true;
    messages.push(`${project} github drift: state issues ${show(idSet(open?.[1]))} pulls ${show(idSet(open?.[2]))}; github issues ${show(issues)} pulls ${show(pulls)}`);
  }
  if (worktree) {
    const wtHead = git(worktree, ["rev-parse", "HEAD"]).stdout.trim();
    const porcelain = git(worktree, ["--no-optional-locks", "status", "--porcelain", "--untracked-files=all"]).stdout.trim();
    const flag = porcelain ? "dirty" : "clean";
    const recorded = state.match(/^- \*\*Worktree:\*\* (clean|dirty) \(`([0-9a-f]{40})`\)$/m);
    if (!recorded || recorded[1] !== flag || recorded[2] !== wtHead) {
      drift = true;
      messages.push(`${project} worktree drift: state ${recorded?.[1] ?? "missing"} ${recorded?.[2] ?? "missing"} actual ${flag} ${wtHead}`);
    }
  }
  if (!drift) messages.push("reconcile ok");
  return { drift, messages };
}

function ghNumbers(repo, kind) {
  const result = spawnSync("gh", [kind, "list", "--repo", repo, "--state", "open", "--json", "number"], { encoding: "utf8" });
  if (result.status !== 0) throw new Error((result.stderr || `gh ${kind} list failed`).trim());
  const rows = JSON.parse(result.stdout || "[]");
  return new Set(rows.map((row) => row.number));
}

function idSet(value) {
  if (!value || value.trim() === "none") return new Set();
  return new Set(value.trim().split(/\s+/).map((part) => Number(part.replace(/[^\d]/g, ""))));
}

function sameSet(left, right) {
  if (left.size !== right.size) return false;
  for (const value of left) if (!right.has(value)) return false;
  return true;
}

function show(values) {
  return values.size ? [...values].sort((a, b) => a - b).join(",") : "none";
}

function clearState(root, project, changeId) {
  const file = projectFile(root, project, "STATE.md");
  const previous = readText(file);
  const title = parseFrontmatter(previous).data.title ?? `Live State — ${project}`;
  const keep = previous.split("\n").filter((line) =>
    /^- \*\*Baseline:\*\* /.test(line) ||
    /^- \*\*Open GitHub State:\*\* /.test(line) ||
    /^- \*\*Worktree:\*\* /.test(line));
  const role = parseFrontmatter(readText(projectFile(root, project, "PROJECT.md"))).data.role;
  const next = role === "self-improvement"
    ? "Append process mistakes to `corrections.md`. Promote one only after an operator decision."
    : "Choose the next item on TRAIN.md.";
  atomicWrite(file, [
    "---",
    `title: ${title}`,
    "type: state",
    `updated: ${todayUtc()}`,
    "---",
    "",
    "# Live State",
    "",
    "- **Active Change:** none",
    "- **Stage:** idle",
    `- **Last Shipped:** \`${changeId}\``,
    `- **Next Action:** ${next}`,
    ...keep,
    "",
  ].join("\n"));
}

function appendShipped(root, project, row) {
  const projectText = readText(projectFile(root, project, "PROJECT.md"));
  const repo = parseFrontmatter(projectText).data.repo;
  const file = projectFile(root, project, "SHIPPED.md");
  let text = readText(file);
  if (!text.endsWith("\n")) text += "\n";
  text += `| ${row.date} | \`${row.changeId}\` | ${githubCell(repo, "issues", row.issue)} | ${githubCell(repo, "pull", row.prs)} | \`${row.commit}\` | \`${row.receipt}\` | ${row.summary} |\n`;
  atomicWrite(file, text);
}

function githubCell(repo, kind, value) {
  if (!value || value === "none") return "—";
  const numbers = String(value).split(",").map((part) => part.trim()).filter(Boolean);
  if (!repo) return numbers.map((number) => `#${number}`).join(", ");
  return numbers.map((number) => `[#${number}](https://github.com/${repo}/${kind}/${number})`).join(", ");
}

function prependLog(file, entry) {
  const lines = readText(file).split("\n");
  const index = lines.findIndex((line) => line.startsWith("- **"));
  if (index < 0) throw new Error("log.md has no activity entries");
  lines.splice(index, 0, entry);
  atomicWrite(file, lines.join("\n"));
}

function insertUnderLane(file, lane, bullet) {
  const lines = readText(file).split("\n");
  const index = lines.findIndex((line) => new RegExp(`^##\\s+${laneTitle[lane]}\\b`).test(line));
  if (index < 0) throw new Error(`Missing ${laneTitle[lane]} section`);
  lines.splice(index + 1, 0, bullet);
  atomicWrite(file, lines.join("\n"));
}

function insertIndexBrief(file, project, changeId, title) {
  const lines = readText(file).split("\n");
  let inProject = false;
  let insertAt = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const header = lines[i].match(/^- \*\*(.+)\*\*/);
    if (header) {
      if (inProject) break;
      inProject = header[1] === project;
      continue;
    }
    if (inProject && /Active\/Upcoming Briefs:/.test(lines[i])) {
      insertAt = i + 1;
      break;
    }
  }
  if (insertAt < 0) throw new Error(`index.md has no Active/Upcoming Briefs list for ${project}`);
  lines.splice(insertAt, 0, `    - [[${briefLink(project, changeId)}]] — ${title}`);
  atomicWrite(file, lines.join("\n"));
}

function takeLine(text, token) {
  const lines = text.split("\n");
  const index = lines.findIndex((line) => line.includes(token));
  if (index < 0) throw new Error(`Missing link ${token}`);
  const [bullet] = lines.splice(index, 1);
  return { text: lines.join("\n"), bullet };
}

function briefTemplate(project, changeId, slug, title, lane) {
  return [
    "---",
    `title: Change Brief — ${title}`,
    "type: brief",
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

function briefLink(project, changeId) {
  return `projects/${project}/briefs/${changeId}`;
}

function briefPath(root, project, changeId) {
  if (!changeId) throw new Error("Missing change id");
  return path.join(root, "projects", project, "briefs", `${changeId}.md`);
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

function requireTitle(title) {
  if (!title || /[\]|\n\r]/.test(title)) throw new Error("Title must be a single line without ] or |");
  return title;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
