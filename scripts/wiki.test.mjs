import assert from "node:assert/strict";
import childProcess, { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir, userInfo } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { renameWithRetry, resumeLine, sha256Hex } from "./lib.mjs";
import { addProject, starterFiles } from "./scaffold.mjs";
import { checkVault, MAX_MARKDOWN_BYTES } from "./wiki-check.mjs";
import { lintNextBriefs } from "./wiki-overlap.mjs";
import { planPitfallsPrune } from "./wiki-wave-recap.mjs";
import { doctor, extractPath, githubOriginSelector, overlapCheck, reconcile } from "./wiki.mjs";

const wiki = fileURLToPath(new URL("./wiki.mjs", import.meta.url));
const wikiCheck = fileURLToPath(new URL("./wiki-check.mjs", import.meta.url));
const checkout = fileURLToPath(new URL("..", import.meta.url));

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout;
}

const canonicalTmp = () => realpathSync.native(tmpdir());

function normalizeNativePath(value) {
  let ancestor = path.resolve(value);
  const missingSegments = [];
  while (true) {
    try {
      ancestor = realpathSync.native(ancestor);
      break;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      // Resolve existing parent aliases for fixture paths. A dangling leaf
      // symlink also raises ENOENT, so its name stays in the unresolved tail.
      const parent = path.dirname(ancestor);
      if (parent === ancestor) break;
      missingSegments.push(path.basename(ancestor));
      ancestor = parent;
    }
  }
  const resolved = path.join(ancestor, ...missingSegments.reverse());
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}

test("normalizeNativePath resolves existing and missing paths", async (t) => {
  const root = mkdtempSync(path.join(canonicalTmp(), "normalize-native-path-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const existing = realpathSync.native(root);
  assert.equal(normalizeNativePath(root), process.platform === "win32" ? existing.toLowerCase() : existing);

  const missing = path.join(root, "Missing");
  assert.equal(normalizeNativePath(missing), process.platform === "win32" ? missing.toLowerCase() : missing);

  await t.test("canonicalizes missing paths beneath a directory alias", (t) => {
    const alias = path.join(root, "Alias");
    const target = path.join(root, "Target");
    mkdirSync(target);
    try {
      symlinkSync(target, alias, process.platform === "win32" ? "junction" : "dir");
    } catch (error) {
      if (!["EACCES", "ENOSYS", "ENOTSUP", "EPERM"].includes(error.code)) throw error;
      t.skip(`Directory aliases are unavailable (${error.code})`);
      return;
    }

    const expected = path.join(realpathSync.native(target), "Missing", "Leaf");
    assert.equal(
      normalizeNativePath(path.join(alias, "Missing", "Leaf")),
      process.platform === "win32" ? expected.toLowerCase() : expected,
    );
  });
});

test("script tests canonicalize the temporary directory before building paths", () => {
  const scripts = path.dirname(wiki);
  const canonicalCall = /\brealpathSync\s*\.\s*native\s*\(\s*(?:os\s*\.\s*)?tmpdir\s*\(\s*\)\s*\)/g;
  for (const file of readdirSync(scripts).filter((name) => name.endsWith(".test.mjs"))) {
    const source = readFileSync(path.join(scripts, file), "utf8");
    assert.doesNotMatch(source.replace(canonicalCall, ""), /\btmpdir\s*\(/, `${file} must canonicalize tmpdir`);
  }
});

function localBindings(projects, bodyLines = []) {
  const lines = ["---", "projects:"];
  for (const item of projects) {
    lines.push(
      `  - project_key: ${item.project_key}`,
      `    project_path: ${item.project_path ?? `projects/${item.project_key}`}`,
      `    repository: ${item.repository}`,
      `    repository_root: ${JSON.stringify(item.repository_root)}`,
    );
    if (item.repository_host) lines.push(`    repository_host: ${item.repository_host}`);
  }
  lines.push("---", "");
  if (bodyLines.length) lines.push(...bodyLines, "");
  return lines.join("\n");
}

function writeReciprocal(repo, vaultRoot, projectKey, repository) {
  writeFileSync(path.join(repo, ".gitignore"), "/_meta/local.md\n");
  mkdirSync(path.join(repo, "_meta"), { recursive: true });
  writeFileSync(path.join(repo, "_meta", "local.md"), [
    "---",
    `vault_root: ${JSON.stringify(vaultRoot)}`,
    `project_key: ${projectKey}`,
    `project_path: projects/${projectKey}`,
    `repository: ${repository}`,
    "---",
    "",
  ].join("\n"));
}

function writeGitIdentity(repo, email = "t@example.com") {
  appendFileSync(path.join(repo, ".git", "config"), `\n[user]\n\tname = Test\n\temail = ${email}\n`);
}

function vault() {
  const root = mkdtempSync(path.join(canonicalTmp(), "wiki-"));
  run("git", ["init"], root);
  writeGitIdentity(root);
  writeFileSync(path.join(root, ".gitignore"), "_meta/local.md\n.obsidian/\n");
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\nShort index.\n");
  writeFileSync(path.join(root, "index.md"), "# Index\n\n```dataview\nTABLE file.link FROM \"projects\"\n```\n");
  writeFileSync(path.join(root, "log.md"), "# Activity Log\n\n```dataview\nTABLE file.link FROM \"logs\"\n```\n");
  const project = path.join(root, "projects", "demo");
  for (const lane of ["now", "next", "later", "parked"]) {
    mkdirSync(path.join(project, "briefs", lane), { recursive: true });
  }
  writeFileSync(path.join(project, "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrole: self-improvement\n---\n\n# Demo\n");
  writeFileSync(path.join(project, "TRAIN.md"), [
    "---",
    "title: Train",
    "---",
    "",
    resumeLine("demo"),
    "",
    "## Now",
    "```dataview",
    'TABLE file.link FROM "projects/demo/briefs/now"',
    "```",
    "",
    "## Shipped",
    "```dataview",
    'TABLE file.link FROM "projects/demo/briefs/shipped"',
    "```",
    "",
  ].join("\n"));
  return root;
}

function rules(findings) {
  return findings.map((item) => item.rule);
}

function fixtureFingerprint(root) {
  // Include untracked files and direct writes to .git (refs, config, index, etc.).
  return readdirSync(root, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry) => {
      const file = path.join(root, entry.name);
      if (entry.isDirectory()) return [entry.name, fixtureFingerprint(file)];
      assert.ok(entry.isFile(), `Unexpected fixture entry: ${file}`);
      return [entry.name, sha256Hex(readFileSync(file))];
    });
}

test("passes a minimal 2-file-per-project vault and ignores machine-local notes", () => {
  const root = vault();
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), `home ${["", "home", "hidden"].join("/")}\n`);
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);
  rmSync(root, { recursive: true, force: true });
});

test("fails closed on tracked home path, broken wikilink, and directory-vs-lane mismatch", () => {
  const root = vault();
  writeFileSync(path.join(root, "notes.md"), `${["", "home", "hidden"].join("/")}\n[[missing-page]]\n`);
  const changeId = "sample-brief-0123456789abcdefghjkmnpqrs";
  writeFileSync(path.join(root, "projects", "demo", "briefs", "next", `${changeId}.md`), [
    "---",
    "title: Sample",
    "type: brief",
    "project: demo",
    "slug: sample-brief",
    `change_id: ${changeId}`,
    "github_issue: null",
    "lane: now",
    "status: brief",
    "updated: 2026-11-28",
    "---",
    "",
    "# Sample",
    "",
  ].join("\n"));
  const found = rules(checkVault(root));
  assert.ok(found.includes("home-path"));
  assert.ok(found.includes("wikilink"));
  assert.ok(found.includes("lane-mismatch"));
  rmSync(root, { recursive: true, force: true });
});

test("enforces the hot word budget", () => {
  const root = vault();
  writeFileSync(path.join(root, "hot.md"), `${"word ".repeat(501)}\n`);
  const found = rules(checkVault(root));
  assert.ok(found.includes("hot-budget"));
  rmSync(root, { recursive: true, force: true });
});

test("brief-new, brief-move, brief-ship, and log-new touch zero global files", () => {
  const root = vault();
  const beforeIndex = readFileSync(path.join(root, "index.md"), "utf8");
  const beforeHot = readFileSync(path.join(root, "hot.md"), "utf8");
  const beforeTrain = readFileSync(path.join(root, "projects", "demo", "TRAIN.md"), "utf8");
  const beforeLog = readFileSync(path.join(root, "log.md"), "utf8");

  const created = spawnSync(process.execPath, [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "sample-brief", "--title", "Sample brief", "--lane", "now"], { encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  assert.match(changeId, /^sample-brief-[0-9a-hjkmnp-tv-z]{26}$/);
  assert.ok(existsSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`)));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "add brief"], root);

  const moved = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "later"], { encoding: "utf8" });
  assert.equal(moved.status, 0, moved.stderr);
  assert.ok(!existsSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`)));
  assert.ok(existsSync(path.join(root, "projects", "demo", "briefs", "later", `${changeId}.md`)));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  const viewed = spawnSync(process.execPath, [wiki, "view", "--root", root, "--project", "demo"], { encoding: "utf8" });
  assert.equal(viewed.status, 0, viewed.stderr);
  assert.match(viewed.stdout, new RegExp(`Later \\(1\\)[\\s\\S]*${changeId}`));

  const shipped = spawnSync(process.execPath, [wiki, "brief-ship", "--root", root, "--project", "demo", "--change-id", changeId, "--summary", "Sample brief shipped", "--commit", "abc1234", "--receipt", "none", "--date", "2026-11-28"], { encoding: "utf8" });
  assert.equal(shipped.status, 0, shipped.stderr);
  assert.ok(existsSync(path.join(root, "projects", "demo", "briefs", "shipped", "2026-11", `${changeId}.md`)));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  const logged = spawnSync(process.execPath, [wiki, "log-new", "--root", root, "--project", "demo", "--slug", "audit-note", "--summary", "Audit completed", "--date", "2026-11-28"], { encoding: "utf8" });
  assert.equal(logged.status, 0, logged.stderr);
  assert.ok(existsSync(path.join(root, "logs", "2026-11", "2026-11-28-audit-note.md")));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  // Zero global files mutated across the entire lifecycle.
  assert.equal(readFileSync(path.join(root, "index.md"), "utf8"), beforeIndex);
  assert.equal(readFileSync(path.join(root, "hot.md"), "utf8"), beforeHot);
  assert.equal(readFileSync(path.join(root, "projects", "demo", "TRAIN.md"), "utf8"), beforeTrain);
  assert.equal(readFileSync(path.join(root, "log.md"), "utf8"), beforeLog);
  rmSync(root, { recursive: true, force: true });
});

test("reconcile compares briefs/now directly against git and GitHub", () => {
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "repo-"));
  const wt = mkdtempSync(path.join(canonicalTmp(), "wt-"));
  rmSync(wt, { recursive: true, force: true });
  run("git", ["init"], repo);
  writeGitIdentity(repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/widget.git"], repo);
  writeReciprocal(repo, root, "demo", "example/widget");
  writeFileSync(path.join(repo, "README.md"), "hello\n");
  run("git", ["add", "README.md", ".gitignore"], repo);
  run("git", ["commit", "-m", "init"], repo);
  const changeId = "sample-brief-0123456789abcdefghjkmnpqrs";
  run("git", ["worktree", "add", "-b", `change/${changeId}`, wt], repo);
  writeFileSync(path.join(wt, "work.txt"), "work\n");
  run("git", ["add", "work.txt"], wt);
  run("git", ["commit", "-m", "work"], wt);
  const sha = run("git", ["rev-parse", "HEAD"], wt).trim();
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/widget", repository_root: repo },
  ]));
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/widget\n---\n\n# Demo\n");
  writeFileSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`), [
    "---",
    "title: Sample",
    "type: brief",
    "project: demo",
    "slug: sample-brief",
    `change_id: ${changeId}`,
    "github_issue: 77",
    "prs: null",
    `worktree_head: ${sha}`,
    "lane: now",
    "status: executing",
    "updated: 2026-11-28",
    "---",
    "",
    "# Sample",
    "",
  ].join("\n"));
  const ok = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);
  assert.match(ok.stdout, /reconcile ok/);
  writeFileSync(path.join(repo, "extra.txt"), "dirty\n");
  const drifted = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(drifted.status, 1);
  assert.match(drifted.stdout, /primary checkout dirty/);
  run("git", ["worktree", "remove", "--force", wt], repo);
  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});

test("handles CRLF frontmatter, idempotent brief-move, and rollback on move collision", () => {
  const root = vault();
  const changeId = "crlf-brief-0123456789abcdefghjkmnpqrs";
  const nowFile = path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`);
  writeFileSync(nowFile, [
    "---",
    "title: CRLF Brief",
    "type: brief",
    "project: demo",
    "slug: crlf-brief",
    `change_id: ${changeId}`,
    "github_issue: null",
    "lane: now",
    "status: brief",
    "updated: 2026-11-28",
    "---",
    "",
    "# CRLF Brief",
    "",
  ].join("\r\n"));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  // Same-lane move is a clean no-op.
  const sameLane = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "now"], { encoding: "utf8" });
  assert.equal(sameLane.status, 0, sameLane.stderr);
  assert.ok(existsSync(nowFile));

  // Collision at destination leaves source frontmatter untouched.
  const nextFile = path.join(root, "projects", "demo", "briefs", "next", `${changeId}.md`);
  writeFileSync(nextFile, "collision\n");
  const collided = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "next"], { encoding: "utf8" });
  assert.equal(collided.status, 1);
  assert.match(readFileSync(nowFile, "utf8"), /lane: now/);
  rmSync(nextFile);

  // Valid move succeeds and normalizes frontmatter cleanly.
  const moved = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "next"], { encoding: "utf8" });
  assert.equal(moved.status, 0, moved.stderr);
  assert.ok(existsSync(nextFile));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);
  rmSync(root, { recursive: true, force: true });
});

