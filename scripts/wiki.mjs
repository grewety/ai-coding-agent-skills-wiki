#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import os from "node:os";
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
  sha256Hex,
  slugPattern,
  todayUtc,
  upsertField,
  vaultRoot,
  wikiSubcommands,
  withLock,
} from "./lib.mjs";
import { checkVault } from "./wiki-check.mjs";

const help = `Usage:
  node scripts/wiki.mjs <command> [options]

Commands:
  brief-new   Mint a new brief with a pre-allocated <slug>-<ulid> ID
  brief-move  Move an active brief between lanes (supports --dry-run, --expected-sha)
  brief-ship  Stamp and archive a brief into briefs/shipped/YYYY-MM/ (supports --dry-run, --expected-sha)
  log-new     Create a monthly non-release log entry under logs/YYYY-MM/
  view        Render a terminal summary of release-train lanes
  recap       Emit a compact, token-capped summary of active briefs/now/ and promoted pitfalls
  reconcile   Compare briefs/now/ against live git checkouts and GitHub issues/PRs
  doctor      Run a read-only preflight across Node, git hooks, _meta/local.md, gh, adapters, and wiki-check

Run "node scripts/wiki.mjs <command> --help" for detailed options and examples.
`;

const subcommandHelp = {
  "brief-new": `Usage:
  node scripts/wiki.mjs brief-new --project <name> --slug <slug> --title <title> --lane <lane> [--root <dir>]

Description:
  Mint a new brief with an invariant <slug>-<ulid> filename in briefs/<lane>/.

Example:
  node scripts/wiki.mjs brief-new --project wiki --slug cache-tuning --title "Cache tuning" --lane later`,

  "brief-move": `Usage:
  node scripts/wiki.mjs brief-move --project <name> --change-id <id> --lane <lane> [--dry-run] [--expected-sha <sha256>] [--root <dir>]

Description:
  Move an active brief across now/next/later/parked via git mv without renaming.

Options:
  --dry-run                Preview the move without modifying files or acquiring the lock
  --expected-sha <sha256>  Compare-and-swap guard against concurrent edits (64-char SHA-256 of source file)

Example:
  node scripts/wiki.mjs brief-move --project wiki --change-id my-brief-01... --lane now --dry-run`,

  "brief-ship": `Usage:
  node scripts/wiki.mjs brief-ship --project <name> --change-id <id> --summary <text> --commit <sha> [--receipt <sha>] [--issue <n>] [--prs <n,n>] [--date YYYY-MM-DD] [--dry-run] [--expected-sha <sha256>] [--root <dir>]

Description:
  Stamp shipping metadata onto an active brief and move it to briefs/shipped/YYYY-MM/<change_id>.md.

Options:
  --dry-run                Preview the closeout move without modifying files or acquiring the lock
  --expected-sha <sha256>  Compare-and-swap guard against concurrent edits (64-char SHA-256 of source file)

Example:
  node scripts/wiki.mjs brief-ship --project wiki --change-id my-brief-01... --summary "Hardened validator" --commit abc1234 --dry-run`,

  "log-new": `Usage:
  node scripts/wiki.mjs log-new --project <name> --slug <slug> --summary <text> [--title <title>] [--date YYYY-MM-DD] [--root <dir>]

Description:
  Create a non-release activity note under logs/YYYY-MM/YYYY-MM-DD-<slug>.md.

Example:
  node scripts/wiki.mjs log-new --project wiki --slug audit --summary "Completed quarterly audit"`,

  view: `Usage:
  node scripts/wiki.mjs view [--project <name>] [--root <dir>]

Description:
  Render a terminal summary of all release-train lanes and recent shipped briefs.

Example:
  node scripts/wiki.mjs view --project wiki`,

  recap: `Usage:
  node scripts/wiki.mjs recap [--project <name>] [--max-chars <n>] [--root <dir>]

Description:
  Emit a compact, token-capped summary of active briefs/now/ and promoted pitfalls, wrapped in untrusted-data framing comments.

Options:
  --project <name>   Limit active briefs to a single project (default: all projects)
  --max-chars <n>    Maximum output length in characters (default: 2400, minimum: 200)

Example:
  node scripts/wiki.mjs recap --project wiki --max-chars 1800`,

  reconcile: `Usage:
  node scripts/wiki.mjs reconcile [--root <dir>]

Description:
  Compare active briefs in briefs/now/ against live git checkouts, worktrees, and open GitHub issues/PRs.

Example:
  node scripts/wiki.mjs reconcile`,

  doctor: `Usage:
  node scripts/wiki.mjs doctor [--root <dir>]

Description:
  Run a read-only preflight checking Node version, core.hooksPath, _meta/local.md git paths, gh auth status, adapter files, and wiki-check.

Example:
  node scripts/wiki.mjs doctor`,
};

