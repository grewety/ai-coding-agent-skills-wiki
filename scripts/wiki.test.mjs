import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { resumeLine } from "./lib.mjs";
import { checkVault } from "./wiki-check.mjs";

const wiki = path.resolve("scripts/wiki.mjs");

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout;
}

function vault() {
  const root = mkdtempSync(path.join(tmpdir(), "wiki-"));
  run("git", ["init"], root);
  writeFileSync(path.join(root, ".gitignore"), "_meta/local.md\n.obsidian/\n");
  writeFileSync(path.join(root, "hot.md"), "# Hot\n\nShort index.\n");
  writeFileSync(path.join(root, "index.md"), "# Index\n\n## Projects\n- **demo**\n  - Active/Upcoming Briefs:\n");
  writeFileSync(path.join(root, "log.md"), "# Activity Log\n\n- **2026-11-27** — Started.\n");
  const project = path.join(root, "projects", "demo");
  mkdirSync(path.join(project, "briefs"), { recursive: true });
  writeFileSync(path.join(project, "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrole: self-improvement\n---\n\n# Demo\n");
  writeFileSync(path.join(project, "STATE.md"), "---\ntitle: Live State — demo\ntype: state\n---\n\n# Live State\n\n- **Active Change:** none\n");
  writeFileSync(path.join(project, "TRAIN.md"), [
    "---",
    "title: Train",
    "---",
    "",
    resumeLine("demo"),
    "",
    "![[projects/demo/STATE]]",
    "",
    "## Now",
    "",
    "## Next",
    "",
    "## Later",
    "",
    "## Parked",
    "",
  ].join("\n"));
  writeFileSync(path.join(project, "SHIPPED.md"), [
    "# Shipped",
    "",
    "| Date | Name | Issue | PRs | Main Commit | Receipt | Summary |",
    "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    "",
  ].join("\n"));
  return root;
}

function rules(findings) {
  return findings.map((item) => item.rule);
}

test("passes a minimal vault and ignores machine-local notes", () => {
  const root = vault();
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), `home ${["", "home", "hidden"].join("/")}\n`);
  assert.deepEqual(rules(checkVault(root)), []);
  rmSync(root, { recursive: true, force: true });
});

test("fails closed on a tracked home path, a broken wikilink, and a lane mismatch", () => {
  const root = vault();
  writeFileSync(path.join(root, "notes.md"), `${["", "home", "hidden"].join("/")}\n[[missing-page]]\n`);
  const changeId = "sample-brief-0123456789abcdefghjkmnpqrs";
  writeFileSync(path.join(root, "projects", "demo", "briefs", `${changeId}.md`), [
    "---",
    "title: Sample",
    "type: brief",
    "slug: sample-brief",
    `change_id: ${changeId}`,
    "github_issue: null",
    "lane: now",
    "status: brief",
    "updated: 2026-11-27",
    "---",
    "",
    "# Sample",
    "",
  ].join("\n"));
  const train = path.join(root, "projects", "demo", "TRAIN.md");
  writeFileSync(train, `${read(train)}\n## Next\n- **[[projects/demo/briefs/${changeId}]]** — Sample\n`.replace("## Next\n", "## Next\n"));
  // The fixture already has a Next heading. Put the link only under Next.
  writeFileSync(train, [
    "---",
    "title: Train",
    "---",
    "",
    resumeLine("demo"),
    "",
    "![[projects/demo/STATE]]",
    "",
    "## Now",
    "",
    "## Next",
    `- **[[projects/demo/briefs/${changeId}]]** — Sample`,
    "",
    "## Later",
    "",
    "## Parked",
    "",
  ].join("\n"));
  const found = rules(checkVault(root));
  assert.ok(found.includes("home-path"));
  assert.ok(found.includes("wikilink"));
  assert.ok(found.includes("lane-mismatch"));
  rmSync(root, { recursive: true, force: true });
});