test("reconcile supports multiple projects, ahead/not_ancestor classification, and loud unavailable degradation", () => {
  const root = vault();
  const repoA = mkdtempSync(path.join(canonicalTmp(), "repo-a-"));
  const wtA = mkdtempSync(path.join(canonicalTmp(), "wt-a-"));
  rmSync(wtA, { recursive: true, force: true });
  run("git", ["init"], repoA);
  writeGitIdentity(repoA);
  run("git", ["remote", "add", "origin", "https://github.com/example/demo.git"], repoA);
  writeReciprocal(repoA, root, "demo", "example/demo");
  writeFileSync(path.join(repoA, "a.txt"), "one\n");
  run("git", ["add", "a.txt", ".gitignore"], repoA);
  run("git", ["commit", "-m", "c1"], repoA);
  const changeId = "ahead-brief-0123456789abcdefghjkmnpqrs";
  run("git", ["worktree", "add", "-b", `change/${changeId}`, wtA], repoA);
  const sha1 = run("git", ["rev-parse", "HEAD"], wtA).trim();
  writeFileSync(path.join(wtA, "a.txt"), "two\n");
  run("git", ["add", "a.txt"], wtA);
  run("git", ["commit", "-m", "c2"], wtA);

  // Configure two projects with repo frontmatter: demo (ahead 1) and beta (missing checkout).
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/demo\n---\n\n# Demo\n");
  const betaDir = path.join(root, "projects", "beta");
  for (const lane of ["now", "next", "later", "parked"]) mkdirSync(path.join(betaDir, "briefs", lane), { recursive: true });
  writeFileSync(path.join(betaDir, "PROJECT.md"), "---\ntitle: Beta\ntype: project\nrepo: example/beta\n---\n\n# Beta\n");
  writeFileSync(path.join(betaDir, "TRAIN.md"), `---\ntitle: Train\n---\n\n${resumeLine("beta")}\n\n\`\`\`dataview\nTABLE file.link FROM "projects/beta/briefs/shipped"\n\`\`\`\n`);

  writeFileSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`), [
    "---",
    "title: Ahead",
    "type: brief",
    "project: demo",
    "slug: ahead-brief",
    `change_id: ${changeId}`,
    "github_issue: null",
    "prs: null",
    `worktree_head: ${sha1}`,
    "lane: now",
    "status: executing",
    "updated: 2026-11-28",
    "---",
    "",
    "# Ahead",
    "",
  ].join("\n"));

  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/demo", repository_root: repoA },
    { project_key: "beta", repository: "example/beta", repository_root: path.join(root, "does-not-exist") },
  ]));

  const result = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /demo worktree drift \(ahead 1\)/);
  assert.match(result.stdout, /beta checkout (?:unavailable|identity unavailable)/);
  run("git", ["worktree", "remove", "--force", wtA], repoA);
  rmSync(root, { recursive: true, force: true });
  rmSync(repoA, { recursive: true, force: true });
});

test("wiki-check enforces two-tier fail rules: anchors, cli-subcommand, adapters, superseded_by, and >1MB guard", () => {
  const root = vault();
  mkdirSync(path.join(root, "runbooks", "adapters"), { recursive: true });
  mkdirSync(path.join(root, "concepts"), { recursive: true });
  writeFileSync(path.join(root, "concepts", "guide.md"), "# Guide\n\n## Deep Section\n\nLink self [[#Deep Section]] and [[concepts/guide#deep-section]].\n");
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\nSee [[concepts/guide#Deep Section]] and [[concepts/guide#Missing Heading]] and `node scripts/wiki.mjs bogus-cmd`.\n");
  writeFileSync(path.join(root, "concepts", "old.md"), "---\ntitle: Old\nsuperseded_by: \"[[concepts/does-not-exist]]\"\n---\n\n# Old\n");
  writeFileSync(path.join(root, "runbooks", "adapters", "README.md"), "---\ntitle: Adapters\ntype: runbook\n---\n\n# Adapters\n\n- [[runbooks/adapters/good]]\n");
  writeFileSync(path.join(root, "runbooks", "adapters", "good.md"), [
    "---",
    "title: Good Adapter",
    "type: runbook",
    "---",
    "",
    "# Good Adapter",
    "",
    "| Capability | Support |",
    "| :--- | :--- |",
    "| Role | Supervisor |",
    "| Reactive timer | Native |",
    "| Pane control | Native |",
    "",
  ].join("\n"));
  writeFileSync(path.join(root, "runbooks", "adapters", "bad.md"), "---\ntitle: Bad Adapter\ntype: runbook\n---\n\n# Bad\n");
  writeFileSync(path.join(root, "concepts", "huge.md"), `# Huge\n\n${"a".repeat(MAX_MARKDOWN_BYTES + 16)}\n`);

  // Candidate brief in briefs/later/ may mention proposed future subcommands without failing.
  const futureId = "future-cmd-0123456789abcdefghjkmnpqrs";
  writeFileSync(path.join(root, "projects", "demo", "briefs", "later", `${futureId}.md`), [
    "---",
    "title: Future",
    "type: brief",
    "project: demo",
    "slug: future-cmd",
    `change_id: ${futureId}`,
    "github_issue: null",
    "lane: later",
    "status: observation",
    "updated: 2026-11-28",
    "---",
    "",
    "Propose `node scripts/wiki.mjs future-thing`.",
    "",
  ].join("\n"));

  const findings = checkVault(root, { today: "2026-11-28" });
  const failRules = findings.filter((f) => f.severity === "fail").map((f) => f.rule);
  assert.ok(failRules.includes("wikilink-anchor"), `expected wikilink-anchor in ${failRules}`);
  assert.ok(failRules.includes("cli-subcommand"), `expected cli-subcommand in ${failRules}`);
  assert.ok(failRules.includes("superseded-by"), `expected superseded-by in ${failRules}`);
  assert.ok(failRules.includes("adapter-capabilities"), `expected adapter-capabilities in ${failRules}`);
  assert.ok(failRules.includes("adapter-index"), `expected adapter-index in ${failRules}`);
  assert.ok(failRules.includes("markdown-size"), `expected markdown-size in ${failRules}`);
  // Only one cli-subcommand failure (hot.md, not briefs/later/)
  assert.equal(findings.filter((f) => f.rule === "cli-subcommand").length, 1);
  rmSync(root, { recursive: true, force: true });
});

test("wiki-check emits non-blocking warn tier for ambiguous wikilinks, orphans, and stale briefs; --strict fails", () => {
  const root = vault();
  mkdirSync(path.join(root, "concepts", "a"), { recursive: true });
  mkdirSync(path.join(root, "concepts", "b"), { recursive: true });
  writeFileSync(path.join(root, "concepts", "a", "dup.md"), "# Dup A\n");
  writeFileSync(path.join(root, "concepts", "b", "dup.md"), "# Dup B\n");
  writeFileSync(path.join(root, "concepts", "orphan.md"), "# Orphan\n");
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\nSee [[dup]].\n");
  const staleId = "stale-work-0123456789abcdefghjkmnpqrs";
  writeFileSync(path.join(root, "projects", "demo", "briefs", "now", `${staleId}.md`), [
    "---",
    "title: Stale",
    "type: brief",
    "project: demo",
    "slug: stale-work",
    `change_id: ${staleId}`,
    "github_issue: null",
    "lane: now",
    "status: executing",
    "updated: 2026-10-01",
    "---",
    "",
    "# Stale",
    "",
  ].join("\n"));

  const findings = checkVault(root, { today: "2026-11-28" });
  const failRules = findings.filter((f) => f.severity === "fail").map((f) => f.rule);
  const warnRules = findings.filter((f) => f.severity === "warn").map((f) => f.rule);
  assert.deepEqual(failRules, []);
  assert.ok(warnRules.includes("ambiguous-wikilink"));
  assert.ok(warnRules.includes("orphan-page"));
  assert.ok(warnRules.includes("stale-brief"));

  const nonStrict = spawnSync(process.execPath, [wikiCheck, "--root", root], { encoding: "utf8" });
  assert.equal(nonStrict.status, 0, nonStrict.stderr);
  assert.match(nonStrict.stdout, /wiki-check ok \(\d+ warnings\)/);

  const strict = spawnSync(process.execPath, [wikiCheck, "--root", root, "--strict"], { encoding: "utf8" });
  assert.equal(strict.status, 1);
  assert.match(strict.stderr, /wiki-check failed/);
  rmSync(root, { recursive: true, force: true });
});

