import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { renameWithRetry, resumeLine, sha256Hex } from "./lib.mjs";
import { checkVault, MAX_MARKDOWN_BYTES } from "./wiki-check.mjs";
import { preparePitfallsPrune, RETROSPECTIVE_KEYS } from "./wiki-wave-recap.mjs";
import { doctor, extractPath, overlapCheck } from "./wiki.mjs";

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

function vault(name = "demo") {
  const root = mkdtempSync(path.join(canonicalTmp(), "wiki-"));
  run("git", ["init", "-b", "main"], root);
  writeGitIdentity(root);
  writeFileSync(path.join(root, ".gitignore"), "_meta/local.md\n.obsidian/\n");
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\nShort index.\n");
  writeFileSync(path.join(root, "index.md"), "# Index\n\n```dataview\nTABLE file.link FROM \"projects\"\n```\n");
  writeFileSync(path.join(root, "log.md"), "# Activity Log\n\n```dataview\nTABLE file.link FROM \"logs\"\n```\n");
  const project = path.join(root, "projects", name);
  for (const lane of ["now", "next", "later", "parked"]) {
    mkdirSync(path.join(project, "briefs", lane), { recursive: true });
  }
  writeFileSync(path.join(project, "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrole: self-improvement\n---\n\n# Demo\n");
  writeFileSync(path.join(project, "TRAIN.md"), [
    "---",
    "title: Train",
    "---",
    "",
    resumeLine(name),
    "",
    "## Now",
    "```dataview",
    `TABLE file.link FROM "projects/${name}/briefs/now"`,
    "```",
    "",
    "## Shipped",
    "```dataview",
    `TABLE file.link FROM "projects/${name}/briefs/shipped"`,
    "```",
    "",
  ].join("\n"));
  return root;
}

function commitFixture(root) {
  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "Record fixture"], root);
}

function rules(findings) {
  return findings.map((item) => item.rule);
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

  const created = spawnSync(process.execPath, [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "sample-brief", "--title", "Sample brief", "--lane", "parked"], { encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  assert.match(changeId, /^sample-brief-[0-9a-hjkmnp-tv-z]{26}$/);
  assert.ok(existsSync(path.join(root, "projects", "demo", "briefs", "parked", `${changeId}.md`)));
  assert.deepEqual(rules(checkVault(root, { today: "2026-11-28" })), []);

  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "add brief"], root);

  const moved = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "later"], { encoding: "utf8" });
  assert.equal(moved.status, 0, moved.stderr);
  assert.ok(!existsSync(path.join(root, "projects", "demo", "briefs", "parked", `${changeId}.md`)));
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
  run("git", ["init", "-b", "main"], repo);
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
  commitFixture(root);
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
  run("git", ["init", "-b", "main"], repoA);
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
  run("git", ["init", "-b", "main"], repo);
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

  run("git", ["init", "-b", "main"], repo);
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
  commitFixture(root);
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
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta/local.md"), localBindings([]));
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
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta/local.md"), localBindings([]));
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
  const root = vault();
  const repo = mkdtempSync(path.join(canonicalTmp(), "wave-product-"));
  t.after(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(repo, { recursive: true, force: true });
  });
  run("git", ["init", "-b", "main"], repo);
  run("git", ["remote", "add", "origin", "https://github.com/example/widget.git"], repo);
  writeReciprocal(repo, root, "demo", "example/widget");
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), localBindings([
    { project_key: "demo", repository: "example/widget", repository_root: repo },
  ]));
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/widget\n---\n\n# Demo\n");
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
  submit("--write-briefs");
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
  const final = submit("--write-recap", "--write-briefs");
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
    submit("--write-briefs");
    assert.equal(later().length, lane === "later" ? 1 : 0);
  }
  assert.equal(run("git", ["status", "--porcelain"], repo), "");
});