test("enforces the state and hot budgets", () => {
  const root = vault();
  writeFileSync(path.join(root, "projects", "demo", "STATE.md"), `${"line\n".repeat(41)}`);
  writeFileSync(path.join(root, "hot.md"), `${"word ".repeat(501)}\n`);
  const found = rules(checkVault(root));
  assert.ok(found.includes("state-budget"));
  assert.ok(found.includes("hot-budget"));
  rmSync(root, { recursive: true, force: true });
});

test("brief-new, brief-move, and brief-ship keep the train coherent", () => {
  const root = vault();
  const created = spawnSync(process.execPath, [wiki, "brief-new", "--root", root, "--project", "demo", "--slug", "sample-brief", "--title", "Sample brief", "--lane", "now"], { encoding: "utf8" });
  assert.equal(created.status, 0, created.stderr);
  const changeId = created.stdout.trim();
  assert.match(changeId, /^sample-brief-[0-9a-hjkmnp-tv-z]{26}$/);
  assert.deepEqual(rules(checkVault(root)), []);
  const moved = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "later"], { encoding: "utf8" });
  assert.equal(moved.status, 0, moved.stderr);
  assert.deepEqual(rules(checkVault(root)), []);
  const shipped = spawnSync(process.execPath, [wiki, "brief-ship", "--root", root, "--project", "demo", "--change-id", changeId, "--summary", "Sample brief", "--commit", "abc1234", "--receipt", "none"], { encoding: "utf8" });
  assert.equal(shipped.status, 0, shipped.stderr);
  assert.deepEqual(rules(checkVault(root)), []);
  const state = read(path.join(root, "projects", "demo", "STATE.md"));
  assert.match(state, /Active Change:\*\* none/);
  assert.match(state, new RegExp(changeId));
  rmSync(root, { recursive: true, force: true });
});

test("reconcile compares baseline, GitHub, and the active worktree", () => {
  const root = vault();
  const repo = mkdtempSync(path.join(tmpdir(), "repo-"));
  run("git", ["init"], repo);
  run("git", ["config", "user.email", "t@example.com"], repo);
  run("git", ["config", "user.name", "Test"], repo);
  writeFileSync(path.join(repo, "README.md"), "hello\n");
  run("git", ["add", "README.md"], repo);
  run("git", ["commit", "-m", "init"], repo);
  const sha = run("git", ["rev-parse", "HEAD"], repo).trim();
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), [
    `- **Target Repository (\`$REPO_ROOT\`):** \`${repo}\``,
    `- **Active Worktree (\`demo\`):** \`${repo}\``,
    "",
  ].join("\n"));
  writeFileSync(path.join(root, "projects", "demo", "PROJECT.md"), "---\ntitle: Demo\ntype: project\nrepo: example/widget\n---\n\n# Demo\n");
  writeFileSync(path.join(root, "projects", "demo", "STATE.md"), [
    "---",
    "title: Live State — demo",
    "type: state",
    "---",
    "",
    "# Live State",
    "",
    `- **Baseline:** \`${sha}\``,
    "- **Open GitHub State:** issues #77; pulls none",
    `- **Worktree:** clean (\`${sha}\`)`,
    "",
  ].join("\n"));
  const bin = path.join(root, "bin");
  mkdirSync(bin);
  writeFileSync(path.join(bin, "gh"), "#!/bin/sh\nif printf '%s' \"$*\" | grep -q '^issue '; then echo '[{\"number\":77}]'; exit 0; fi\necho '[]'\n", { mode: 0o755 });
  const ok = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` },
  });
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);
  assert.match(ok.stdout, /reconcile ok/);
  writeFileSync(path.join(repo, "extra.txt"), "dirty\n");
  const drifted = spawnSync(process.execPath, [wiki, "reconcile", "--root", root], {
    encoding: "utf8",
    env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` },
  });
  assert.equal(drifted.status, 1);
  assert.match(drifted.stdout, /worktree drift/);
  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});

function read(file) {
  return spawnSync("cat", [file], { encoding: "utf8" }).stdout;
}