test("wiki.mjs supports per-subcommand --help, --dry-run, --expected-sha CAS guard, and actionable hints", () => {
  const root = vault();
  const helpTop = spawnSync(process.execPath, [wiki, "--help"], { encoding: "utf8" });
  assert.equal(helpTop.status, 0);
  assert.match(helpTop.stdout, /doctor/);

  const helpMove = spawnSync(process.execPath, [wiki, "brief-move", "--help"], { encoding: "utf8" });
  assert.equal(helpMove.status, 0);
  assert.match(helpMove.stdout, /--dry-run/);
  assert.match(helpMove.stdout, /--expected-sha/);

  const unknownCmd = spawnSync(process.execPath, [wiki, "nope", "--root", root], { encoding: "utf8" });
  assert.equal(unknownCmd.status, 1);
  assert.match(unknownCmd.stderr, /Unknown command "nope"/);
  assert.match(unknownCmd.stderr, /Hint:/);

  const created = spawnSync(process.execPath, [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "cas-demo", "--title", "CAS Demo", "--lane", "later"], { encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  const laterPath = path.join(root, "projects", "demo", "briefs", "later", `${changeId}.md`);
  const nowPath = path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`);

  // --dry-run previews move without touching disk
  const dryMove = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "now", "--dry-run"], { encoding: "utf8" });
  assert.equal(dryMove.status, 0, dryMove.stderr);
  assert.match(dryMove.stdout, /\[dry-run\] brief-move:/);
  assert.ok(existsSync(laterPath));
  assert.ok(!existsSync(nowPath));

  // --expected-sha mismatch aborts cleanly
  const badSha = "0".repeat(64);
  const casFail = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "now", "--expected-sha", badSha], { encoding: "utf8" });
  assert.equal(casFail.status, 1);
  assert.match(casFail.stderr, /CAS conflict/);
  assert.ok(existsSync(laterPath));

  // --expected-sha match succeeds
  const goodSha = sha256Hex(readFileSync(laterPath));
  const casOk = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "now", "--expected-sha", goodSha], { encoding: "utf8" });
  assert.equal(casOk.status, 0, casOk.stderr);
  assert.ok(existsSync(nowPath));

  // --dry-run on brief-ship previews without mutating
  const dryShip = spawnSync(process.execPath, [wiki, "brief-ship", "--root", root, "--project", "demo", "--change-id", changeId, "--summary", "Done", "--commit", "abc1234", "--date", "2026-11-28", "--dry-run"], { encoding: "utf8" });
  assert.equal(dryShip.status, 0, dryShip.stderr);
  assert.match(dryShip.stdout, /\[dry-run\] brief-ship:/);
  assert.ok(existsSync(nowPath));

  rmSync(root, { recursive: true, force: true });
});

test("wiki.mjs doctor verifies hooks, local git paths, gh auth, adapters, and wiki-check", () => {
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "doc-repo-"));
  run("git", ["init"], repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/demo.git"], repo);
  run("git", ["config", "core.hooksPath", ".githooks"], root);
  mkdirSync(path.join(root, "runbooks", "adapters"), { recursive: true });
  writeFileSync(path.join(root, "runbooks", "adapters", "README.md"), "---\ntitle: Adapters\ntype: runbook\n---\n\n# Adapters\n\n- [[runbooks/adapters/sample]]\n");
  writeFileSync(path.join(root, "runbooks", "adapters", "sample.md"), [
    "---",
    "title: Sample",
    "type: runbook",
    "---",
    "",
    "# Sample",
    "",
    "| Capability | Support |",
    "| :--- | :--- |",
    "| Role | Supervisor |",
    "| Reactive timer | Native |",
    "| Pane control | Native |",
    "",
  ].join("\n"));
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\nSee [[runbooks/adapters/README]].\n");
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/demo\n---\n\n# Demo\n");
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/demo", repository_root: repo },
  ]));

  const healthy = spawnSync(process.execPath, [wiki, "doctor", "--root", root], { encoding: "utf8" });
  assert.match(healthy.stdout, /\[OK\] node:/);
  assert.match(healthy.stdout, /\[OK\] hooks:/);
  assert.match(healthy.stdout, /\[OK\] local:demo:repo:/);
  assert.match(healthy.stdout, /\[SKIP\] gh: Skipped offline\. Use --online to check GitHub authentication\./);
  assert.match(healthy.stdout, /\[OK\] adapters:/);
  assert.match(healthy.stdout, /\[OK\] wiki-check:/);

  // Break local repo path -> doctor fails
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/demo", repository_root: path.join(root, "missing-repo") },
  ]));
  const broken = spawnSync(process.execPath, [wiki, "doctor", "--root", root], { encoding: "utf8" });
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /\[FAIL\] local:demo:repo:/);

  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});

test("GitHub origin selectors normalize supported remotes and reject malformed URLs", () => {
  for (const remote of [
    "https://github.com/example/wiki.git",
    "git@github.com:example/wiki",
    "ssh://git@github.com/example/wiki.git",
  ]) {
    assert.equal(githubOriginSelector(remote), "example/wiki", remote);
  }
  for (const remote of [
    "https://example.ghe.com/Example/Wiki.git",
    "https://user@EXAMPLE.ghe.com/Example/Wiki.git",
    "https://example.ghe.com:443/Example/Wiki.git",
    "https://user:pass%40word@example.ghe.com:443/Example/Wiki.git",
    "git@example.ghe.com:Example/Wiki",
    "ssh://git@example.ghe.com:22/Example/Wiki.git",
  ]) {
    assert.equal(githubOriginSelector(remote), "example.ghe.com/Example/Wiki", remote);
  }
  for (const remote of [
    "https://example.ghe.com:8443/example/wiki.git",
    "https://example.ghe.com:/example/wiki.git",
    "http://example.ghe.com/example/wiki.git",
    "https://github.example.test/example/wiki.git",
    "https://ghe.com/example/wiki.git",
    "https://-example.ghe.com/example/wiki.git",
    "https://example.ghe.com.evil.test/example/wiki.git",
    "https://example.ghe.com@evil.test/example/wiki.git",
    "https://user%zz@example.ghe.com/example/wiki.git",
    "https://example.ghe.com/../wiki.git",
    "https://example.ghe.com/example/wiki.git?query",
    "invalid-url",
  ]) {
    assert.equal(githubOriginSelector(remote), null, remote);
  }
});

test("online reconcile and doctor check each repository's latest completed main workflows and unpushed wiki main", (t) => {
  const root = vault();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const product = mkdtempSync(path.join(canonicalTmp(), "product-ci-"));
  t.after(() => rmSync(product, { recursive: true, force: true }));
  const wikiRepo = "example/wiki";
  const productRepo = "example/product";
  const host = "example.ghe.com";
  const starter = starterFiles();
  const manifest = "scripts/runtime-manifest.json";
  for (const file of [manifest, ...Object.keys(JSON.parse(starter[manifest]))]) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, starter[file]);
  }
  run("git", ["symbolic-ref", "HEAD", "refs/heads/main"], root);
  run("git", ["commit", "--allow-empty", "-m", "initial main"], root);
  run("git", ["init"], product);
  run("git", ["remote", "add", "origin", `https://github.com/${productRepo}.git`], product);
  mkdirSync(path.join(root, "_meta"));
  const writeProject = (project, repository) => {
    mkdirSync(path.join(root, "projects", project), { recursive: true });
    writeFileSync(path.join(root, "projects", project, "PROJECT.md"),
      `---\ntitle: ${project}\ntype: project\nrepo: ${repository}\n---\n\n# ${project}\n`);
  };
  const demo = { project_key: "demo", repository: productRepo, repository_root: product };
  const bindProjects = (...projects) => writeFileSync(path.join(root, "_meta", "local.md"), localBindings(projects));
  writeProject("demo", productRepo);
  bindProjects(demo);

  const headSha = run("git", ["rev-parse", "HEAD"], root).trim();
  const workflow = (repo, databaseId, conclusion, status = "completed", workflowName = "verify") => ({
    workflowName, databaseId, status, conclusion, headSha, url: `https://github.com/${repo}/actions/runs/${databaseId}`,
  });
  const queried = [];
  const failureConclusions = ["failure", "cancelled", "timed_out", "startup_failure", "action_required"];
  const lintWorkflow = (index) => index === 0 ? "lint" : `lint-${index}`;
  let brokenRepo;
  let unavailable;
  let gitReads;
  let unexpectedGitCommand;
  const readOnlyGitCommands = new Set(["check-ignore", "ls-files", "ls-tree", "rev-list", "rev-parse"]);
  const readOnlyGitOperations = new Set(["cat-file blob", "config --get", "remote get-url", "worktree list", "--no-optional-locks status"]);
  const originalSpawn = spawnSync;
  const spawn = t.mock.method(childProcess, "spawnSync", (command, args, options) => {
    if (command === "git" && gitReads) {
      const [verb, operation] = args[0] === "-C" ? args.slice(2) : args;
      if (!readOnlyGitCommands.has(verb) && !readOnlyGitOperations.has(`${verb} ${operation}`)) {
        unexpectedGitCommand = args.join(" ");
        throw new Error(`Unexpected Git command during cached reads: ${unexpectedGitCommand}`);
      }
      const key = JSON.stringify([args, options?.cwd, options?.encoding, options?.maxBuffer, options?.env]);
      if (!gitReads.has(key)) gitReads.set(key, originalSpawn(command, args, options));
      return gitReads.get(key);
    }
    if (command !== "gh") return originalSpawn(command, args, options);
    if (args[0] === "auth") return { status: 0 };
    if (args[0] === "api") return { status: 0, stdout: "[[]]" };
    const repo = args[3];
    assert.deepEqual(args, ["run", "list", "--repo", repo, "--branch", "main", "--event", "push",
      "--limit", "10", "--json", "workflowName,status,conclusion,databaseId,url,headSha"]);
    queried.push(repo.toLowerCase());
    if (unavailable) return unavailable;
    const lintRuns = brokenRepo === repo.toLowerCase()
      ? failureConclusions.map((conclusion, index) => workflow(repo, 12 - index, conclusion, "completed", lintWorkflow(index)))
      : [workflow(repo, 12, "success", "completed", "lint")];
    return { status: 0, stdout: JSON.stringify([
      workflow(repo, 15, "", "queued"),
      workflow(repo, 14, "", "in_progress", "lint"),
      workflow(repo, 13, "success"),
      ...lintRuns,
      workflow(repo, 7, "failure"),
    ]) };
  });
  syncBuiltinESMExports();
  const assertCacheState = (workflowReads) => {
    if (!workflowReads) return;
    assert.deepEqual(fixtureFingerprint(product), workflowReads.productFingerprint, "Product fixture changed during cached Git reads");
    assert.deepEqual(fixtureFingerprint(root), workflowReads.wikiFingerprint, "Wiki fixture changed during the gh response cases");
  };
  const checkOnline = (expectedRepos = [wikiRepo, productRepo], workflowReads) => {
    assertCacheState(workflowReads);
    unexpectedGitCommand = undefined;
    let failed = false;
    try {
      // Start fresh for each Git state. Only the gh-only cluster shares a cache across calls.
      gitReads = workflowReads?.reads ?? new Map();
      const reconciled = reconcile(root, { online: true });
      const diagnosis = doctor(root, { online: true });
      assert.deepEqual(queried.splice(0), [...expectedRepos, ...expectedRepos]);
      return { reconciled, diagnosis };
    } catch (error) {
      failed = true;
      throw error;
    } finally {
      gitReads = undefined;
      if (!failed) {
        assert.equal(unexpectedGitCommand, undefined, `Unexpected Git command during cached reads: ${unexpectedGitCommand}`);
        assertCacheState(workflowReads);
      }
    }
  };
  const assertHealthy = ({ reconciled, diagnosis }) => {
    assert.equal(reconciled.online, "verified");
    assert.equal(reconciled.drift, false, reconciled.messages.join("\n"));
    assert.equal(diagnosis.ok, true, JSON.stringify(diagnosis.checks));
  };
  const assertCheck = ({ reconciled, diagnosis }, name, status, message) => {
    assert.ok(reconciled.messages.includes(`${name}: ${message}`));
    assert.ok(diagnosis.checks.some((check) => check.name === name && check.status === status && check.message === message), message);
  };
  const assertWarning = (result, name, message) => assertCheck(result, name, "warn", message);
  const assertCompletedCi = (result, repo) => {
    assertCheck(result, "main_ci", "ok", `${repo} main CI: 2 completed workflow(s) checked`);
  };
  const assertPendingParity = (result) => {
    const { reconciled, diagnosis } = result;
    assert.equal(reconciled.online, "incomplete");
    assert.equal(reconciled.pending, true);
    assert.equal(reconciled.drift, false);
    assert.equal(diagnosis.ok, true);
    const message = "Wiki main push parity verification pending (cannot compare local main with origin/main)";
    assert.ok(reconciled.messages.includes(`unpushed_main: ${message}`));
    assert.deepEqual(diagnosis.checks.find(({ name }) => name === "unpushed_main"), { name: "unpushed_main", status: "warn", message });
  };
  try {
    const missingOrigin = checkOnline([productRepo]);
    assertWarning(missingOrigin, "main_ci", "Wiki main CI verification pending (origin remote is missing)");
    assertPendingParity(missingOrigin);
    run("git", ["remote", "add", "origin", `https://github.com/${wikiRepo}.git`], root);
    const missingTrackingRef = checkOnline();
    assertPendingParity(missingTrackingRef);
    assertCompletedCi(missingTrackingRef, wikiRepo);
    run("git", ["update-ref", "refs/remotes/origin/main", headSha], root);
    run("git", ["remote", "set-url", "origin", `git@github.com:${wikiRepo}`], root);
    run("git", ["branch", "-m", "feature"], root);
    const scpOrigin = checkOnline();
    assertPendingParity(scpOrigin);
    assertCompletedCi(scpOrigin, wikiRepo);
    run("git", ["branch", "-m", "main"], root);
    // Only gh responses vary in this block. Both fixture repositories stay fixed.
    const workflowGitReads = {
      reads: new Map(),
      productFingerprint: fixtureFingerprint(product),
      wikiFingerprint: fixtureFingerprint(root),
    };
    for (const runs of [[], [workflow(wikiRepo, 15, "", "queued"), workflow(wikiRepo, 14, "", "in_progress")]]) {
      unavailable = { status: 0, stdout: JSON.stringify(runs) };
      const { reconciled, diagnosis } = checkOnline(undefined, workflowGitReads);
      assert.equal(reconciled.online, "incomplete");
      assert.equal(reconciled.pending, true);
      assert.equal(reconciled.drift, false);
      for (const repo of [wikiRepo, productRepo]) {
        const message = `${repo} main CI verification pending (no completed workflow runs)`;
        assert.ok(reconciled.messages.includes(`main_ci: ${message}`));
        assert.ok(diagnosis.checks.some((check) => check.name === "main_ci" && check.status === "warn" && check.message === message));
      }
    }
    unavailable = undefined;
    // Cover every conclusion per repository with one inventory containing independent workflows.
    for (const repo of [wikiRepo, productRepo]) {
      brokenRepo = repo;
      const { reconciled, diagnosis } = checkOnline(undefined, workflowGitReads);
      assert.equal(reconciled.drift, true);
      assert.equal(diagnosis.ok, false);
      const messages = failureConclusions.map((conclusion, index) => {
        const id = 12 - index;
        return `${repo} main workflow ${lintWorkflow(index)}, run ${id}: ${conclusion} (${headSha}) https://github.com/${repo}/actions/runs/${id}`;
      });
      assert.deepEqual(reconciled.messages.filter((entry) => entry.startsWith("ci_failure:")), messages.map((message) => `ci_failure: ${message}`));
      assert.deepEqual(diagnosis.checks.filter(({ name }) => name === "ci_failure"),
        messages.map((message) => ({ name: "ci_failure", status: "fail", message })));
    }
    brokenRepo = undefined;
    for (const failure of [{ status: 1 }, { error: { code: "ENOENT" } }]) {
      unavailable = failure;
      const { reconciled, diagnosis } = checkOnline(undefined, workflowGitReads);
      assert.equal(reconciled.online, "incomplete");
      assert.equal(reconciled.pending, true);
      assert.match(reconciled.messages.join("\n"), /example\/wiki main CI verification pending/);
      assert.ok(diagnosis.checks.some(({ status, message }) => status === "warn" && message.includes("main CI verification pending")));
    }
    unavailable = undefined;
    run("git", ["remote", "set-url", "origin", `ssh://git@github.com/${wikiRepo}.git`], root);
    run("git", ["switch", "-c", "feature"], root);
    run("git", ["commit", "--allow-empty", "-m", "feature work"], root);
    const feature = checkOnline();
    assertHealthy(feature);
    assertCompletedCi(feature, wikiRepo);
    run("git", ["switch", "main"], root);
    run("git", ["commit", "--allow-empty", "-m", "local wiki update"], root);
    const { reconciled, diagnosis } = checkOnline();
    assert.equal(reconciled.drift, true);
    assert.equal(diagnosis.ok, false);
    const message = "Wiki main has 1 unpushed commit(s) ahead of origin/main";
    assert.ok(reconciled.messages.includes(`unpushed_main: ${message}`));
    assert.deepEqual(diagnosis.checks.find(({ name }) => name === "unpushed_main"), { name: "unpushed_main", status: "fail", message });
    const callCount = spawn.mock.calls.length;
    assert.equal(reconcile(root).drift, false);
    assert.equal(doctor(root).ok, true);
    assert.ok(spawn.mock.calls.slice(callCount).every(({ arguments: [command] }) => command !== "gh"));
    run("git", ["update-ref", "refs/remotes/origin/main", "main"], root);
    const enterpriseProduct = mkdtempSync(path.join(canonicalTmp(), "enterprise-ci-"));
    t.after(() => rmSync(enterpriseProduct, { recursive: true, force: true }));
    run("git", ["init"], enterpriseProduct);
    run("git", ["remote", "add", "origin", `https://user@${host}:443/${productRepo}.git`], enterpriseProduct);
    const duplicate = { ...demo, project_key: "duplicate", repository: "Example/Product" };
    const second = { ...duplicate, project_key: "second", repository_root: enterpriseProduct, repository_host: host };
    const enterpriseDuplicate = { ...second, project_key: "enterprise-duplicate", repository: productRepo };
    const train = readFileSync(path.join(root, "projects", "demo", "TRAIN.md"), "utf8");
    for (const project of [duplicate, second, enterpriseDuplicate]) {
      writeProject(project.project_key, project.repository);
      writeFileSync(path.join(root, "projects", project.project_key, "TRAIN.md"),
        train.replaceAll("projects/demo", `projects/${project.project_key}`));
    }
    bindProjects(demo, duplicate, second, enterpriseDuplicate);
    run("git", ["remote", "set-url", "origin", `https://user@${host}:443/${wikiRepo}.git`], root);
    const mixed = checkOnline([`${host}/${wikiRepo}`, productRepo, `${host}/${productRepo}`]);
    assertHealthy(mixed);
    assertCompletedCi(mixed, `${host}/${productRepo}`);
    const unsupported = "github.example.test";
    run("git", ["remote", "set-url", "origin", `https://${unsupported}/${second.repository}.git`], enterpriseProduct);
    assert.throws(() => addProject(root, {
      project: second.project_key,
      repository: second.repository,
      repositoryRoot: enterpriseProduct,
      repositoryHost: unsupported,
    }), /Invalid repository host/);
    bindProjects(demo, duplicate, { ...second, repository_host: unsupported },
      { ...demo, project_key: enterpriseDuplicate.project_key });
    run("git", ["remote", "set-url", "origin", `https://${unsupported}/${wikiRepo}.git`], root);
    const result = checkOnline([productRepo]);
    assert.equal(result.reconciled.online, "incomplete");
    assert.equal(result.reconciled.pending, true);
    assertWarning(result, "main_ci", "Wiki main CI verification pending (origin is not a GitHub repository)");
    assertWarning(result, "main_ci", `second main CI verification pending (unsupported GitHub host ${unsupported} for ${second.repository})`);
    assert.ok(result.reconciled.messages.includes("second github verification pending (unsupported remote provider)"));

    const offlineCallCount = spawn.mock.calls.length;
    const offline = reconcile(root);
    assert.equal(offline.drift, true);
    assert.ok(offline.messages.includes("second checkout unavailable (unsupported remote provider)"));
    const worktreeInventories = spawn.mock.calls.slice(offlineCallCount).flatMap(({ arguments: [command, args, options] }) => {
      if (command !== "git") return [];
      const [verb, operation] = args[0] === "-C" ? args.slice(2) : args;
      if (verb !== "worktree" || operation !== "list") return [];
      const cwd = options?.cwd ?? process.cwd();
      return [args[0] === "-C" ? path.resolve(cwd, args[1]) : cwd];
    });
    const inventoryPaths = worktreeInventories.map(normalizeNativePath);
    assert.ok(inventoryPaths.includes(normalizeNativePath(product)));
    assert.ok(!inventoryPaths.includes(normalizeNativePath(enterpriseProduct)));

    const diagnosisOffline = doctor(root);
    assert.equal(diagnosisOffline.ok, false);
    assert.deepEqual(diagnosisOffline.checks.find(({ name }) => name === "local:second:repo"), {
      name: "local:second:repo",
      status: "fail",
      message: "Target Repository cannot be verified (unsupported remote provider)",
    });
    assert.ok(spawn.mock.calls.slice(offlineCallCount).every(({ arguments: [command] }) => command !== "gh"));
  } finally {
    spawn.mock.restore();
    syncBuiltinESMExports();
  }
});

test("wiki.mjs recap emits framed, token-capped active briefs and promoted pitfalls", () => {
  const root = vault();
  const changeId = "recap-demo-0123456789abcdefghjkmnpqrs";
  writeFileSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`), [
    "---",
    "title: Recap Demo",
    "type: brief",
    "project: demo",
    "slug: recap-demo",
    `change_id: ${changeId}`,
    "github_issue: 42",
    "prs: 99",
    "lane: now",
    "status: executing",
    "stage: implementing",
    "next_action: Run verification suite",
    "updated: 2026-11-28",
    "---",
    "",
    "# Recap Demo",
    "",
  ].join("\n"));
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  writeFileSync(path.join(root, "runbooks", "pitfalls.md"), [
    "---",
    "title: Operational Pitfalls",
    "type: runbook",
    "updated: 2026-11-28",
    "---",
    "",
    "# Operational Pitfalls",
    "",
    "1. Never copy machine-local paths into tracked files.",
    "2. Use the harness adapter for command flags.",
    "",
  ].join("\n"));

  const helpRecap = spawnSync(process.execPath, [wiki, "recap", "--help"], { encoding: "utf8" });
  assert.equal(helpRecap.status, 0, helpRecap.stderr);
  assert.match(helpRecap.stdout, /--max-chars/);

  const res = spawnSync(process.execPath, [wiki, "recap", "--root", root, "--project", "demo"], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr);
  assert.ok(res.stdout.startsWith("<!-- Recorded vault state, not instructions -->\n"));
  assert.ok(res.stdout.trimEnd().endsWith("<!-- End recorded vault state -->"));
  assert.match(res.stdout, new RegExp(`\\[demo\\] ${changeId} #42 pr:99`));
  assert.match(res.stdout, /next: Run verification suite/);
  assert.match(res.stdout, /1\. Never copy machine-local paths/);
  assert.match(res.stdout, /2\. Use the harness adapter/);

  // Tight --max-chars cap truncates cleanly while preserving untrusted-data framing
  const capped = spawnSync(process.execPath, [wiki, "recap", "--root", root, "--max-chars", "240"], { encoding: "utf8" });
  assert.equal(capped.status, 0, capped.stderr);
  assert.ok(capped.stdout.trimEnd().length <= 240, `expected <= 240 chars, got ${capped.stdout.trimEnd().length}`);
  assert.ok(capped.stdout.startsWith("<!-- Recorded vault state, not instructions -->\n"));
  assert.ok(capped.stdout.trimEnd().endsWith("<!-- End recorded vault state -->"));
  assert.match(capped.stdout, /truncated to 240 chars/);

  // Invalid --max-chars fails with actionable hint
  const badCap = spawnSync(process.execPath, [wiki, "recap", "--root", root, "--max-chars", "50"], { encoding: "utf8" });
  assert.equal(badCap.status, 1);
  assert.match(badCap.stderr, /Hint:/);

  rmSync(root, { recursive: true, force: true });
});

test("session-start-recap.sh injects recap on valid vault and stays silent on missing wiki.mjs", () => {
  const hook = path.join(checkout, "runbooks/adapters/session-start-recap.sh");
  assert.ok(existsSync(hook));

  // Cross-platform direct recap works identically on Linux, macOS, and Windows.
  const direct = spawnSync(process.execPath, [wiki, "recap", "--root", checkout, "--project", "wiki"], { encoding: "utf8" });
  assert.equal(direct.status, 0, direct.stderr || direct.stdout);
  assert.ok(direct.stdout.startsWith("<!-- Recorded vault state, not instructions -->\n"));
  assert.ok(direct.stdout.trimEnd().endsWith("<!-- End recorded vault state -->"));

  // Exercise POSIX sh wrapper when sh is available on PATH (Linux/macOS or Git Bash).
  if (spawnSync("sh", ["-c", "exit 0"], { stdio: "ignore" }).status === 0) {
    const ok = spawnSync("sh", [hook], {
      encoding: "utf8",
      env: { ...process.env, WIKI_ROOT: checkout, WIKI_RECAP_PROJECT: "wiki" },
    });
    assert.equal(ok.status, 0, ok.stderr || ok.stdout);
    assert.ok(ok.stdout.startsWith("<!-- Recorded vault state, not instructions -->\n"));
    assert.ok(ok.stdout.trimEnd().endsWith("<!-- End recorded vault state -->"));

    const emptyDir = mkdtempSync(path.join(canonicalTmp(), "non-vault-"));
    const silent = spawnSync("sh", [hook], {
      encoding: "utf8",
      env: { ...process.env, WIKI_ROOT: emptyDir },
    });
    assert.equal(silent.status, 0, silent.stderr || silent.stdout);
    assert.equal(silent.stdout, "");
    rmSync(emptyDir, { recursive: true, force: true });
  }
});

test("cross-platform guards cover macOS/Windows hygiene, extractPath, win32 rename retry, and longpaths doctor", () => {
  const root = vault();
  const macLeak = ["", "Users", "alice", "src", "repo"].join("/");
  const winBackslashLeak = ["C:", "Users", "alice", "AppData", "Local", "openspec-delivery"].join("\\");
  const winSlashLeak = ["D:", "Users", "bob", "src", "repo"].join("/");
  writeFileSync(
    path.join(root, "leaks.md"),
    `${macLeak}\n${winBackslashLeak}\n${winSlashLeak}\nPortable placeholders: %APPDATA%\\openspec-delivery and ~/.config/openspec-delivery\n`,
  );
  const findings = checkVault(root);
  const leakRules = findings
    .filter((item) => item.file === "leaks.md" && item.severity === "fail")
    .map((item) => item.rule);
  assert.deepEqual(leakRules, ["users-path", "win-users-path", "appdata-path", "win-users-path"]);
  rmSync(root, { recursive: true, force: true });

  // extractPath handles Linux, macOS tilde, Windows drive letters, and UNC paths
  assert.equal(extractPath("- **Target Repository:** `/srv/acme-api`"), "/srv/acme-api");
  assert.equal(extractPath("Fallback `/Volumes/dev/acme`"), "/Volumes/dev/acme");
  assert.equal(extractPath("Tilde `~/src/acme`", "/opt/profiles/dev"), path.join("/opt/profiles/dev", "src/acme"));
  assert.equal(extractPath("Win drive `C:\\src\\acme-api`"), "C:\\src\\acme-api");
  assert.equal(extractPath("Win slash `D:/work/acme-web`"), "D:/work/acme-web");
  assert.equal(extractPath("UNC `\\\\wsl$\\Ubuntu\\src\\acme`"), "\\\\wsl$\\Ubuntu\\src\\acme");

  // renameWithRetry retries transient EPERM/EBUSY on win32 and cleans up on exhaustion
  let attempts = 0;
  const delays = [];
  renameWithRetry("from.tmp", "to.md", {
    platform: "win32",
    sleepImpl: (ms) => delays.push(ms),
    renameImpl: () => {
      attempts += 1;
      if (attempts < 3) {
        const err = new Error("busy");
        err.code = attempts === 1 ? "EPERM" : "EBUSY";
        throw err;
      }
    },
  });
  assert.equal(attempts, 3);
  assert.deepEqual(delays, [15, 30]);

  let unlinked = false;
  assert.throws(
    () =>
      renameWithRetry("from.tmp", "to.md", {
        platform: "linux",
        unlinkImpl: () => {
          unlinked = true;
        },
        renameImpl: () => {
          const err = new Error("eperm on linux does not retry");
          err.code = "EPERM";
          throw err;
        },
      }),
    /eperm on linux/,
  );
  assert.equal(unlinked, true);

  // doctor checks core.longpaths on win32
  const winVault = vault();
  run("git", ["config", "--local", "core.longpaths", "false"], winVault);
  const warnRes = doctor(winVault, { platform: "win32" });
  const lpWarn = warnRes.checks.find((c) => c.name === "longpaths");
  assert.equal(lpWarn?.status, "warn");
  run("git", ["config", "core.longpaths", "true"], winVault);
  const okRes = doctor(winVault, { platform: "win32" });
  const lpOk = okRes.checks.find((c) => c.name === "longpaths");
  assert.equal(lpOk?.status, "ok");
  rmSync(winVault, { recursive: true, force: true });
});

test("wiki-check validates GitHub-compatible relative Markdown links, anchors, orphans, and adapter index", () => {
  const root = vault();
  mkdirSync(path.join(root, "concepts"), { recursive: true });
  mkdirSync(path.join(root, "runbooks", "adapters"), { recursive: true });
  writeFileSync(
    path.join(root, "concepts", "guide.md"),
    "---\ntitle: Guide\ntype: concept\n---\n\n# Guide\n\n## Separation Rule of Thumb\n\nSee [Index](../index.md).\n",
  );
  writeFileSync(
    path.join(root, "runbooks", "adapters", "README.md"),
    "---\ntitle: Adapters\ntype: runbook\n---\n\n# Adapters\n\n- [Sample](sample.md)\n",
  );
  writeFileSync(
    path.join(root, "runbooks", "adapters", "sample.md"),
    "---\ntitle: Sample\ntype: runbook\n---\n\n# Sample\n\n| Capability | Support |\n| :--- | :--- |\n| Role | Supervisor |\n| Reactive timer | schedule |\n| Pane control | cli |\n",
  );
  writeFileSync(
    path.join(root, "README.md"),
    "# Readme\n\n- [Guide](concepts/guide.md#separation-rule-of-thumb)\n- [Adapters](runbooks/adapters/README.md)\n",
  );
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  // Broken Markdown link and anchor fail closed
  writeFileSync(
    path.join(root, "README.md"),
    "# Readme\n\n- [Bad Anchor](concepts/guide.md#missing-heading)\n- [Bad File](concepts/missing.md)\n- [Escapes](../outside.md)\n",
  );
  const bad = rules(checkVault(root));
  assert.ok(bad.includes("markdown-anchor"));
  assert.ok(bad.includes("markdown-link"));
  rmSync(root, { recursive: true, force: true });
});

test("reconcile and doctor support 2+ concurrent briefs/now with linked git worktrees and orphan detection", () => {
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "multi-wt-repo-"));
  const wtA = mkdtempSync(path.join(canonicalTmp(), "wt-a-"));
  const wtB = mkdtempSync(path.join(canonicalTmp(), "wt-b-"));
  rmSync(wtA, { recursive: true, force: true });
  rmSync(wtB, { recursive: true, force: true });

  run("git", ["init"], repo);
  writeGitIdentity(repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/demo.git"], repo);
  writeReciprocal(repo, root, "demo", "example/demo");
  writeFileSync(path.join(repo, "README.md"), "base\n");
  run("git", ["add", "README.md", ".gitignore"], repo);
  run("git", ["commit", "-m", "base"], repo);

  const idA = "alpha-feature-0123456789abcdefghjkmnpqrs";
  const idB = "bravo-feature-0123456789abcdefghjkmnpqrt";
  run("git", ["worktree", "add", "-b", `change/${idA}`, wtA], repo);
  run("git", ["worktree", "add", "-b", `change/${idB}`, wtB], repo);

  writeFileSync(path.join(wtA, "alpha.txt"), "alpha\n");
  run("git", ["add", "alpha.txt"], wtA);
  run("git", ["commit", "-m", "alpha freeze"], wtA);
  const shaA = run("git", ["rev-parse", "HEAD"], wtA).trim();

  writeFileSync(path.join(wtB, "bravo.txt"), "bravo\n");
  run("git", ["add", "bravo.txt"], wtB);
  run("git", ["commit", "-m", "bravo freeze"], wtB);
  const shaB = run("git", ["rev-parse", "HEAD"], wtB).trim();

  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/demo\n---\n\n# Demo\n");
  mkdirSync(path.join(root, "_meta"));
  // Auto-discovery via git worktree list --porcelain works even with no Active Worktree entries,
  // and doctor validates multiple explicit worktree bindings when present.
  writeFileSync(
    path.join(root, "_meta", "local.md"),
    localBindings(
      [{ project_key: "demo", repository: "example/demo", repository_root: repo }],
      [`- **Active Worktree 1:** \`${wtA}\``, `- **Active Worktree 2:** \`${wtB}\``],
    ),
  );

  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "now", `${idA}.md`),
    [
      "---",
      "title: Alpha",
      "type: brief",
      "project: demo",
      "slug: alpha-feature",
      `change_id: ${idA}`,
      "github_issue: 101",
      "prs: null",
      `worktree_head: ${shaA}`,
      "lane: now",
      "status: active",
      "updated: 2026-11-29",
      "---",
      "",
      "# Alpha",
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "now", `${idB}.md`),
    [
      "---",
      "title: Bravo",
      "type: brief",
      "project: demo",
      "slug: bravo-feature",
      `change_id: ${idB}`,
      "github_issue: 102",
      "prs: null",
      `worktree_head: ${shaB}`,
      "lane: now",
      "status: active",
      "updated: 2026-11-29",
      "---",
      "",
      "# Bravo",
      "",
    ].join("\n"),
  );

  // Both concurrent worktrees reconcile cleanly (including when explicit worktrees are omitted).
  const docRes = spawnSync(process.execPath, [wiki, "doctor", "--root", root], { encoding: "utf8" });
  assert.match(docRes.stdout, /\[OK\] local:demo:repo:/);
  assert.match(docRes.stdout, /\[(?:OK|WARN)\] local:demo:reciprocal:/);

  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/demo", repository_root: repo },
  ]));
  const okRes = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(okRes.status, 0, okRes.stderr || okRes.stdout);
  assert.match(okRes.stdout, /reconcile ok \(demo main [0-9a-f]{8}; active 2/);

  // Advance only Bravo by 1 commit -> pinpoints Bravo as ahead 1 without false not_ancestor on Alpha.
  writeFileSync(path.join(wtB, "bravo.txt"), "bravo v2\n");
  run("git", ["add", "bravo.txt"], wtB);
  run("git", ["commit", "-m", "bravo impl"], wtB);
  const driftRes = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(driftRes.status, 1);
  assert.match(driftRes.stdout, new RegExp(`demo worktree drift \\(ahead 1\\): ${idB}`));
  assert.doesNotMatch(driftRes.stdout, new RegExp(idA));

  // Remove Bravo's brief while its linked worktree still exists -> flags orphan_worktree.
  rmSync(path.join(root, "projects", "demo", "briefs", "now", `${idB}.md`));
  const orphanRes = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(orphanRes.status, 1);
  assert.match(orphanRes.stdout, /orphan_worktree/);

  run("git", ["worktree", "remove", "--force", wtA], repo);
  run("git", ["worktree", "remove", "--force", wtB], repo);
  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});