test("wave-recap audits pitfalls and records a retrospective and prunes a shipped fix", () => {
  const root = vault();
  const evidenceRoot = mkdtempSync(path.join(canonicalTmp(), "wave-evidence-"));
  const shippedId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  const malformedId = "malformed-fix-0123456789abcdefghjkmnpqrs";
  const shippedDir = path.join(root, "projects", "sibling", "briefs", "shipped", "2026-12");
  mkdirSync(shippedDir, { recursive: true });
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
      "1. [external] Vendor quirk.",
      `2. [fix: [[${shippedId}]]] Already shipped workaround.`,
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
  const parsed = JSON.parse(audit.stdout);
  assert.equal(parsed.pitfalls_audit.active_count, 6);
  assert.equal(parsed.pitfalls_audit.target_max, 15);
  assert.equal(parsed.pitfalls_audit.untracked_count, 1);
  assert.deepEqual(parsed.pitfalls_audit.shipped_fix_links, [shippedId]);
  assert.equal(parsed.pitfalls_audit.needs_pruning, true);
  assert.equal(parsed.candidates.length, 1);
  const pitfalls = path.join(root, "runbooks", "pitfalls.md");
  const before = readFileSync(pitfalls, "utf8");
  const answers = Object.fromEntries(RETROSPECTIVE_KEYS.map(key => [key, "Reviewed " + key]));
  assert.equal(Object.keys(answers).length, 7);
  const retrospective = path.join(evidenceRoot, "answers.json");
  writeFileSync(retrospective, JSON.stringify(answers));
  const result = JSON.parse(run(process.execPath, [...args, "--retrospective", retrospective,
    "--write-recap", "--write-briefs", "--prune-pitfalls"], root));
  assert.deepEqual(result.retrospective, answers);
  const recap = path.join(root, "logs/wave-recaps/demo/wave-1");
  assert.deepEqual(JSON.parse(readFileSync(recap + ".json")), result);
  const markdown = readFileSync(recap + ".md", "utf8");
  for (const answer of Object.values(answers)) assert.ok(markdown.includes(answer));
  assert.ok(existsSync(path.join(root, "projects/demo/briefs/later", result.candidates[0].change_id + ".md")));
  assert.notEqual(readFileSync(pitfalls, "utf8"), before);
  assert.equal(result.pitfalls_audit.active_count, 5);
  rmSync(root, { recursive: true, force: true });
  rmSync(evidenceRoot, { recursive: true, force: true });
});

function recordShippedFix(root, id) {
  const dir = path.join(root, "projects/demo/briefs/shipped/2026-12");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, id + ".md"), [
    "---", "type: brief", "project: demo", "slug: shipped-fix", "change_id: " + id,
    "lane: shipped", "status: shipped", "---", "",
  ].join("\n"));
}