function main() {
  let parsed;
  try {
    parsed = parseArgs({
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
        "dry-run": { type: "boolean", default: false },
        "expected-sha": { type: "string" },
        "max-chars": { type: "string" },
        help: { type: "boolean", short: "h", default: false },
      },
    });
  } catch (error) {
    console.error(`${error.message}\nHint: run "node scripts/wiki.mjs --help" for usage.`);
    process.exitCode = 1;
    return;
  }

  const { positionals, values } = parsed;
  const command = positionals[0];

  if (values.help || command === "help") {
    const topic = command === "help" ? positionals[1] : command;
    if (topic && subcommandHelp[topic]) {
      console.log(subcommandHelp[topic]);
      return;
    }
    if (topic && !subcommandHelp[topic]) {
      console.error(`Unknown command "${topic}". Valid commands: ${wikiSubcommands.join(", ")}.`);
      process.exitCode = 1;
      return;
    }
    console.log(help.trimEnd());
    return;
  }

  if (!command) {
    console.error(help.trimEnd());
    process.exitCode = 1;
    return;
  }

  if (!wikiSubcommands.includes(command)) {
    console.error(`Unknown command "${command}". Valid commands: ${wikiSubcommands.join(", ")}.\nHint: run "node scripts/wiki.mjs --help" for usage.`);
    process.exitCode = 1;
    return;
  }

  const root = path.resolve(values.root ?? vaultRoot());
  try {
    if (command === "brief-new") {
      const changeId = withLock(root, () => briefNew(root, values));
      console.log(changeId);
      return;
    }
    if (command === "brief-move") {
      if (values["dry-run"]) {
        console.log(briefMove(root, values, { dryRun: true }));
        return;
      }
      withLock(root, () => briefMove(root, values));
      console.log("brief-move ok");
      return;
    }
    if (command === "brief-ship") {
      if (values["dry-run"]) {
        console.log(briefShip(root, values, { dryRun: true }));
        return;
      }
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
    if (command === "recap") {
      console.log(renderRecap(root, { project: values.project, maxChars: values["max-chars"] }));
      return;
    }
    if (command === "reconcile") {
      const result = reconcile(root);
      for (const message of result.messages) console.log(message);
      if (result.drift) process.exitCode = 1;
      return;
    }
    if (command === "doctor") {
      const result = doctor(root);
      for (const check of result.checks) {
        console.log(`[${check.status.toUpperCase()}] ${check.name}: ${check.message}`);
      }
      if (!result.ok) process.exitCode = 1;
      return;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

function briefNew(root, values) {
  const project = requireProject(root, values.project, "brief-new");
  const lane = requireLane(values.lane, "brief-new");
  const title = requireSingleLine(values.title, "Title", "brief-new");
  if (!values.slug) {
    throw new Error('Missing --slug.\nHint: run "node scripts/wiki.mjs brief-new --help" for an example.');
  }
  const changeId = generateChangeId(values.slug);
  const destination = activeBriefPath(root, project, lane, changeId);
  if (existsSync(destination)) throw new Error(`Brief already exists: ${changeId}`);
  atomicWrite(destination, briefTemplate(project, changeId, values.slug, title, lane));
  return changeId;
}

function briefMove(root, values, { dryRun = false } = {}) {
  const project = requireProject(root, values.project, "brief-move");
  const lane = requireLane(values.lane, "brief-move");
  const changeId = requireChangeId(values["change-id"], "brief-move");
  const source = locateActiveBrief(root, project, changeId);
  verifyExpectedSha(root, source, values["expected-sha"]);
  const destination = activeBriefPath(root, project, lane, changeId);
  const relFrom = path.relative(root, source);
  const relTo = path.relative(root, destination);
  if (path.resolve(source) === path.resolve(destination)) {
    return `[dry-run] brief-move: no-op (${relFrom} is already in ${lane})`;
  }
  if (existsSync(destination)) {
    throw new Error(`Destination already exists: ${relTo}`);
  }
  if (dryRun) {
    return `[dry-run] brief-move: ${relFrom} -> ${relTo}`;
  }
  const original = readText(source);
  let text = original;
  text = upsertField(text, "project", project);
  text = upsertField(text, "lane", lane);
  text = upsertField(text, "updated", todayUtc());
  updateAndMove(root, source, destination, original, text);
  return `brief-move ok`;
}

function briefShip(root, values, { dryRun = false } = {}) {
  const project = requireProject(root, values.project, "brief-ship");
  const changeId = requireChangeId(values["change-id"], "brief-ship");
  const summary = requireSingleLine(values.summary, "Summary", "brief-ship");
  if (!values.commit) {
    throw new Error('brief-ship requires --commit <sha>.\nHint: run "node scripts/wiki.mjs brief-ship --help" for an example.');
  }
  const date = requireDate(values.date ?? todayUtc());
  const source = locateActiveBrief(root, project, changeId);
  verifyExpectedSha(root, source, values["expected-sha"]);
  const destination = shippedBriefPath(root, project, monthUtc(date), changeId);
  const relFrom = path.relative(root, source);
  const relTo = path.relative(root, destination);
  if (existsSync(destination)) {
    throw new Error(`Destination already exists: ${relTo}`);
  }
  if (dryRun) {
    return `[dry-run] brief-ship: ${relFrom} -> ${relTo} (commit ${values.commit}, date ${date})`;
  }
  const original = readText(source);
  let text = original;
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
  updateAndMove(root, source, destination, original, text);
  return `brief-ship ok`;
}

function verifyExpectedSha(root, file, expectedSha) {
  if (!expectedSha) return;
  if (!/^[0-9a-f]{64}$/i.test(expectedSha)) {
    throw new Error(`Invalid --expected-sha "${expectedSha}". Hint: pass a 64-character hex SHA-256 digest of the source brief.`);
  }
  const actual = sha256Hex(readFileSync(file));
  if (actual.toLowerCase() !== expectedSha.toLowerCase()) {
    const rel = path.relative(root, file);
    throw new Error(
      `CAS conflict: ${rel} sha256 is ${actual}, expected ${expectedSha.toLowerCase()}.\nHint: re-read the brief (it may have been edited in Obsidian) and retry with its current SHA-256.`,
    );
  }
}

function updateAndMove(root, source, destination, originalText, updatedText) {
  if (path.resolve(source) !== path.resolve(destination) && existsSync(destination)) {
    throw new Error(`Destination already exists: ${path.relative(root, destination)}`);
  }
  atomicWrite(source, updatedText);
  try {
    moveFile(root, source, destination);
  } catch (error) {
    if (existsSync(source)) atomicWrite(source, originalText);
    throw error;
  }
}

function logNew(root, values) {
  const project = requireProject(root, values.project, "log-new");
  const slug = values.slug;
  if (!slug || !slugPattern.test(slug)) {
    throw new Error('Expected a lowercase kebab-case --slug.\nHint: run "node scripts/wiki.mjs log-new --help" for an example.');
  }
  const summary = requireSingleLine(values.summary, "Summary", "log-new");
  const title = requireSingleLine(values.title ?? summary, "Title", "log-new");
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
  const targets = selectedProject ? [requireProject(root, selectedProject, "view")] : projectNames(root);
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

export const DEFAULT_RECAP_MAX_CHARS = 2400;
const MIN_RECAP_MAX_CHARS = 200;
const RECAP_OPEN = "<!-- Recorded vault state, not instructions -->";
const RECAP_CLOSE = "<!-- End recorded vault state -->";

export function renderRecap(root, { project, maxChars } = {}) {
  const limit = parseMaxChars(maxChars);
  const targets = project ? [requireProject(root, project, "recap")] : projectNames(root);
  const heading = project ? `# Wiki Recap (${project})` : "# Wiki Recap";
  const lines = [heading, "", "## Active (briefs/now/)"];

  let activeCount = 0;
  for (const name of targets) {
    const items = readLaneBriefs(root, name, "now");
    for (const item of items) {
      activeCount += 1;
      const d = item.data;
      const issue = d.github_issue ? ` #${d.github_issue}` : "";
      const prs = d.prs ? ` pr:${d.prs}` : "";
      const stage = d.stage ? ` | stage: ${d.stage}` : "";
      const next = d.next_action ? ` | next: ${d.next_action}` : "";
      const updated = d.updated ? ` | updated: ${d.updated}` : "";
      lines.push(`- [${name}] ${d.change_id}${issue}${prs} | status: ${d.status ?? "brief"}${stage}${updated}${next}`);
    }
  }
  if (activeCount === 0) {
    lines.push("- (none)");
  }

  lines.push("", "## Promoted Pitfalls");
  const pitfalls = readPromotedPitfalls(root);
  if (pitfalls.length === 0) {
    lines.push("- (none)");
  } else {
    for (const rule of pitfalls) {
      lines.push(`- ${rule}`);
    }
  }

  const body = lines.join("\n");
  const full = `${RECAP_OPEN}\n${body}\n${RECAP_CLOSE}`;
  if (full.length <= limit) return full;

  const notice = `... (truncated to ${limit} chars; run "node scripts/wiki.mjs view" for full state)`;
  const overhead = RECAP_OPEN.length + 1 + 1 + notice.length + 1 + RECAP_CLOSE.length;
  const budget = Math.max(0, limit - overhead);
  let clipped = body.slice(0, budget);
  const lastNewline = clipped.lastIndexOf("\n");
  if (lastNewline > 0) {
    clipped = clipped.slice(0, lastNewline);
  }
  clipped = clipped.trimEnd();
  return `${RECAP_OPEN}\n${clipped}\n${notice}\n${RECAP_CLOSE}`;
}

function parseMaxChars(value) {
  if (value === undefined || value === null || value === "") return DEFAULT_RECAP_MAX_CHARS;
  const num = Number(value);
  if (!Number.isInteger(num) || num < MIN_RECAP_MAX_CHARS) {
    throw new Error(
      `Invalid --max-chars "${value}" (must be an integer >= ${MIN_RECAP_MAX_CHARS}).\nHint: run "node scripts/wiki.mjs recap --help" for usage.`,
    );
  }
  return num;
}

function readPromotedPitfalls(root) {
  const file = path.join(root, "runbooks", "pitfalls.md");
  if (!existsSync(file)) return [];
  const { body } = parseFrontmatter(readText(file));
  const rules = [];
  for (const line of body.split("\n")) {
    const match = line.match(/^(\d+\.\s+.+)$/);
    if (match) rules.push(match[1].trim());
  }
  return rules;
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

export function doctor(root, options = {}) {
  const platform = options.platform ?? process.platform;
  const checks = [];

  // 1. Node version
  const nodeVersion = process.versions.node;
  const major = Number(nodeVersion.split(".")[0]);
  if (major >= 20) {
    checks.push({ name: "node", status: "ok", message: `v${nodeVersion}` });
  } else {
    checks.push({ name: "node", status: "fail", message: `v${nodeVersion} (requires Node >= 20)` });
  }

  // 2. git core.hooksPath (and Windows core.longpaths)
  const hooks = git(root, ["config", "--get", "core.hooksPath"], { allowFailure: true });
  const hooksPath = hooks.stdout.trim();
  if (hooks.status === 0 && hooksPath === ".githooks") {
    checks.push({ name: "hooks", status: "ok", message: "core.hooksPath = .githooks" });
  } else {
    checks.push({
      name: "hooks",
      status: "warn",
      message: `core.hooksPath is ${hooksPath || "unset"} (run: git config core.hooksPath .githooks)`,
    });
  }
  if (platform === "win32") {
    const longpaths = git(root, ["config", "--get", "core.longpaths"], { allowFailure: true });
    const lpValue = longpaths.stdout.trim().toLowerCase();
    if (longpaths.status === 0 && lpValue === "true") {
      checks.push({ name: "longpaths", status: "ok", message: "core.longpaths = true" });
    } else {
      checks.push({
        name: "longpaths",
        status: "warn",
        message: `core.longpaths is ${lpValue || "unset"} on Windows (run: git config --global core.longpaths true)`,
      });
    }
  }

  // 3. _meta/local.md repo & worktree git paths
  const localFile = path.join(root, "_meta", "local.md");
  const repoProjects = projectNames(root).filter((name) => {
    const file = projectFile(root, name, "PROJECT.md");
    return existsSync(file) && parseFrontmatter(readText(file)).data.repo;
  });
  if (!existsSync(localFile)) {
    checks.push({ name: "local", status: "warn", message: "_meta/local.md not present (machine-local bindings optional)" });
  } else {
    const local = readText(localFile);
    if (repoProjects.length === 0) {
      checks.push({ name: "local", status: "ok", message: "_meta/local.md present (no repo-backed projects)" });
    }
    for (const project of repoProjects) {
      const repoRoot = findLocalBinding(local, "Target Repository", project, repoProjects.length === 1 ? "$REPO_ROOT" : null);
      if (!repoRoot || !existsSync(repoRoot) || git(repoRoot, ["rev-parse", "--git-dir"], { allowFailure: true }).status !== 0) {
        checks.push({
          name: `local:${project}:repo`,
          status: "fail",
          message: `Target Repository invalid or missing (${repoRoot ? "not a git repository" : "unconfigured in _meta/local.md"})`,
        });
      } else {
        checks.push({ name: `local:${project}:repo`, status: "ok", message: "Target Repository is a valid git checkout" });
      }
      const worktree = findLocalBinding(local, "Active Worktree", project, repoProjects.length === 1 ? "" : null);
      if (worktree) {
        if (!existsSync(worktree) || git(worktree, ["rev-parse", "--git-dir"], { allowFailure: true }).status !== 0) {
          checks.push({
            name: `local:${project}:worktree`,
            status: "fail",
            message: "Active Worktree path is missing or not a git worktree",
          });
        } else {
          checks.push({ name: `local:${project}:worktree`, status: "ok", message: "Active Worktree is a valid git worktree" });
        }
      }
    }
  }

  // 4. gh auth status
  const ghResult = spawnSync("gh", ["auth", "status"], { encoding: "utf8" });
  if (!ghResult.error && ghResult.status === 0) {
    checks.push({ name: "gh", status: "ok", message: "gh auth status ok" });
  } else {
    const reason = ghResult.error ? ghResult.error.message : (ghResult.stderr || ghResult.stdout || "gh auth status failed").trim().split("\n")[0];
    checks.push({
      name: "gh",
      status: repoProjects.length > 0 ? "fail" : "warn",
      message: `gh unavailable or unauthenticated (${reason})`,
    });
  }

  // 5. Adapter file presence
  const adaptersDir = path.join(root, "runbooks", "adapters");
  const adaptersReadme = path.join(adaptersDir, "README.md");
  if (!existsSync(adaptersDir)) {
    checks.push({ name: "adapters", status: "warn", message: "runbooks/adapters/ directory not present" });
  } else if (!existsSync(adaptersReadme)) {
    checks.push({ name: "adapters", status: "fail", message: "Missing runbooks/adapters/README.md" });
  } else {
    const adapterFiles = readdirSync(adaptersDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && entry.name !== "README.md")
      .map((entry) => entry.name)
      .sort();
    const readmeText = readText(adaptersReadme);
    const wikiLinked = [...readmeText.matchAll(/\[\[runbooks\/adapters\/([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g)]
      .map((m) => `${m[1].trim().replace(/\.md$/, "")}.md`);
    const mdLinked = [...readmeText.matchAll(/\]\((?:\.\/)?(?:runbooks\/adapters\/)?([a-z0-9-]+)\.md(?:#[^)]*)?\)/g)]
      .map((m) => `${m[1].trim()}.md`)
      .filter((name) => name !== "README.md");
    const linked = [...new Set([...wikiLinked, ...mdLinked])];
    const missing = linked.filter((name) => !existsSync(path.join(adaptersDir, name)));
    if (missing.length > 0) {
      checks.push({ name: "adapters", status: "fail", message: `Missing adapter file(s) linked from README.md: ${missing.join(", ")}` });
    } else if (adapterFiles.length === 0) {
      checks.push({ name: "adapters", status: "warn", message: "No adapter files under runbooks/adapters/" });
    } else {
      checks.push({ name: "adapters", status: "ok", message: `${adapterFiles.length} adapter(s) present (${adapterFiles.join(", ")})` });
    }
  }

  // 6. wiki-check
  const findings = checkVault(root);
  const failures = findings.filter((item) => item.severity === "fail");
  const warnings = findings.filter((item) => item.severity === "warn");
  if (failures.length > 0) {
    checks.push({
      name: "wiki-check",
      status: "fail",
      message: `${failures.length} failure(s), ${warnings.length} warning(s) (run: node scripts/wiki-check.mjs)`,
    });
  } else if (warnings.length > 0) {
    checks.push({
      name: "wiki-check",
      status: "warn",
      message: `0 failures, ${warnings.length} warning(s) (run: node scripts/wiki-check.mjs)`,
    });
  } else {
    checks.push({ name: "wiki-check", status: "ok", message: "0 failures, 0 warnings" });
  }

  return {
    ok: checks.every((check) => check.status !== "fail"),
    checks,
  };
}

export function reconcile(root) {
  const localFile = path.join(root, "_meta", "local.md");
  if (!existsSync(localFile)) return { drift: false, messages: ["reconcile skipped: no _meta/local.md"] };
  const local = readText(localFile);
  const projects = projectNames(root).filter((name) => parseFrontmatter(readText(projectFile(root, name, "PROJECT.md"))).data.repo);
  if (projects.length === 0) return { drift: false, messages: ["reconcile skipped: no project with repo frontmatter"] };

  const messages = [];
  let drift = false;

  for (const project of projects) {
    const projectResult = reconcileProject(root, local, project, projects.length);
    if (projectResult.drift) drift = true;
    messages.push(...projectResult.messages);
  }
  return { drift, messages };
}

function reconcileProject(root, local, project, totalProjects) {
  const repo = parseFrontmatter(readText(projectFile(root, project, "PROJECT.md"))).data.repo;
  const repoRoot = findLocalBinding(local, "Target Repository", project, totalProjects === 1 ? "$REPO_ROOT" : null);
  const worktree = findLocalBinding(local, "Active Worktree", project, totalProjects === 1 ? "" : null);
  const active = readLaneBriefs(root, project, "now");
  const messages = [];
  let drift = false;
  let head = null;

  if (!repoRoot || !existsSync(repoRoot)) {
    drift = true;
    messages.push(`${project} checkout unavailable (${repoRoot ? "missing path" : "unconfigured in _meta/local.md"})`);
  } else if (git(repoRoot, ["rev-parse", "--git-dir"], { allowFailure: true }).status !== 0) {
    drift = true;
    messages.push(`${project} checkout unavailable (not a git repository)`);
  } else {
    head = git(repoRoot, ["rev-parse", "HEAD"]).stdout.trim();
    const repoPorcelain = git(repoRoot, ["--no-optional-locks", "status", "--porcelain", "--untracked-files=all"]).stdout.trim();
    if (repoPorcelain) {
      drift = true;
      messages.push(`${project} primary checkout dirty at ${head}`);
    }
  }

  const expectedIssues = new Set();
  const expectedPulls = new Set();
  for (const item of active) {
    for (const id of idSet(item.data.github_issue)) expectedIssues.add(id);
    for (const id of idSet(item.data.prs)) expectedPulls.add(id);
  }
  let issues = null;
  let pulls = null;
  try {
    issues = ghNumbers(repo, "issue");
    pulls = ghNumbers(repo, "pr");
    if (!sameSet(expectedIssues, issues) || !sameSet(expectedPulls, pulls)) {
      drift = true;
      messages.push(`${project} github drift: briefs/now issues ${show(expectedIssues)} pulls ${show(expectedPulls)}; github issues ${show(issues)} pulls ${show(pulls)}`);
    }
  } catch (error) {
    drift = true;
    messages.push(`${project} github unavailable (${error.message})`);
  }

  if (worktree) {
    if (!existsSync(worktree) || git(worktree, ["rev-parse", "--git-dir"], { allowFailure: true }).status !== 0) {
      drift = true;
      messages.push(`${project} worktree unavailable (missing or invalid git worktree)`);
    } else {
      const wtHead = git(worktree, ["rev-parse", "HEAD"]).stdout.trim();
      const porcelain = git(worktree, ["--no-optional-locks", "status", "--porcelain", "--untracked-files=all"]).stdout.trim();
      const flag = porcelain ? "dirty" : "clean";
      const matched = active.find((item) => item.data.worktree_head === wtHead);
      if (active.length === 0) {
        drift = true;
        messages.push(`${project} worktree drift: Active Worktree present (${flag} ${wtHead}) but briefs/now/ is empty`);
      } else if (active.some((item) => item.data.worktree_head) && !matched) {
        const expected = active.find((item) => item.data.worktree_head)?.data.worktree_head;
        const relation = classifyCommitRelation(worktree, expected, wtHead);
        drift = true;
        messages.push(`${project} worktree drift (${relation}): actual ${flag} ${wtHead} does not match any briefs/now/ worktree_head`);
      }
    }
  }

  if (!drift) {
    messages.push(`reconcile ok (${project} main ${head.slice(0, 8)}; active ${active.length}; issues ${show(issues)}; pulls ${show(pulls)})`);
  }
  return { drift, messages };
}

function findLocalBinding(local, label, project, fallbackMarker) {
  const lines = local.replace(/\r\n/g, "\n").split("\n").filter((line) => line.includes(label));
  const projectLine = lines.find((line) => line.includes(`\`${project}\``));
  if (projectLine) return extractPath(projectLine);
  if (fallbackMarker === null) return null;
  const fallbackLine = fallbackMarker ? lines.find((line) => line.includes(`\`${fallbackMarker}\``)) : lines[0];
  return fallbackLine ? extractPath(fallbackLine) : null;
}

export function extractPath(line, homedir = os.homedir()) {
  const match =
    line.match(/:\*\*\s+`([^`]+)`/) ??
    line.match(/`((?:\/|~[/\\]|[A-Za-z]:[/\\]|\\\\[^\\/`]+\\[^\\/`]+)[^`]*)`/);
  if (!match) return null;
  const raw = match[1];
  if (raw.startsWith("~/") || raw.startsWith("~\\")) {
    return path.join(homedir, raw.slice(2));
  }
  return raw;
}

function classifyCommitRelation(cwd, expectedHead, actualHead) {
  if (!expectedHead || !/^[0-9a-f]{7,40}$/i.test(String(expectedHead))) return "not_ancestor";
  const expected = String(expectedHead);
  const aheadCheck = git(cwd, ["merge-base", "--is-ancestor", expected, actualHead], { allowFailure: true });
  if (aheadCheck.status === 0) {
    const count = git(cwd, ["rev-list", "--count", `${expected}..${actualHead}`], { allowFailure: true }).stdout.trim();
    return `ahead ${count || "?"}`;
  }
  const behindCheck = git(cwd, ["merge-base", "--is-ancestor", actualHead, expected], { allowFailure: true });
  if (behindCheck.status === 0) {
    const count = git(cwd, ["rev-list", "--count", `${actualHead}..${expected}`], { allowFailure: true }).stdout.trim();
    return `behind ${count || "?"}`;
  }
  return "not_ancestor";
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
  if (matches.length === 0) {
    throw new Error(`Missing active brief ${changeId}.\nHint: run "node scripts/wiki.mjs view --project ${project}" to list active briefs.`);
  }
  if (matches.length > 1) throw new Error(`Duplicate active brief ${changeId}`);
  return matches[0];
}

function projectFile(root, project, name) {
  return path.join(root, "projects", project, name);
}

function requireProject(root, project, command) {
  const available = projectNames(root);
  if (!project || !available.includes(project)) {
    const list = available.length > 0 ? available.join(", ") : "(none)";
    throw new Error(
      `Unknown project ${project ?? "(missing)"}.\nHint: available projects: ${list}. Run "node scripts/wiki.mjs ${command} --help" for usage.`,
    );
  }
  return project;
}

function requireLane(lane, command) {
  if (!lanes.includes(lane)) {
    throw new Error(`lane must be now, next, later, or parked.\nHint: run "node scripts/wiki.mjs ${command} --help" for usage.`);
  }
  return lane;
}

function requireChangeId(changeId, command) {
  if (!changeId) {
    throw new Error(`Missing --change-id.\nHint: run "node scripts/wiki.mjs ${command} --help" for usage.`);
  }
  return changeId;
}

function requireSingleLine(value, label, command) {
  if (!value || /[\]|\n\r]/.test(value)) {
    throw new Error(`${label} must be a single line without ] or |.\nHint: run "node scripts/wiki.mjs ${command} --help" for usage.`);
  }
  return value;
}

function requireDate(value) {
  if (!datePattern.test(value)) throw new Error("date must be YYYY-MM-DD");
  return value;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