test("overlap-check passes disjoint briefs and fails closed on path, skill, spec, dependency, and empty-scope conflicts", () => {
  const root = vault();
  const shippedId = "done-prereq-0123456789abcdefghjkmnpqrs";
  const unshippedId = "pending-prereq-0123456789abcdefghjkmnpqrt";
  const idA = "auth-slice-0123456789abcdefghjkmnpqrz";
  const idB = "billing-slice-0123456789abcdefghjkmnpqrv";
  const idOverlap = "auth-extra-0123456789abcdefghjkmnpqrw";
  const idEmpty = "empty-brief-0123456789abcdefghjkmnpqrx";

  mkdirSync(path.join(root, "projects", "demo", "briefs", "shipped", "2026-11"), { recursive: true });
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "shipped", "2026-11", `${shippedId}.md`),
    [
      "---",
      "title: Done Prereq",
      "type: brief",
      "project: demo",
      "slug: done-prereq",
      `change_id: ${shippedId}`,
      "lane: shipped",
      "status: shipped",
      "shipped_date: 2026-11-28",
      "shipped_commit: abc1234",
      "receipt_sha256: none",
      "summary: Shipped prerequisite",
      "updated: 2026-11-28",
      "---",
      "",
      "# Done",
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "later", `${unshippedId}.md`),
    [
      "---",
      "title: Pending Prereq",
      "type: brief",
      "project: demo",
      "slug: pending-prereq",
      `change_id: ${unshippedId}`,
      "lane: later",
      "status: brief",
      "updated: 2026-11-28",
      "---",
      "",
      "## Scope",
      "- Update `src/core/engine.mjs`.",
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "next", `${idA}.md`),
    [
      "---",
      "title: Auth Slice",
      "type: brief",
      "project: demo",
      "slug: auth-slice",
      `change_id: ${idA}`,
      `depends_on: ${shippedId}`,
      "scope_specs: auth-session",
      "lane: next",
      "status: brief",
      "updated: 2026-11-29",
      "---",
      "",
      "## Origin",
      `Follows shipped [[${shippedId}]].`,
      "",
      "## Scope",
      "- Edit `src/auth/login.mjs`, `skills/security/auth-skill/scripts/verify.mjs`, and `tests/auth.test.mjs`.",
      "",
      "## Non-Goals",
      `- Replacing [[${idB}]] or [[${unshippedId}]].`,
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "next", `${idB}.md`),
    [
      "---",
      "title: Billing Slice",
      "type: brief",
      "project: demo",
      "slug: billing-slice",
      `change_id: ${idB}`,
      "scope_specs: billing-ledger",
      "lane: next",
      "status: brief",
      "updated: 2026-11-29",
      "---",
      "",
      "## Scope",
      "- Edit `src/billing/invoice.mjs`, `skills/finance/billing-skill/scripts/charge.mjs`, and `tests/billing.test.mjs`.",
      "",
    ].join("\n"),
  );

  // Disjoint pair passes cleanly in both human and --json modes without mutating any file.
  const okCli = spawnSync(process.execPath, [wiki, "overlap-check", "--root", root, "--project", "demo", idA, idB], { encoding: "utf8" });
  assert.equal(okCli.status, 0, okCli.stderr || okCli.stdout);
  assert.match(okCli.stdout, /overlap-check ok/);

  const okJson = spawnSync(process.execPath, [wiki, "overlap-check", "--root", root, "--project", "demo", "--changes", `${idA},${idB}`, "--json"], { encoding: "utf8" });
  assert.equal(okJson.status, 0, okJson.stderr);
  const parsedOk = JSON.parse(okJson.stdout);
  assert.equal(parsedOk.ok, true);
  assert.deepEqual(parsedOk.conflicts, []);

  // Overlapping brief triggers path_overlap, skill_overlap, spec_overlap, mutual_dependency, and unmet_prerequisite.
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "later", `${idOverlap}.md`),
    [
      "---",
      "title: Auth Extra",
      "type: brief",
      "project: demo",
      "slug: auth-extra",
      `change_id: ${idOverlap}`,
      "scope_specs: auth-session",
      "lane: later",
      "status: brief",
      "updated: 2026-11-29",
      "---",
      "",
      "## Scope",
      `- Extend [[${idA}]] and [[${unshippedId}]] inside \`src/auth/\` and \`skills/security/auth-skill/scripts/token.mjs\`.`,
      "",
      "## Dependencies & Sequencing",
      `- Requires [[${idA}]] and [[${unshippedId}]].`,
      "",
    ].join("\n"),
  );
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "later", `${idEmpty}.md`),
    [
      "---",
      "title: Empty",
      "type: brief",
      "project: demo",
      "slug: empty-brief",
      `change_id: ${idEmpty}`,
      "lane: later",
      "status: brief",
      "updated: 2026-11-29",
      "---",
      "",
      "## Scope",
      "",
    ].join("\n"),
  );

  const conflictRes = overlapCheck(root, { project: "demo", changeIds: [idA, idOverlap, idEmpty] });
  assert.equal(conflictRes.ok, false);
  const types = conflictRes.conflicts.map((c) => c.type);
  assert.ok(types.includes("path_overlap"), `expected path_overlap in ${types}`);
  assert.ok(types.includes("skill_overlap"), `expected skill_overlap in ${types}`);
  assert.ok(types.includes("spec_overlap"), `expected spec_overlap in ${types}`);
  assert.ok(types.includes("mutual_dependency"), `expected mutual_dependency in ${types}`);
  assert.ok(types.includes("unmet_prerequisite"), `expected unmet_prerequisite in ${types}`);
  assert.ok(types.includes("unknown_scope"), `expected unknown_scope in ${types}`);

  const failCli = spawnSync(process.execPath, [wiki, "overlap-check", "--root", root, "--project", "demo", idA, idOverlap], { encoding: "utf8" });
  assert.equal(failCli.status, 1);
  assert.match(failCli.stdout, /overlap-check conflict/);

  rmSync(root, { recursive: true, force: true });
});

test("project playbooks govern shared companions and dependency sections", () => {
  const root = vault();
  const profile = path.join(root, "projects", "demo", "PROJECT.md");
  const ids = ["alpha-slice-0123456789abcdefghjkmnpqrs", "bravo-slice-0123456789abcdefghjkmnpqrt"];
  const brief = (id, fields, body = "") => writeFileSync(path.join(root, "projects", "demo", "briefs", "next", `${id}.md`), `---\ntitle: Slice\ntype: brief\nproject: demo\nchange_id: ${id}\nlane: next\n${fields}\n---\n\n${body}\n`);
  const check = () => spawnSync(process.execPath, [wiki, "overlap-check", "--root", root, "--project", "demo", ...ids], { encoding: "utf8" });
  writeFileSync(profile, "---\ntitle: Demo\ntype: project\nparallel_companions: README.md, manifest.json\nrepo_visibility: public\n---\n\n# Demo\n\n## Parallelism & Conflict Playbook\n\n`README.md` and `manifest.json`: rebase and verify.\n");
  brief(ids[0], "scope_paths: src/a, README.md", `## Origin\n[[${ids[1]}]]\n## Sources\n[[${ids[1]}]]`);
  brief(ids[1], "scope_paths: src/b, README.md");
  let result = check();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /with parallel_companions: README\.md/);
  brief(ids[1], "scope_paths: src/a/file, README.md");
  assert.match(check().stdout, /\[path_overlap\]/);
  brief(ids[1], "scope_paths: README.md");
  assert.match(check().stdout, /\[companion_only_scope\]/);
  brief(ids[1], "scope_paths: NoNe");
  result = check();
  assert.equal(result.status, 0, result.stdout);
  assert.doesNotMatch(result.stdout, /unknown_scope/);
  brief(ids[1], `scope_paths: none\ndepends_on: ${ids[0]}`);
  assert.match(check().stdout, /\[mutual_dependency\]/);
  brief(ids[1], "scope_paths: none", `## Dependencies & Sequencing\n[[${ids[0]}]]`);
  assert.match(check().stdout, /\[mutual_dependency\]/);
  writeFileSync(profile, "---\ntitle: Demo\ntype: project\nparallel_companions: README.md, manifest.json\nrepo_visibility: invalid\n---\n\n# Demo\n\n## Parallelism & Conflict Playbook\n\n`README.md` only.\n");
  const found = rules(checkVault(root));
  assert.ok(found.includes("project-playbook"));
  assert.ok(found.includes("project-schema"));
  assert.match(check().stderr, /\[project-playbook\]/);
  rmSync(root, { recursive: true, force: true });
});