test("pitfalls pruning returns no write operation when nothing can be pruned", (t) => {
  const root = vault();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const changeId = "shipped-fix-0123456789abcdefghjkmnpqrs";
  recordShippedFix(root, changeId);
  assert.deepEqual(preparePitfallsPrune(root), { pruned_rules: [], commit_paths: [] });

  mkdirSync(path.join(root, "runbooks"));
  const content = Buffer.from(`# Pitfalls\r\n\r\n1. [external] [fix: [[${changeId}]]] Keep the vendor workaround.\r\n`);
  writeFileSync(path.join(root, "runbooks", "pitfalls.md"), content);
  assert.deepEqual(preparePitfallsPrune(root), {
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

  recordShippedFix(root, changeId);
  const plan = preparePitfallsPrune(root);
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

  recordShippedFix(root, changeId);
  const plan = preparePitfallsPrune(root);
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

  recordShippedFix(root, changeId);
  const plan = preparePitfallsPrune(root);
  assert.deepEqual(plan.pruned_rules.map(({ number }) => number), [1, 3, 5, 6]);
  assert.doesNotMatch(plan.pruned_rules.at(-1).rule, /```/);
  assert.equal(plan.content.toString("utf8"), [heading, "1. `[external]`", orderedParen, bullet, ""].join("\n"));
});

test("brief-move and brief-ship preserve destination content when staged for commit", () => {
  const root = vault();
  const created = spawnSync(
    process.execPath,
    [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "restage-check", "--title", "Restage Check", "--lane", "parked"],
    { encoding: "utf8" },
  );
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  const parkedRel = `projects/demo/briefs/parked/${changeId}.md`;
  const nextRel = `projects/demo/briefs/next/${changeId}.md`;
  const shippedRel = `projects/demo/briefs/shipped/2026-12/${changeId}.md`;

  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "commit initial brief"], root);

  // Tracked same-lane brief-move is a no-op and stages nothing.
  const sameLane = spawnSync(
    process.execPath,
    [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "parked"],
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
  run("git", ["add", "--", nextRel], root);
  assert.equal(run("git", ["diff", "--name-only"], root).trim(), "");
  assert.equal(run("git", ["status", "--porcelain"], root).trimEnd(), `R  ${parkedRel} -> ${nextRel}`);
  run("git", ["commit", "-m", "move brief to next"], root);
  assert.match(run("git", ["show", `HEAD:${nextRel}`], root), /^lane: next$/m);

  const shipped = spawnSync(
    process.execPath,
    [wiki, "brief-ship", "--root", root, "--project", "demo", "--change-id", changeId, "--summary", "Shipped cleanly", "--commit", "abc1234", "--receipt", "none", "--date", "2026-12-06"],
    { encoding: "utf8" },
  );
  assert.equal(shipped.status, 0, shipped.stderr);
  run("git", ["add", "--", shippedRel], root);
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
    [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "untracked-brief", "--title", "Untracked Brief", "--lane", "parked"],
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

test("managed runtime files match the baseline and ownership manifest", () => {
  const baselineDir = path.join(checkout, "_meta/baseline");
  const latest = readdirSync(baselineDir)
    .filter((name) => /^\d+\.json$/.test(name))
    .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10))
    .at(-1);
  assert.ok(latest, "expected a recorded baseline generation");
  const baseline = JSON.parse(readFileSync(path.join(baselineDir, latest)));
  const hashes = new Map(baseline.manifest.map(entry => [entry.path, entry.sha256]));
  const runtime = JSON.parse(readFileSync(path.join(checkout, "scripts/runtime-manifest.json")));
  for (const name of ["wiki", "wiki-check", "session-rotation", "wiki-env-probe", "wiki-wave-recap"]) {
    assert.ok(Object.hasOwn(runtime, "scripts/" + name + ".mjs"), name);
  }
  for (const [file, digest] of Object.entries(runtime)) {
    assert.equal(hashes.get(file), digest, file);
    assert.equal(sha256Hex(readFileSync(path.join(checkout, file))), digest, file);
  }
});

test("single-operator vault supports strict checks, environment discovery and rotation pointers", (t) => {
  const root = vault("wiki");
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta/local.md"), localBindings([]));
  const id = "rotation-ready-0123456789abcdefghjkmnpqrs";
  writeFileSync(path.join(root, "projects/wiki/briefs/next", id + ".md"), [
    "---", "title: Rotation Ready", "type: brief", "project: wiki", "slug: rotation-ready",
    "change_id: " + id, "lane: next", "status: brief", "depends_on: none", "scope_paths: hot.md",
    "updated: " + new Date().toISOString().slice(0, 10), "---", "",
  ].join("\n"));
  commitFixture(root);
  run(process.execPath, [wikiCheck, "--root", root, "--strict"], root);
  const cli = (command, ...args) => run(process.execPath, [wiki, command, "--root", root, ...args], root);
  const probe = JSON.parse(cli("env-probe", "--json"));
  assert.equal(probe.platform.os, process.platform);
  assert.equal(normalizeNativePath(probe.vault.root), normalizeNativePath(root));
  const check = path.join(checkout, "scripts/session-rotation.mjs");
  const size = JSON.parse(run(process.execPath, [check, "check", "--used-pct", "65", "--json"], root));
  assert.equal(size.status, "rotate_recommended");
  const pointer = cli("wave-plan", "--project", "wiki", "--emit-rotation", "--pointer",
    "--rotation-file", "rotation.md", "--handover-file", "handover.json", "--pause-file", "train.pause",
    "--deadline", new Date(Date.now() + 3600000).toISOString(), "--waves-remaining", "2",
    "--max-wall-hours", "6", "--auto-promote", "true").trim();
  assert.match(pointer, /^Supervise wiki .*rotation\.md.*handover\.json.*train\.pause/);
  assert.ok(pointer.length <= 500);
  const handover = JSON.parse(readFileSync(path.join(root, "handover.json")));
  assert.equal(handover.recommendation.briefs[0].changeId, id);
  assert.match(readFileSync(path.join(root, "rotation.md"), "utf8"), /wiki/);
});