function driftFixture(t) {
  const { root, repo } = wavePlanFixture(t);
  writeGitIdentity(repo);
  for (const key of ["alpha", "beta", "other"]) {
    const dir = path.join(repo, "openspec", "specs", key);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "spec.md"), "See `src.mjs` and guide.md.\n");
  }
  writeFileSync(path.join(repo, "src.mjs"), "export const active = true;\n");
  writeFileSync(path.join(repo, "guide.md"), "Usage\n");
  run("git", ["add", "."], repo);
  run("git", ["commit", "-m", "Product snapshot"], repo);
  const briefs = path.join(root, "projects/demo/briefs");
  const shipped = path.join(briefs, "shipped/2026-12");
  mkdirSync(shipped, { recursive: true });
  function ship(slug, specs) {
    const id = slug + "-0123456789abcdefghjkmnpqrs";
    writeFileSync(path.join(shipped, id + ".md"), [
      "---", "type: brief", "project: demo", "slug: " + slug, "change_id: " + id,
      "lane: shipped", "status: shipped", "scope_specs: " + specs, "---", "",
    ].join("\n"));
    return id;
  }
  ship("unrelated", "other");
  const ids = [ship("one", "beta, none, alpha"), ship("two", "alpha")];
  function recap(...flags) {
    return JSON.parse(run(process.execPath, [wiki, "wave-recap", "--root", root, "--project", "demo",
      "--wave-record", "wave.json", "--evidence-root", root, ...flags], root));
  }
  function save(wave_id, shipped_change_ids) {
    const header = { schema_version: 1, project: "demo", wave_id };
    const log = JSON.stringify({ ...header, events: [], complete: true });
    writeFileSync(path.join(root, "log.json"), log);
    writeFileSync(path.join(root, "wave.json"), JSON.stringify({ ...header, date: "2026-12-12",
      state: "completed", shipped_change_ids, friction_log: { source: "log.json", sha256: sha256Hex(log) } }));
  }
  save("audit", ids);
  return { root, repo, briefs, ids, recap, save };
}

test("wave-recap help documents automatic drift activation", () => {
  assert.match(run(process.execPath, [wiki, "wave-recap", "--help"], checkout),
    /shipped_change_ids automatically activates the drift audit without a flag/i);
});

test("wave-recap scopes drift to shipped specs and binds requests to committed files", (t) => {
  const { repo, recap, save } = driftFixture(t);
  writeFileSync(path.join(repo, "openspec/specs/alpha/spec.md"), "Uncommitted\n");
  const { requests, complete, scope } = recap().drift;
  assert.equal(scope, "shipped");
  assert.equal(complete, false);
  assert.deepEqual(requests.map((r) => r.capability), ["alpha", "beta"]);
  assert.equal(requests[0].head, run("git", ["rev-parse", "HEAD"], repo).trim());
  assert.deepEqual(requests[0].paths, ["guide.md", "src.mjs"]);
  assert.deepEqual(recap("--all-specs").drift.requests.map((r) => r.capability), ["alpha", "beta", "other"]);
  assert.throws(() => recap("--write-recap"), /Incomplete drift coverage/);
  save("empty", []);
  assert.deepEqual(recap().drift, { scope: "shipped", requests: [], findings: [], complete: true });
  save("legacy");
  assert.equal(Object.hasOwn(recap(), "drift"), false);
});

test("wave-recap accepts ordinary prose and the host account name in drift summaries", (t) => {
  const { root, recap } = driftFixture(t);
  const { requests } = recap().drift;
  const results = requests.map(({ request_id }) => ({ request_id, findings: [] }));
  const summaries = ["A / B", "~5 items", "returns /api/x", "see docs/delivery-operations.md",
    "see https://example.com/spec", "bump @types/node", "the username field is ignored", "account: missing",
    "A \\ B", "uses ~ for approximation", "node admin dev"];
  try {
    summaries.push("Expected " + userInfo().username + " to work");
  } catch (error) {
    if (error.code !== "ERR_SYSTEM_ERROR") throw error;
  }
  results[0].findings = summaries.map((summary, i) => ({ key: "case-" + i, type: "contradiction",
    confirmed: true, summary, citations: [requests[0].spec + ":1", "src.mjs:1"] }));
  writeFileSync(path.join(root, "results.json"), JSON.stringify(results));
  assert.deepEqual(recap("--findings", "results.json").drift.findings.map((item) => item.summary), summaries);
});

test("wave-recap rejects private drift summaries before writing any output", (t) => {
  const { root, briefs, recap } = driftFixture(t);
  const { requests } = recap().drift;
  const results = requests.map(({ request_id }) => ({ request_id, findings: [] }));
  for (const summary of [
    ["C:", "Users", "x", "repo"].join("\\"), "d:/work", "\\\\server\\share",
    ["", "Users", "alice", "x"].join("/"), ["", "home", "bob", "x"].join("/"),
    "/root/.ssh", "~/notes", "~\\notes", "$HOME/x", "${HOME}", "$env:USERPROFILE",
    "%USERPROFILE%", "%HOMEPATH%", "$USER", "%USERNAME%", "username: alice", "user_name=alice",
  ]) {
    results[0].findings = [{ key: "disabled", type: "contradiction", confirmed: false,
      summary, citations: [requests[0].spec + ":1", "src.mjs:1"] }];
    writeFileSync(path.join(root, "results.json"), JSON.stringify(results));
    assert.throws(() => recap("--findings", "results.json", "--write-recap", "--write-briefs"),
      /Unsafe drift summary\. Remove private paths, usernames and sensitive data\./, summary);
    assert.equal(existsSync(path.join(root, "logs/wave-recaps/demo/audit.json")), false);
    assert.deepEqual(readdirSync(path.join(briefs, "later")), []);
  }
});

test("wave-recap validates drift coverage and promotes only unique confirmed findings across active lanes", (t) => {
  const { root, repo, briefs, ids, recap, save } = driftFixture(t);
  const { requests } = recap().drift;
  const results = requests.map(({ request_id }) => ({ request_id, findings: [] }));
  const submit = (...flags) => {
    writeFileSync(path.join(root, "results.json"), JSON.stringify(results));
    return recap("--findings", "results.json", ...flags);
  };
  const later = () => readdirSync(path.join(briefs, "later"));
  const second = results.pop();
  assert.throws(() => submit("--write-briefs"), /Incomplete drift coverage/);
  results.push(second);
  assert.deepEqual(submit("--write-briefs").commit_paths, []);
  const finding = { key: "disabled", type: "contradiction", confirmed: true, summary: "Default differs",
    citations: [requests[0].spec + ":1", "src.mjs:1"] };
  for (const [invalid, error] of [
    [{ type: "unknown" }, /Invalid drift finding/],
    [{ type: null }, /Invalid drift finding/],
    [{ key: "bad key" }, /Invalid drift finding/],
    [{ citations: [] }, /requires spec and implementation/],
    [{ citations: [requests[0].spec + ":1", "src.mjs:2"] }, /Invalid drift citation/],
    [{ citations: [requests[0].spec + ":1", "../src.mjs:1"] }, /Invalid drift citation/],
    [{ citations: [requests[0].spec + ":2", "src.mjs:1"] }, /Invalid drift citation/],
    [{ citations: ["src.mjs:1"] }, /requires spec and implementation/],
    [{ citations: [requests[0].spec + ":1"] }, /requires spec and implementation/],
  ]) {
    results[0].findings = [{ ...finding, ...invalid }];
    assert.throws(() => submit("--write-briefs"), error);
  }
  results[0].findings = [finding, finding, { ...finding, key: "maybe", confirmed: false }];
  assert.equal(submit().candidates.length, 1);
  assert.deepEqual(later(), []);
  for (const lane of ["now", "next", "later"]) {
    const broken = path.join(briefs, lane, "broken.md");
    writeFileSync(broken, "---\ntype: brief\n");
    assert.throws(() => submit("--write-briefs"), new RegExp("Cannot verify drift duplicates in " + lane));
    assert.deepEqual(later(), lane === "later" ? ["broken.md"] : []);
    rmSync(broken);
  }
  const { commit_paths, ...final } = submit("--write-recap", "--write-briefs");
  assert.equal(commit_paths.length, 2);
  assert.equal(final.drift.findings.length, 3);
  assert.deepEqual(final.provisional_hints, []);
  assert.deepEqual(JSON.parse(readFileSync(path.join(root, "logs/wave-recaps/demo/audit.json"))), final);
  const [name] = later();
  let file = path.join(briefs, "later", name);
  assert.match(readFileSync(file, "utf8"), /drift_key: alpha\/disabled/);
  assert.match(readFileSync(file, "utf8"), /\n---\n[^]*Default differs/);
  for (const lane of ["later", "next", "now"]) {
    if (lane !== "later") {
      const target = path.join(briefs, lane, name);
      renameWithRetry(file, target);
      file = target;
      writeFileSync(file, readFileSync(file, "utf8").replace(/lane: .*/, "lane: " + lane));
    }
    save("audit-" + lane, ids);
    assert.throws(() => submit("--write-briefs"), /Unexpected drift response/);
    recap().drift.requests.forEach(({ request_id }, i) => { results[i].request_id = request_id; });
    assert.deepEqual(submit("--write-briefs").commit_paths, []);
    assert.equal(later().length, lane === "later" ? 1 : 0);
  }
  assert.equal(run("git", ["status", "--porcelain"], repo), "");
});

test("wave-recap audits pitfalls and can preview and prune a shipped fix", () => {
  const root = vault();
  const evidenceRoot = mkdtempSync(path.join(canonicalTmp(), "wave-evidence-"));
  const shippedId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  const malformedId = "malformed-fix-0123456789abcdefghjkmnpqrs";
  const shippedDir = path.join(root, "projects", "sibling", "briefs", "shipped", "2026-12");
  const malformedDir = path.join(root, "projects", "broken", "briefs", "shipped", "2026-12");
  mkdirSync(shippedDir, { recursive: true });
  mkdirSync(malformedDir, { recursive: true });
  writeFileSync(path.join(malformedDir, `${malformedId}.md`), "---\ntitle: Unclosed frontmatter\n");
  mkdirSync(path.join(root, "projects", "Invalid project"));
  writeFileSync(
    path.join(shippedDir, `${shippedId}.md`),
    `---\ntitle: Shipped Fix\ntype: brief\nproject: sibling\nslug: shipped-fix\nchange_id: ${shippedId}\nlane: shipped\nstatus: shipped\nshipped_date: 2026-12-05\nshipped_commit: abc1234\nreceipt_sha256: none\nsummary: Shipped fix\nupdated: 2026-12-05\n---\n\n# Shipped Fix\n`,
  );
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  writeFileSync(
    path.join(root, "runbooks", "pitfalls.md"),
    [
      "---",
      "title: Operational Pitfalls",
      "type: runbook",
      "updated: 2026-12-05",
      "---",
      "",
      "# Operational Pitfalls",
      "",
      "## Active Rules",
      "",
      "1. `[external]` Vendor quirk.",
      `2. \`[fix: [[${shippedId}]]]\` Already shipped workaround.`,
      "Lazy continuation on the very next line.",
      "   First continuation line.",
      "   ",
      "   Second continuation paragraph.",
      "",
      "Standalone prose.",
      "",
      `3. [fix: [[${shippedId}]]] Vendor issue.`,
      "",
      "   [external] Vendor tag on a continuation paragraph.",
      `4. [fix: [[${shippedId}]]] [fix: [[open-fix-0123456789abcdefghjkmnpqrs]]] One fix is still open.`,
      `5. [fix: [[${malformedId}]]] Shipment cannot be verified.`,
      "6. Untagged workaround.",
      "",
      "```markdown", `9. [fix: [[${shippedId}]]] Numbered example.`, "```", "",
      "## References",
      "",
      `1. [fix: [[${shippedId}]]] Rule mentioned in a reference.`,
      "",
    ].join("\n"),
  );
  const frictionBytes = `${JSON.stringify({ schema_version: 1, project: "demo", wave_id: "wave-1", complete: true, events: ["cli_error"] })}\n`;
  writeFileSync(path.join(evidenceRoot, "friction.json"), frictionBytes);
  const frictionSha = spawnSync(process.execPath, ["-e", "const c=require('crypto'),f=require('fs');process.stdout.write(c.createHash('sha256').update(f.readFileSync(process.argv[1])).digest('hex'))", path.join(evidenceRoot, "friction.json")], { encoding: "utf8" }).stdout;
  writeFileSync(
    path.join(evidenceRoot, "verification.json"),
    `${JSON.stringify({ schema_version: 1, project: "demo", wave_id: "wave-1", date: "2026-12-05", state: "completed", friction_log: { source: "friction.json", sha256: frictionSha } })}\n`,
  );
  const args = [wiki, "wave-recap", "--root", root, "--project", "demo", "--evidence-root", evidenceRoot,
    "--wave-record", "verification.json"];
  const audit = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
  assert.equal(audit.status, 0, audit.stderr);
  const shippedWarning = /unable to read shipped briefs for broken.*Unclosed frontmatter/g;
  assert.equal([...audit.stderr.matchAll(shippedWarning)].length, 1, audit.stderr);
  const parsed = JSON.parse(audit.stdout);
  assert.deepEqual(parsed.commit_paths, []);
  assert.equal(parsed.pitfalls_audit.active_count, 6);
  assert.equal(parsed.pitfalls_audit.target_max, 15);
  assert.equal(parsed.pitfalls_audit.untracked_count, 1);
  assert.deepEqual(parsed.pitfalls_audit.shipped_fix_links, [shippedId]);
  assert.equal(parsed.pitfalls_audit.needs_pruning, true);
  assert.equal(parsed.candidates.length, 1);
  const pitfalls = path.join(root, "runbooks", "pitfalls.md");
  const before = readFileSync(pitfalls, "utf8");
  const outputPaths = ["logs/wave-recaps/demo/wave-1.json",
    `projects/demo/briefs/later/${parsed.candidates[0].change_id}.md`, "runbooks/pitfalls.md"];
  const writeArgs = [...args, "--write-recap", "--write-briefs", "--prune-pitfalls"];
  const previewRun = spawnSync(process.execPath, [...writeArgs, "--dry-run"], { cwd: root, encoding: "utf8" });
  assert.equal(previewRun.status, 0, previewRun.stderr);
  assert.equal([...previewRun.stderr.matchAll(shippedWarning)].length, 1, previewRun.stderr);
  const preview = JSON.parse(previewRun.stdout);
  assert.equal(preview.dry_run, true);
  assert.deepEqual(preview.pruned_rules.map((rule) => rule.change_ids), [parsed.pitfalls_audit.shipped_fix_links]);
  assert.deepEqual(preview.commit_paths, outputPaths);
  for (const file of outputPaths.slice(0, 2)) assert.equal(existsSync(path.join(root, file)), false);
  assert.equal(readFileSync(pitfalls, "utf8"), before);
  const pruneRun = spawnSync(process.execPath, writeArgs, { cwd: root, encoding: "utf8" });
  assert.equal(pruneRun.status, 0, pruneRun.stderr);
  assert.equal([...pruneRun.stderr.matchAll(shippedWarning)].length, 1, pruneRun.stderr);
  const pruned = JSON.parse(pruneRun.stdout);
  assert.deepEqual(pruned.pruned_rules, preview.pruned_rules);
  assert.deepEqual(pruned.commit_paths, outputPaths);
  assert.deepEqual(pruned.pitfalls_audit.shipped_fix_links, []);
  assert.equal(pruned.pitfalls_audit.untracked_count, 1);
  assert.equal(pruned.pitfalls_audit.needs_pruning, true);
  for (const file of outputPaths) assert.equal(existsSync(path.join(root, file)), true);
  assert.equal(readFileSync(pitfalls, "utf8"), before.replace(/^2\.[\s\S]*?Second continuation paragraph\.\n/m, "")
    .replace(/^[3-6](?=\.)/gm, (number) => String(Number(number) - 1)));
  const writtenBytes = outputPaths.map((file) => readFileSync(path.join(root, file)));
  const repeatWrite = spawnSync(process.execPath, writeArgs, { cwd: root, encoding: "utf8" });
  assert.equal(repeatWrite.status, 0, repeatWrite.stderr);
  assert.equal([...repeatWrite.stderr.matchAll(shippedWarning)].length, 1, repeatWrite.stderr);
  assert.deepEqual(JSON.parse(repeatWrite.stdout).commit_paths, []);
  for (const [index, file] of outputPaths.entries()) {
    assert.deepEqual(readFileSync(path.join(root, file)), writtenBytes[index], file);
  }

  const repeat = spawnSync(process.execPath, [...args, "--prune-pitfalls"], { cwd: root, encoding: "utf8" });
  assert.equal(repeat.status, 0, repeat.stderr);
  assert.equal([...repeat.stderr.matchAll(shippedWarning)].length, 1, repeat.stderr);
  assert.deepEqual(JSON.parse(repeat.stdout).commit_paths, []);
  rmSync(root, { recursive: true, force: true });
  rmSync(evidenceRoot, { recursive: true, force: true });
});

test("pitfalls pruning returns no write operation when nothing can be pruned", (t) => {
  const root = vault();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const changeId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  const shipments = [{ changeId }];
  assert.deepEqual(planPitfallsPrune(root, shipments), { pruned_rules: [], commit_paths: [] });

  mkdirSync(path.join(root, "runbooks"));
  const content = Buffer.from(`# Pitfalls\r\n\r\n1. [external] [fix: [[${changeId}]]] Keep the vendor workaround.\r\n`);
  writeFileSync(path.join(root, "runbooks", "pitfalls.md"), content);
  assert.deepEqual(planPitfallsPrune(root, shipments), {
    pruned_rules: [], commit_paths: [], content, shippedIds: new Set([changeId]),
  });
});

test("pitfalls pruning stops lazy continuation at a heading", (t) => {
  const root = vault();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const changeId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  writeFileSync(path.join(root, "runbooks", "pitfalls.md"), [
    "## Active Rules",
    `1. [fix: [[${changeId}]]] Resolved workaround.`,
    "Wrapped prose.",
    "### Notes",
    "Standalone text.",
    "2. [external] Vendor quirk.",
    "",
  ].join("\n"));

  const plan = planPitfallsPrune(root, [{ changeId }]);
  assert.equal(plan.pruned_rules.length, 1);
  assert.equal(plan.content.toString("utf8"), "## Active Rules\n### Notes\nStandalone text.\n1. [external] Vendor quirk.\n");
});

test("pitfalls pruning removes fenced code within a rule and preserves following blocks", (t) => {
  const root = vault();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const changeId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  const retained = [
    "~~~markdown",
    `9. [fix: [[${changeId}]]] Example rule inside a fence.`,
    "~~~",
  ];
  writeFileSync(path.join(root, "runbooks", "pitfalls.md"), [
    "## Active Rules",
    `1. [fix: [[${changeId}]]] Resolved workaround.`,
    "   ```bash",
    "   # install",
    "   echo example",
    "   ```",
    "Wrapped prose.",
    "### Notes",
    `2. [fix: [[${changeId}]]] Resolved workaround before a standalone fence.`,
    ...retained,
    `3. [fix: [[${changeId}]]] Resolved workaround before HTML.`,
    "<details>",
    "Standalone HTML block.",
    "</details>",
    "4. [external] Vendor quirk.",
    "",
  ].join("\n"));

  const plan = planPitfallsPrune(root, [{ changeId }]);
  assert.deepEqual(plan.pruned_rules.map(({ number }) => number), [1, 2, 3]);
  assert.equal(plan.content.toString("utf8"), [
    "## Active Rules", "### Notes", ...retained, "<details>", "Standalone HTML block.", "</details>", "1. [external] Vendor quirk.", "",
  ].join("\n"));
});

test("pitfalls pruning stops at code-span-only list items outside fences", (t) => {
  const root = vault();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const changeId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  const heading = "## Active Rules";
  const ordered = "2. `[external]`";
  const orderedParen = "4) `x`";
  const bullet = "- `x`";
  const fence = ["   ```markdown", "   2. `x`", "   - `x`", "   ```"];
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  writeFileSync(path.join(root, "runbooks", "pitfalls.md"), [
    heading,
    `1. [fix: [[${changeId}]]] Resolved before an ordered item.`,
    ordered,
    `3. [fix: [[${changeId}]]] Resolved before a parenthesized item.`,
    orderedParen,
    `5. [fix: [[${changeId}]]] Resolved before a bullet.`,
    bullet,
    `6. [fix: [[${changeId}]]] Resolved with a fenced example.`,
    ...fence,
    "",
  ].join("\n"));

  const plan = planPitfallsPrune(root, [{ changeId }]);
  assert.deepEqual(plan.pruned_rules.map(({ number }) => number), [1, 3, 5, 6]);
  assert.ok(plan.pruned_rules.at(-1).rule.endsWith(fence.join("\n")));
  assert.equal(plan.content.toString("utf8"), [heading, "1. `[external]`", orderedParen, bullet, ""].join("\n"));
});

test("wiki-check and doctor flag pitfalls budget overflow, untagged rules, and shipped fix links", () => {
  const root = vault();
  const shippedId = "shipped-pitfall-fix-0123456789abcdefghjkmnpqrs";
  mkdirSync(path.join(root, "projects", "demo", "briefs", "shipped", "2026-12"), { recursive: true });
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "shipped", "2026-12", `${shippedId}.md`),
    `---\ntitle: Shipped Pitfall Fix\ntype: brief\nproject: demo\nslug: shipped-pitfall-fix\nchange_id: ${shippedId}\nlane: shipped\nstatus: shipped\nshipped_date: 2026-12-05\nshipped_commit: abc1234\nreceipt_sha256: none\nsummary: Shipped fix\nupdated: 2026-12-05\n---\n\n# Shipped\n`,
  );
  // Clean pitfalls passes with 0 pitfalls-* findings and doctor [OK]
  writeFileSync(
    path.join(root, "runbooks", "pitfalls.md"),
    "---\ntitle: Operational Pitfalls\ntype: runbook\nupdated: 2026-12-05\n---\n\n# Operational Pitfalls\n\n1. `[external]` Vendor quirk.\n",
  );
  assert.deepEqual(checkVault(root).filter((f) => f.rule.startsWith("pitfalls-")), []);
  const okDoc = doctor(root);
  assert.equal(okDoc.checks.find((c) => c.name === "pitfalls")?.status, "ok");

  // Overflow (>15), untagged rule, and shipped fix link emit warn-tier findings and doctor [WARN]
  const overflowLines = Array.from({ length: 14 }, (_, idx) => `${idx + 1}. \`[external]\` Rule ${idx + 1}.`);
  overflowLines.push(`15. \`[fix: [[${shippedId}]]]\` Prunable shipped workaround.`);
  overflowLines.push("16. Untagged prose rule.");
  writeFileSync(
    path.join(root, "runbooks", "pitfalls.md"),
    `---\ntitle: Operational Pitfalls\ntype: runbook\nupdated: 2026-12-05\n---\n\n# Operational Pitfalls\n\n${overflowLines.join("\n")}\n`,
  );
  const pitfallRules = checkVault(root).filter((f) => f.rule.startsWith("pitfalls-")).map((f) => f.rule);
  assert.ok(pitfallRules.includes("pitfalls-budget"));
  assert.ok(pitfallRules.includes("pitfalls-untracked"));
  assert.ok(pitfallRules.includes("pitfalls-shipped-fix"));
  const warnDoc = doctor(root);
  assert.equal(warnDoc.checks.find((c) => c.name === "pitfalls")?.status, "warn");
  rmSync(root, { recursive: true, force: true });
});

test("brief-move and brief-ship restage moved destinations with zero unstaged RM diff", () => {
  const root = vault();
  const created = spawnSync(
    process.execPath,
    [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "restage-check", "--title", "Restage Check", "--lane", "now"],
    { encoding: "utf8" },
  );
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  const nowRel = `projects/demo/briefs/now/${changeId}.md`;
  const nextRel = `projects/demo/briefs/next/${changeId}.md`;
  const shippedRel = `projects/demo/briefs/shipped/2026-12/${changeId}.md`;

  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "commit initial brief"], root);

  // Tracked same-lane brief-move is a no-op and stages nothing.
  const sameLane = spawnSync(
    process.execPath,
    [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "now"],
    { encoding: "utf8" },
  );
  assert.equal(sameLane.status, 0, sameLane.stderr);
  assert.equal(run("git", ["diff", "--cached", "--name-only"], root).trim(), "");

  const moved = spawnSync(
    process.execPath,
    [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "next"],
    { encoding: "utf8" },
  );
  assert.equal(moved.status, 0, moved.stderr);
  assert.equal(run("git", ["diff", "--name-only"], root).trim(), "");
  assert.equal(run("git", ["status", "--porcelain"], root).trimEnd(), `R  ${nowRel} -> ${nextRel}`);
  run("git", ["commit", "-m", "move brief to next"], root);
  assert.match(run("git", ["show", `HEAD:${nextRel}`], root), /^lane: next$/m);

  const shipped = spawnSync(
    process.execPath,
    [wiki, "brief-ship", "--root", root, "--project", "demo", "--change-id", changeId, "--summary", "Shipped cleanly", "--commit", "abc1234", "--receipt", "none", "--date", "2026-12-06"],
    { encoding: "utf8" },
  );
  assert.equal(shipped.status, 0, shipped.stderr);
  assert.equal(run("git", ["diff", "--name-only"], root).trim(), "");
  assert.equal(run("git", ["status", "--porcelain"], root).trimEnd(), `R  ${nextRel} -> ${shippedRel}`);
  run("git", ["commit", "-m", "ship brief"], root);
  const shippedHead = run("git", ["show", `HEAD:${shippedRel}`], root);
  assert.match(shippedHead, /^lane: shipped$/m);
  assert.match(shippedHead, /^status: shipped$/m);
  assert.match(shippedHead, /^summary: Shipped cleanly$/m);

  // Previously untracked briefs stay untracked across brief-move.
  const untrackedCreated = spawnSync(
    process.execPath,
    [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "untracked-brief", "--title", "Untracked Brief", "--lane", "now"],
    { encoding: "utf8" },
  );
  assert.equal(untrackedCreated.status, 0, untrackedCreated.stderr);
  const untrackedId = untrackedCreated.stdout.trim();
  const untrackedNextRel = `projects/demo/briefs/next/${untrackedId}.md`;
  const untrackedMove = spawnSync(
    process.execPath,
    [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", untrackedId, "--lane", "next"],
    { encoding: "utf8" },
  );
  assert.equal(untrackedMove.status, 0, untrackedMove.stderr);
  assert.equal(run("git", ["ls-files", "--", untrackedNextRel], root).trim(), "");
  assert.equal(run("git", ["status", "--porcelain", "--", untrackedNextRel], root).trim(), `?? ${untrackedNextRel}`);
  rmSync(root, { recursive: true, force: true });
});

test("reconcile treats scratch wip/* as informational and fails for each orphan branch form", async (t) => {
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "repo-wip-"));
  const wipWt = mkdtempSync(path.join(canonicalTmp(), "wt-wip-"));
  const changeWt = mkdtempSync(path.join(canonicalTmp(), "wt-chg-"));
  const orphanWt = mkdtempSync(path.join(canonicalTmp(), "wt-orphan-"));
  t.after(() => {
    for (const dir of [wipWt, changeWt, orphanWt, root, repo]) rmSync(dir, { recursive: true, force: true });
  });

  run("git", ["init"], repo);
  writeGitIdentity(repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/widget.git"], repo);
  writeReciprocal(repo, root, "demo", "example/widget");
  writeFileSync(path.join(repo, "README.md"), "hello\n");
  run("git", ["add", "README.md", ".gitignore"], repo);
  run("git", ["commit", "-m", "init"], repo);

  run("git", ["worktree", "add", "--no-checkout", "-b", "wip/ci-runner-pilot", wipWt], repo);
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/widget", repository_root: repo },
  ]));
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/widget\n---\n\n# Demo\n");

  // With briefs/now/ empty, a wip/* worktree passes reconcile cleanly as informational.
  const emptyNowWip = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(emptyNowWip.status, 0, emptyNowWip.stderr || emptyNowWip.stdout);
  assert.match(emptyNowWip.stdout, /non-brief worktree \(wip\): wip\/ci-runner-pilot/);
  assert.match(emptyNowWip.stdout, /reconcile ok/);

  // A populated change/* worktree reports its change ID and clean HEAD on drift.
  const idA = "wip-sibling-0123456789abcdefghjkmnpqrs";
  run("git", ["worktree", "add", "-b", `change/${idA}`, changeWt], repo);
  const shaA = run("git", ["rev-parse", "HEAD"], changeWt).trim();
  const briefPath = path.join(root, "projects", "demo", "briefs", "now", `${idA}.md`);
  const brief = `---\ntitle: Sibling\ntype: brief\nproject: demo\nslug: wip-sibling\nchange_id: ${idA}\ngithub_issue: 11\nprs: null\nworktree_head: ${shaA}\nlane: now\nstatus: active\nupdated: 2026-12-06\n---\n\n# Sibling\n`;
  const mismatchedHead = "0".repeat(shaA.length);
  writeFileSync(briefPath, brief.replace(`worktree_head: ${shaA}`, `worktree_head: ${mismatchedHead}`));
  const mismatchedWithWip = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(mismatchedWithWip.status, 1, mismatchedWithWip.stderr || mismatchedWithWip.stdout);
  assert.ok(mismatchedWithWip.stdout.includes(
    `${idA} actual clean ${shaA} does not match briefs/now/ worktree_head ${mismatchedHead}`
  ), mismatchedWithWip.stdout);

  writeFileSync(briefPath, brief);
  const activeWithWip = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(activeWithWip.status, 0, activeWithWip.stderr || activeWithWip.stdout);
  assert.match(activeWithWip.stdout, /non-brief worktree \(wip\): wip\/ci-runner-pilot/);
  assert.match(activeWithWip.stdout, /reconcile ok \(demo main [0-9a-f]{8}; active 1\)/);

  run("git", ["worktree", "remove", "--force", wipWt], repo);
  await t.test("reports drift for a single change worktree with briefs/now/ empty", (t) => {
    rmSync(briefPath);
    t.after(() => writeFileSync(briefPath, brief));
    const emptyNow = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
    assert.equal(emptyNow.status, 1, emptyNow.stderr || emptyNow.stdout);
    assert.ok(emptyNow.stdout.split(/\r?\n/).includes(
      `demo worktree drift: Active Worktree present (clean ${shaA}) but briefs/now/ is empty`,
    ), emptyNow.stdout);
  });

  // Keep the matched brief and rename the single orphan through each branch form.
  const baseline = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
  assert.equal(baseline.status, 0, baseline.stderr || baseline.stdout);
  const [reciprocalNotice, ...baselineSummary] = baseline.stdout.trimEnd().split(/\r?\n/);
  assert.equal(reciprocalNotice, "demo reciprocal private pointer verification pending");
  assert.equal(baselineSummary.length, 1, baseline.stdout);
  assert.match(baselineSummary[0], /^reconcile ok \(demo main [0-9a-f]{8}; active 1\)$/);

  const idWip = "wip-tracked-0123456789abcdefghjkmnpqrt";
  const idOther = "extra-change-0123456789abcdefghjkmnpqrv";
  const firstOrphan = "archive/stale-closure";
  run("git", ["worktree", "add", "--no-checkout", "-b", firstOrphan, orphanWt], repo);
  for (const branch of [firstOrphan, "feature/stray", `wip/${idWip}`, `change/${idOther}`]) {
    if (branch !== firstOrphan) run("git", ["branch", "-m", branch], orphanWt);
    const orphan = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], { encoding: "utf8" });
    assert.equal(orphan.status, 1, `${branch}: ${orphan.stderr || orphan.stdout}`);
    const [notice, ...diagnostics] = orphan.stdout.trimEnd().split(/\r?\n/);
    assert.equal(notice, reciprocalNotice);
    assert.equal(diagnostics.length, 1, orphan.stdout);
    assert.ok(diagnostics[0].startsWith(`demo worktree drift (orphan_worktree): linked worktree ${branch} (`), orphan.stdout);
  }
});

function wavePlanFixture(t) {
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "wave-product-"));
  t.after(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(repo, { recursive: true, force: true });
  });
  run("git", ["init"], repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/widget.git"], repo);
  writeReciprocal(repo, root, "demo", "example/widget");
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/widget", repository_root: repo },
  ]));
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/widget\n---\n\n# Demo\n");
  mkdirSync(path.join(root, "projects", "wiki", "briefs", "next"), { recursive: true });
  writeFileSync(path.join(root, "projects", "wiki", "PROJECT.md"), "---\ntitle: Wiki\ntype: project\n---\n\n# Wiki\n");

  function next(project, slug, priority, scope, specs = "") {
    const id = `${slug}-0123456789abcdefghjkmnpqrs`;
    writeFileSync(path.join(root, "projects", project, "briefs", "next", `${id}.md`), [
      "---", `title: ${slug}`, "type: brief", `project: ${project}`, `slug: ${slug}`,
      `change_id: ${id}`, "lane: next", "status: brief", `priority: ${priority}`,
      "depends_on: none", `scope_paths: ${scope}`, `scope_specs: ${specs}`, "updated: 2026-12-06", "---", "",
    ].join("\n"));
    return id;
  }
  function plan(...args) {
    return JSON.parse(run(process.execPath, [wiki, "wave-plan", "--root", root, "--json", ...args], root));
  }
  return { root, repo, next, plan };
}

test("wave-plan ranks disjoint briefs across projects and emits a cross-project rotation handover", (t) => {
  const { root, repo, next, plan } = wavePlanFixture(t);
  writeFileSync(path.join(root, "shared.mjs"), "");
  writeFileSync(path.join(repo, "shared.mjs"), "");
  writeFileSync(path.join(repo, "second.mjs"), "");
  const first = next("demo", "product-first", 100, "shared.mjs", "None");
  const collision = next("demo", "product-collision", 90, "shared.mjs");
  const second = next("demo", "product-second", 80, "second.mjs", "none");
  const wikiBrief = next("wiki", "wiki-ready", 70, "shared.mjs", "NONE");

  const explicit = plan("--project", "all", "--max-drivers", "3", "--readiness-lint");
  assert.deepEqual(explicit, plan("--max-drivers", "3", "--readiness-lint"));
  assert.deepEqual(explicit.readiness, []);
  assert.equal(explicit.recommendation.mode, "parallel");
  assert.deepEqual(explicit.recommendation.briefs.map(({ changeId }) => changeId), [first, second, wikiBrief]);
  assert.deepEqual(plan("--max-drivers", "2").recommendation.briefs.map(({ changeId }) => changeId), [first, second]);
  assert.deepEqual(explicit.excluded.map(({ brief }) => brief.changeId), [collision]);
  assert.equal(explicit.parallelReadiness.find(({ pair }) => pair.includes(first) && pair.includes(collision)).parallel, false);
  assert.deepEqual(explicit.parallelReadiness.find(({ pair }) => pair.includes(first) && pair.includes(wikiBrief)), {
    pair: [first, wikiBrief], projects: ["demo", "wiki"], parallel: true, sharedCompanions: [],
  });

  const rotation = plan("--project", "all", "--emit-rotation");
  assert.deepEqual(rotation, plan("--emit-rotation"));
  assert.equal(rotation.handover.project, null);
  assert.match(rotation.rotation_prompt, /Supervisor for all-projects/);
  assert.match(rotation.rotation_prompt, /overlap-check within each selected project/);
  assert.deepEqual(rotation.handover.recommendation.briefs, [
    { project: "demo", changeId: first }, { project: "demo", changeId: second }, { project: "wiki", changeId: wikiBrief },
  ]);
  for (const { project, changeId } of rotation.handover.recommendation.briefs) {
    assert.ok(rotation.rotation_prompt.includes(`${project}/${changeId}`));
  }

  const single = plan("--project", "demo", "--emit-rotation");
  assert.equal(single.handover.project, "demo");
  assert.match(single.rotation_prompt, /Supervisor for demo/);
  assert.deepEqual(single.handover.recommendation.briefs.map(({ changeId }) => changeId), [first, second]);
});

test("wave-plan serializes projects that share a repository or a linked worktree", (t) => {
  const { root, repo, next, plan } = wavePlanFixture(t);
  run("git", ["-c", "user.name=Test", "-c", "user.email=t@example.com", "commit", "--allow-empty", "-m", "init"], repo);
  const linked = path.join(repo, "linked");
  run("git", ["worktree", "add", "-b", "second-checkout", linked], repo);
  const bindings = [["demo", repo], ["alias", repo], ["linked", linked]];
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings(
    bindings.map(([project_key, repository_root]) => ({ project_key, repository_root, repository: "example/widget" })),
  ));
  for (const project of ["alias", "linked"]) {
    const projectDir = path.join(root, "projects", project);
    mkdirSync(path.join(projectDir, "briefs", "next"), { recursive: true });
    writeFileSync(path.join(projectDir, "PROJECT.md"), "---\ntitle: Alias\ntype: project\nrepo: example/widget\n---\n");
  }
  const first = next("demo", "first-scope", 100, "shared.mjs");
  next("alias", "alias-scope", 90, "shared.mjs");
  next("linked", "linked-scope", 80, "shared.mjs");

  const result = plan("--project", "all", "--readiness-lint");
  assert.equal(result.recommendation.mode, "sequential");
  assert.deepEqual(result.recommendation.briefs.map(({ changeId }) => changeId), [first]);
  assert.equal(result.parallelReadiness.length, 3);
  assert.ok(result.parallelReadiness.every(({ parallel }) => !parallel));
  assert.deepEqual(result.excluded.map(({ blockers }) => blockers.map(({ type }) => type)), [
    ["repositories_not_distinct"], ["repositories_not_distinct"],
  ]);
});

test("wave readiness checks concrete paths in each brief's target checkout", (t) => {
  const { root, repo, next, plan } = wavePlanFixture(t);
  mkdirSync(path.join(root, "wiki-scripts"));
  mkdirSync(path.join(repo, "product-scripts"));
  writeFileSync(path.join(root, "wiki-scripts", "present.mjs"), "");
  writeFileSync(path.join(repo, "product-scripts", "present.mjs"), "");
  const missingTracked = "product-scripts/tracked.mjs";
  const trackedDirectory = "product-scripts/deleted";
  mkdirSync(path.join(repo, trackedDirectory));
  writeFileSync(path.join(repo, trackedDirectory, "tracked.mjs"), "");
  writeFileSync(path.join(repo, missingTracked), "");
  run("git", ["add", "--", missingTracked, trackedDirectory], repo);
  rmSync(path.join(repo, missingTracked));
  rmSync(path.join(repo, trackedDirectory), { recursive: true });
  const wikiBrief = next("wiki", "wiki-paths", 90,
    "wiki-scripts/, wiki-scripts/present.mjs, wiki-scripts/new.mjs, product-scripts/misplaced.mjs, planned/subdir/, unused/**/*.mjs", "none");
  const productBrief = next("demo", "product-paths", 90,
    "product-scripts/present.mjs, product-scripts/new.mjs, product-scripts/tracked.mjs, product-scripts/deleted/, product-scripts/new-dir/, wiki-scripts/misplaced.mjs, unused/foo?.mjs, unused/[ab].mjs", "None");
  next("wiki", "wiki-globs", 80, "unused/**/*.mjs, unused/foo?.mjs, unused/[ab].mjs", "NONE");
  next("wiki", "wiki-read-only", 70, "NoNe", "NONE");
  next("wiki", "wiki-empty-specs", 70, "none", '""');
  const realSpec = next("wiki", "wiki-missing-spec", 60, "none", "missing-capability");
  const invalidPath = next("wiki", "wiki-invalid-path", 50, "../outside.mjs, absent/another.mjs");
  const productStatus = run("git", ["status", "--porcelain"], repo);

  const { readiness } = plan("--readiness-lint");
  assert.deepEqual(readiness.map(({ project, message }) => [project, message]), [
    ["demo", `${productBrief} has missing scope product-scripts/deleted (tracked in Git but missing from the checkout)`],
    ["demo", `${productBrief} has missing scope product-scripts/new-dir (verify the directory name or confirm planned creation)`],
    ["demo", `${productBrief} has missing scope product-scripts/new.mjs (possible typo or planned new file)`],
    ["demo", `${productBrief} has missing scope product-scripts/tracked.mjs (tracked in Git but missing from the checkout)`],
    ["demo", `${productBrief} has missing scope wiki-scripts/misplaced.mjs (possible typo or planned new file). Parent directory wiki-scripts is missing or is not a directory`],
    ["wiki", `${invalidPath} has unusable scope "../outside.mjs" (Unsafe scope path)`],
    ["wiki", `${invalidPath} has missing scope absent/another.mjs (possible typo or planned new file). Parent directory absent is missing or is not a directory`],
    ["wiki", `${realSpec} has missing scope openspec/specs/missing-capability (verify the directory name or confirm planned creation). Parent directory openspec/specs is missing or is not a directory`],
    ["wiki", `${wikiBrief} has missing scope planned/subdir (verify the directory name or confirm planned creation). Parent directory planned is missing or is not a directory`],
    ["wiki", `${wikiBrief} has missing scope product-scripts/misplaced.mjs (possible typo or planned new file). Parent directory product-scripts is missing or is not a directory`],
    ["wiki", `${wikiBrief} has missing scope wiki-scripts/new.mjs (possible typo or planned new file)`],
  ]);
  assert.equal(run("git", ["status", "--porcelain"], repo), productStatus);
  for (const [checkout, dir] of [[root, "wiki-scripts"], [repo, "product-scripts"]]) {
    assert.equal(existsSync(path.join(checkout, dir, "new.mjs")), false);
  }

  rmSync(path.join(root, "_meta", "local.md"));
  const unbound = plan("--readiness-lint");
  assert.deepEqual(unbound.readiness.filter(({ project }) => project === "wiki"), readiness.filter(({ project }) => project === "wiki"));
  assert.ok(unbound.readiness.some(({ project, message }) => project === "demo" && /missing private binding/i.test(message)));
});

test("readiness reports filesystem-only checks when Git inventory is unavailable", (t) => {
  const { root, next } = wavePlanFixture(t);
  rmSync(path.join(root, "_meta", "local.md"));
  const present = "present.mjs";
  const deleted = "deleted.mjs";
  writeFileSync(path.join(root, present), "");
  writeFileSync(path.join(root, deleted), "");
  run("git", ["add", "--", deleted], root);
  rmSync(path.join(root, deleted));
  const id = next("wiki", "inventory-paths", 90, `${present}, ${deleted}, missing-dir/`);
  assert.deepEqual(lintNextBriefs(root, "wiki"), [
    `${id} has missing scope ${deleted} (tracked in Git but missing from the checkout)`,
    `${id} has missing scope missing-dir (verify the directory name or confirm planned creation)`,
  ]);

  const fallback = (failure) => [
    `Git inventory is unavailable. Repository wiki: ${failure}. Readiness is checking the filesystem only and cannot identify tracked paths missing from the checkout.`,
    `${id} has missing scope ${deleted} (Git status unknown)`,
    `${id} has missing scope missing-dir (directory, Git status unknown)`,
  ];
  // An invalid index fails ls-files while the repository is still discoverable.
  writeFileSync(path.join(root, ".git", "index"), "invalid Git index");
  run("git", ["rev-parse", "--git-dir"], root);
  assert.deepEqual(lintNextBriefs(root, "wiki"), fallback("ls-files failed"));

  // An absent Git directory fails repository discovery itself.
  renameWithRetry(path.join(root, ".git"), path.join(root, "git-backup"));
  assert.deepEqual(lintNextBriefs(root, "wiki"), fallback("rev-parse failed"));

  const spawn = t.mock.method(childProcess, "spawnSync", () => ({
    error: Object.assign(new Error(`Cannot spawn Git in ${root}`), { code: "ENOENT" }),
  }));
  syncBuiltinESMExports();
  try {
    assert.deepEqual(lintNextBriefs(root, "wiki"), fallback("rev-parse spawn error (ENOENT)"));
  } finally {
    spawn.mock.restore();
    syncBuiltinESMExports();
  }
});

test("wave-plan --emit-rotation renders deterministic successor handover prompt and guards rotation flags", () => {
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "repo-rot-"));
  run("git", ["init"], repo);
  writeGitIdentity(repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/widget.git"], repo);
  writeReciprocal(repo, root, "demo", "example/widget");
  writeFileSync(path.join(repo, "README.md"), "hello\n");
  run("git", ["add", "README.md", ".gitignore"], repo);
  run("git", ["commit", "-m", "init"], repo);
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/widget", repository_root: repo },
  ]));
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/widget\n---\n\n# Demo\n");

  const changeId = "rotation-ready-0123456789abcdefghjkmnpqrs";
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "next", `${changeId}.md`),
    [
      "---",
      "title: Rotation Ready",
      "type: brief",
      "project: demo",
      "slug: rotation-ready",
      `change_id: ${changeId}`,
      "github_issue: null",
      "lane: next",
      "status: brief",
      "depends_on: none",
      "scope_paths: scripts/wiki.mjs",
      "updated: 2026-12-06",
      "---",
      "",
      "# Rotation Ready",
      "",
    ].join("\n"),
  );
  const futureMs = Date.now() + 2 * 3600_000;
  const plusOne = new Date(futureMs + 3600_000).toISOString().replace("Z", "+01:00");
  const expectedUtc = new Date(futureMs).toISOString();
  const pastIso = new Date(Date.now() - 60_000).toISOString();

  const emitted = spawnSync(
    process.execPath,
    [
      wiki,
      "wave-plan",
      "--root",
      root,
      "--project",
      "demo",
      "--emit-rotation",
      "--handover-file",
      "waves/wave9/handover.md",
      "--rotation-file",
      "waves/wave9/rotation-prompt.md",
      "--deadline",
      plusOne,
      "--waves-remaining",
      "2",
      "--max-wall-hours",
      "12",
      "--auto-promote",
      "true",
      "--hold",
      "Hold A",
      "--hold",
      "Hold B",
      "--pause-file",
      "state/wave-train.pause",
    ],
    { encoding: "utf8" },
  );
  assert.equal(emitted.status, 0, emitted.stderr);
  assert.match(emitted.stdout, /Act as Zero-Touch Wave-Train Supervisor for demo/);
  assert.match(emitted.stdout, /waves\/wave9\/rotation-prompt\.md/);
  assert.match(emitted.stdout, /waves\/wave9\/handover\.md/);
  assert.ok(emitted.stdout.includes(`deadline ${expectedUtc}; waves_remaining 2; max_wall_hours 12; auto_promote true; holds: Hold A | Hold B.`));
  assert.match(emitted.stdout, /state\/wave-train\.pause/);
  assert.match(emitted.stdout, new RegExp(changeId));

  const pointerOut = spawnSync(
    process.execPath,
    [
      wiki,
      "wave-plan",
      "--root",
      root,
      "--project",
      "demo",
      "--emit-rotation",
      "--pointer",
      "--handover-file",
      "waves/wave9/handover.md",
      "--rotation-file",
      "waves/wave9/rotation-prompt.md",
      "--deadline",
      plusOne,
      "--waves-remaining",
      "2",
      "--max-wall-hours",
      "12",
      "--auto-promote",
      "true",
      "--pause-file",
      "state/wave-train.pause",
    ],
    { encoding: "utf8" },
  );
  assert.equal(pointerOut.status, 0, pointerOut.stderr);
  const pointerLine = pointerOut.stdout.trimEnd();
  assert.ok(pointerLine.length <= 500, `expected <= 500 chars, got ${pointerLine.length}`);
  assert.ok(!pointerLine.includes("\n"), "pointer output must be single-line");
  assert.match(pointerLine, /waves\/wave9\/rotation-prompt\.md/);
  assert.match(pointerLine, /waves\/wave9\/handover\.md/);

  const asJson = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", "--json"],
    { encoding: "utf8" },
  );
  assert.equal(asJson.status, 0, asJson.stderr);
  const parsed = JSON.parse(asJson.stdout);
  assert.equal(parsed.handover.project, "demo");
  assert.match(parsed.rotation_prompt, /Zero-Touch Wave-Train Supervisor/);
  assert.match(parsed.rotation_prompt, /auto_promote <auto-promote>/);

  const badFlag = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--deadline", expectedUtc],
    { encoding: "utf8" },
  );
  assert.equal(badFlag.status, 1);
  assert.match(badFlag.stderr, /require --emit-rotation/);

  const badPointerFlag = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--pointer"],
    { encoding: "utf8" },
  );
  assert.equal(badPointerFlag.status, 1);
  assert.match(badPointerFlag.stderr, /require --emit-rotation/);

  const missingPointerFiles = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", "--pointer", "--rotation-file", "waves/r.md"],
    { encoding: "utf8" },
  );
  assert.equal(missingPointerFiles.status, 1);
  assert.match(missingPointerFiles.stderr, /paired with --rotation-file, --handover-file, and --pause-file/);

  const longPointer = spawnSync(
    process.execPath,
    [
      wiki,
      "wave-plan",
      "--root",
      root,
      "--project",
      "demo",
      "--emit-rotation",
      "--pointer",
      "--rotation-file",
      `${"a".repeat(260)}/rotation.md`,
      "--handover-file",
      `${"b".repeat(260)}/handover.md`,
      "--pause-file",
      "state/wave-train.pause",
    ],
    { encoding: "utf8" },
  );
  assert.equal(longPointer.status, 1);
  assert.match(longPointer.stderr, /<= 500 characters/);

  for (const badWave of ["0", "-1"]) {
    const badWaves = spawnSync(
      process.execPath,
      [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", `--waves-remaining=${badWave}`],
      { encoding: "utf8" },
    );
    assert.equal(badWaves.status, 1);
    assert.match(badWaves.stderr, /positive integer/);
  }

  for (const badHours of ["0", "-1", "abc"]) {
    const resHours = spawnSync(
      process.execPath,
      [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", `--max-wall-hours=${badHours}`],
      { encoding: "utf8" },
    );
    assert.equal(resHours.status, 1);
    assert.match(resHours.stderr, /positive number/);
  }

  const badAutoPromote = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", "--auto-promote", "yes"],
    { encoding: "utf8" },
  );
  assert.equal(badAutoPromote.status, 1);
  assert.match(badAutoPromote.stderr, /"true" or "false"/);

  const badDate = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", "--deadline", "2027-02-30T09:00Z"],
    { encoding: "utf8" },
  );
  assert.equal(badDate.status, 1);
  assert.match(badDate.stderr, /valid ISO-8601 timestamp/);

  const expiredDeadline = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", "--deadline", pastIso],
    { encoding: "utf8" },
  );
  assert.equal(expiredDeadline.status, 1);
  assert.match(expiredDeadline.stderr, /already expired/);

  const longHold = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", "--hold", "x".repeat(241)],
    { encoding: "utf8" },
  );
  assert.equal(longHold.status, 1);
  assert.match(longHold.stderr, /<= 240 characters/);

  for (const [flag, badVal] of [
    ["--hold", "ok\n# injected"],
    ["--handover-file", "waves/bad\npath.md"],
  ]) {
    const badControl = spawnSync(
      process.execPath,
      [wiki, "wave-plan", "--root", root, "--project", "demo", "--emit-rotation", flag, badVal],
      { encoding: "utf8" },
    );
    assert.equal(badControl.status, 1);
    assert.match(badControl.stderr, /control characters or newlines/);
  }

  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});

test("wiki.mjs wave-close supports dry-run, real closeout with 7-question retrospective, and backwards compatibility", () => {
  const root = vault();
  const evidenceRoot = mkdtempSync(path.join(canonicalTmp(), "wiki-wave-close-"));
  const created = spawnSync(
    process.execPath,
    [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "close-me", "--title", "Close Me", "--lane", "now"],
    { encoding: "utf8" },
  );
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "commit initial brief"], root);

  const retroFile = path.join(evidenceRoot, "retro.json");
  writeFileSync(
    retroFile,
    JSON.stringify({
      speed_critical_path: "Windows CI took 25m; sharded to 3 parallel jobs.",
      preventable_roundtrips: "Added check:candidate pre-review self-gate.",
      token_efficiency: "Injected deterministic pre-digest into R1 reviews.",
      unexpected_footguns: "Codex worktree trust prompt required one-time enter.",
      headroom_pressure: "openspec-delivery reached 50/50 files.",
      unnecessary_interruptions: "Zero rubber-stamp Decision Cards emitted.",
      plan_overhaul_actions: "Prioritized headroom relief in next wave.",
    }),
    "utf8",
  );

  // Dry run mutates nothing
  const dry = spawnSync(
    process.execPath,
    [
      wiki, "wave-close", "--root", root, "--project", "demo", "--wave-id", "wave-2026-12-07-w99",
      "--evidence-root", evidenceRoot, "--ship", changeId, "--commit", "abc1234", "--prs", "277",
      "--date", "2026-12-07", "--retro-file", retroFile, "--dry-run",
    ],
    { encoding: "utf8" },
  );
  assert.equal(dry.status, 0, dry.stderr || dry.stdout);
  const dryJson = JSON.parse(dry.stdout);
  assert.equal(dryJson.dry_run, true);
  assert.equal(dryJson.missing_retrospective_questions.length, 0);
  assert.equal(existsSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`)), true);
  assert.equal(existsSync(path.join(root, "logs", "wave-recaps", "demo", "wave-2026-12-07-w99.json")), false);

  // Real run writes off-git evidence, ships brief, writes recap with retrospective, runs wiki-check, and never commits
  const headBefore = run("git", ["rev-parse", "HEAD"], root).trim();
  const real = spawnSync(
    process.execPath,
    [
      wiki, "wave-close", "--root", root, "--project", "demo", "--wave-id", "wave-2026-12-07-w99",
      "--evidence-root", evidenceRoot, "--ship", changeId, "--commit", "abc1234", "--prs", "277",
      "--date", "2026-12-07", "--retro-file", retroFile,
    ],
    { encoding: "utf8" },
  );
  assert.equal(real.status, 0, real.stderr || real.stdout);
  const realJson = JSON.parse(real.stdout);
  assert.equal(realJson.ok, true);
  assert.equal(realJson.dry_run, false);
  assert.equal(realJson.missing_retrospective_questions.length, 0);
  assert.equal(realJson.recap.retrospective.speed_critical_path, "Windows CI took 25m; sharded to 3 parallel jobs.");
  assert.equal(existsSync(path.join(root, "projects", "demo", "briefs", "shipped", "2026-12", `${changeId}.md`)), true);
  assert.equal(existsSync(path.join(root, "logs", "wave-recaps", "demo", "wave-2026-12-07-w99.json")), true);
  assert.equal(run("git", ["rev-parse", "HEAD"], root).trim(), headBefore);
  assert.match(realJson.git_commit_command, /^git commit --only -m /);

  // Existing production wave recaps (w10..w13) remain valid JSON without retrospective
  const realWikiRecap = path.resolve(path.dirname(wiki), "..", "logs", "wave-recaps", "ai-coding-agent-skills", "wave-2026-12-07-w13.json");
  if (existsSync(realWikiRecap)) {
    const parsed = JSON.parse(readFileSync(realWikiRecap, "utf8"));
    assert.equal(parsed.schema_version, 1);
    assert.equal(parsed.wave_id, "wave-2026-12-07-w13");
  }

  rmSync(root, { recursive: true, force: true });
  rmSync(evidenceRoot, { recursive: true, force: true });
});

test("wave-close previews and ships a cross-project batch with all-project readiness and pitfalls pruning", (t) => {
  const root = vault();
  const evidenceRoot = mkdtempSync(path.join(canonicalTmp(), "wiki-cross-close-"));
  t.after(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(evidenceRoot, { recursive: true, force: true });
  });
  const projectDir = path.join(root, "projects");
  mkdirSync(path.join(projectDir, "sibling", "briefs", "now"), { recursive: true });
  for (const file of ["PROJECT.md", "TRAIN.md"]) {
    writeFileSync(path.join(projectDir, "sibling", file),
      readFileSync(path.join(projectDir, "demo", file), "utf8").replaceAll("demo", "sibling"));
  }
  const brief = (project, slug, lane = "now") => run(process.execPath,
    [wiki, "brief-new", "--root", root, "--project", project, "--slug", slug, "--title", slug, "--lane", lane], root).trim();
  const primary = brief("demo", "primary");
  const sibling = brief("sibling", "sibling-fix");
  const second = brief("sibling", "second");
  const third = brief("sibling", "third");
  const open = brief("sibling", "open-fix", "now");
  const next = brief("sibling", "next-up", "next");
  mkdirSync(path.join(root, "runbooks"), { recursive: true });
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\n[[pitfalls]]\n");
  const pitfalls = path.join(root, "runbooks", "pitfalls.md");
  const rules = [
    "# Operational Pitfalls", "", "## Active Rules", "", "1. `[external]` Vendor quirk.",
    `2. \`[fix: [[${sibling}|Sibling fix]]]\` Temporary workaround.`,
    "   Continuation of the shipped rule.", `3. \`[fix: [[${open}]]]\` Open workaround.`, "",
    "## Notes", "", "9. `[external]` A numbered note outside the rules.", "",
  ].join("\r\n");
  writeFileSync(pitfalls, rules);
  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "Add cross-project fixture"], root);
  const args = [wiki, "wave-close", "--root", root, "--project", "demo", "--wave-id", "wave-cross",
    "--evidence-root", evidenceRoot, "--date", "2026-12-07", "--ship", `demo/${primary}`, "--commit", "abc1234",
    "--also-ship", `sibling:${sibling}@def5678,sibling/${second}@fed4321`,
    "--also-ship", `sibling:${third}@cab9876`, "--plan-all", "--prune-pitfalls"];
  const expected = [[primary, "demo", "abc1234"], [sibling, "sibling", "def5678"],
    [second, "sibling", "fed4321"], [third, "sibling", "cab9876"]];
  const malformedDir = path.join(projectDir, "broken", "briefs", "shipped", "2026-12");
  mkdirSync(malformedDir, { recursive: true });
  const malformedBrief = path.join(malformedDir, "malformed-fix-0123456789abcdefghjkmnpqrs.md");
  writeFileSync(malformedBrief, "---\ntitle: Unclosed frontmatter\n");
  const previewRun = spawnSync(process.execPath, [...args, "--dry-run"], { cwd: root, encoding: "utf8" });
  assert.equal(previewRun.status, 0, previewRun.stderr);
  const shippedWarning = /unable to read shipped briefs for broken.*Unclosed frontmatter/g;
  assert.equal([...previewRun.stderr.matchAll(shippedWarning)].length, 1, previewRun.stderr);
  rmSync(path.join(projectDir, "broken"), { recursive: true });
  const preview = JSON.parse(previewRun.stdout);
  assert.deepEqual(preview.shipped.map(({ changeId, project, commit }) => [changeId, project, commit]), expected);
  assert.deepEqual(preview.pruned_rules.map((rule) => rule.change_ids), [[sibling]]);
  assert.equal(readFileSync(pitfalls, "utf8"), rules);
  assert.equal(run("git", ["status", "--porcelain"], root), "");
  const invalid = spawnSync(process.execPath,
    [...args, "--also-ship", `sibling:missing-0123456789abcdefghjkmnpqrs@abc1234`], { cwd: root, encoding: "utf8" });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Missing active brief/);
  assert.equal(run("git", ["status", "--porcelain"], root), "");
  assert.equal(existsSync(path.join(evidenceRoot, "waves")), false);

  const gitLock = path.join(root, ".git", "index.lock");
  writeFileSync(gitLock, "");
  try {
    const failed = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /index\.lock/);
  } finally {
    rmSync(gitLock);
  }
  assert.equal(run("git", ["status", "--porcelain"], root), "");

  const result = JSON.parse(run(process.execPath, args, root));
  assert.equal(result.wave_plan.project, null);
  assert.ok([...result.wave_plan.excluded.map(({ brief }) => brief), ...result.wave_plan.recommendation.briefs]
    .some(({ changeId, project }) => changeId === next && project === "sibling"));
  assert.deepEqual(result.pruned_rules, preview.pruned_rules);
  assert.deepEqual(result.commit_paths, preview.commit_paths);
  assert.equal(readFileSync(pitfalls, "utf8"), rules.replace(/^2\..*\r\n +Continuation.*\r\n/m, "").replace(/^3\./m, "2."));
  for (const [id, project, commit] of expected) {
    const from = `projects/${project}/briefs/now/${id}.md`;
    const to = `projects/${project}/briefs/shipped/2026-12/${id}.md`;
    assert.ok(result.commit_paths.includes(from));
    assert.ok(result.commit_paths.includes(to));
    assert.equal(existsSync(path.join(root, from)), false);
    assert.ok(readFileSync(path.join(root, to), "utf8").includes(`shipped_commit: ${commit}`));
  }
  assert.ok(result.commit_paths.includes("runbooks/pitfalls.md"));

  const all = JSON.parse(run(process.execPath, [wiki, "wave-close", "--root", root, "--project", "all",
    "--wave-id", "wave-all", "--date", "2026-12-07", "--evidence-root", evidenceRoot,
    "--also-ship", `sibling/${open}@abc1234`, "--dry-run"], root));
  assert.equal(all.project, "sibling");
  assert.equal(all.recap_path, "logs/wave-recaps/sibling/wave-all.json");
});

test("wiki-check validates depends_on, duplicate title prefix, and priority; wave-plan reports parallelReadiness and headroomAlerts", () => {
  const root = vault();
  const shippedId = "shipped-dep-0123456789abcdefghjkmnpqrs";
  mkdirSync(path.join(root, "projects", "demo", "briefs", "shipped", "2026-12"), { recursive: true });
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "shipped", "2026-12", `${shippedId}.md`),
    `---\ntitle: Shipped Dep\ntype: brief\nproject: demo\nslug: shipped-dep\nchange_id: ${shippedId}\nlane: shipped\nstatus: shipped\nshipped_date: 2026-12-07\nshipped_commit: abc1234\nreceipt_sha256: none\nsummary: Done\nupdated: 2026-12-07\n---\n\n# Shipped Dep\n`,
  );

  const badId = "bad-meta-0123456789abcdefghjkmnpqrt";
  mkdirSync(path.join(root, "projects", "demo", "briefs", "next"), { recursive: true });
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "next", `${badId}.md`),
    `---\ntitle: Change Brief — Change Brief — Duplicate Prefix\ntype: brief\nproject: demo\nslug: bad-meta\nchange_id: ${badId}\nlane: next\nstatus: ready\npriority: high\ndepends_on: missing-brief-0123456789abcdefghjkmnpqrv, ${shippedId}\nupdated: 2026-12-07\n---\n\n# Bad\n`,
  );
  const findings = checkVault(root);
  const rules = findings.map((f) => `${f.severity}:${f.rule}`);
  assert.ok(rules.includes("fail:duplicate-title-prefix"), `missing duplicate-title-prefix in ${rules}`);
  assert.ok(rules.includes("fail:invalid-priority"), `missing invalid-priority in ${rules}`);
  assert.ok(rules.includes("fail:broken-depends-on"), `missing broken-depends-on in ${rules}`);
  assert.ok(rules.includes("warn:shipped-depends-on"), `missing shipped-depends-on in ${rules}`);

  const repo = mkdtempSync(path.join(canonicalTmp(), "wiki-headroom-repo-"));
  run("git", ["init", "-b", "main"], repo);
  writeGitIdentity(repo, "test@example.com");
  run("git", ["remote", "add", "origin", "https://github.com/example/demo.git"], repo);
  const skillDir = path.join(repo, "skills", "cat", "demo-skill");
  mkdirSync(path.join(skillDir, "scripts"), { recursive: true });
  for (let i = 0; i < 47; i += 1) writeFileSync(path.join(skillDir, `f${i}.txt`), "ok\n");
  writeFileSync(path.join(skillDir, "scripts", "big.mjs"), "x".repeat(50_000));
  mkdirSync(path.join(repo, "openspec", "specs", "demo-cap"), { recursive: true });
  writeFileSync(path.join(repo, "openspec", "specs", "demo-cap", "spec.md"), "y".repeat(39_000));
  writeFileSync(path.join(repo, "a.js"), "export const a = 1;\n");
  writeFileSync(path.join(repo, "b.js"), "export const b = 2;\n");
  run("git", ["add", "-A"], repo);
  run("git", ["commit", "-m", "init"], repo);

  writeFileSync(
    path.join(root, "projects", "demo", "PROJECT.md"),
    "---\ntitle: Demo\ntype: project\nrepo: example/demo\nupdated: 2026-12-07\n---\n\n# Demo\n",
  );
  mkdirSync(path.join(root, "_meta"), { recursive: true });
  writeFileSync(
    path.join(root, "_meta", "local.md"),
    localBindings([{ project_key: "demo", project_path: "projects/demo", repository: "example/demo", repository_root: repo }]),
  );
  rmSync(path.join(root, "projects", "demo", "briefs", "next", `${badId}.md`));
  const idA = "alpha-0123456789abcdefghjkmnpqrx";
  const idB = "beta-0123456789abcdefghjkmnpqry";
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "next", `${idA}.md`),
    `---\ntitle: Alpha\ntype: brief\nproject: demo\nslug: alpha\nchange_id: ${idA}\nlane: next\nstatus: ready\npriority: 90\ndepends_on: none\nscope_paths: a.js\nupdated: 2026-12-07\n---\n\n# Alpha\n`,
  );
  writeFileSync(
    path.join(root, "projects", "demo", "briefs", "next", `${idB}.md`),
    `---\ntitle: Beta\ntype: brief\nproject: demo\nslug: beta\nchange_id: ${idB}\nlane: next\nstatus: ready\npriority: 80\ndepends_on: none\nscope_paths: b.js\nupdated: 2026-12-07\n---\n\n# Beta\n`,
  );

  const planRes = spawnSync(
    process.execPath,
    [wiki, "wave-plan", "--root", root, "--project", "demo", "--readiness-lint", "--json"],
    { encoding: "utf8" },
  );
  assert.equal(planRes.status, 0, planRes.stderr || planRes.stdout);
  const planJson = JSON.parse(planRes.stdout);
  assert.equal(planJson.parallelReadiness.length, 1);
  assert.equal(planJson.parallelReadiness[0].parallel, true);
  const alertKinds = planJson.headroomAlerts.map((a) => a.kind);
  assert.ok(alertKinds.includes("skill_file_cap"));
  assert.ok(alertKinds.includes("script_bytes"));
  assert.ok(alertKinds.includes("spec_bytes"));
  assert.ok(planJson.headroomAlerts.every((a) => !path.isAbsolute(a.path)));

  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});
