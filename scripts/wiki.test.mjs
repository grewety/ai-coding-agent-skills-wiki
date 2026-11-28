import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
  run("git", ["config", "user.email", "t@example.com"], root);
  run("git", ["config", "user.name", "Test"], root);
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

test("passes a minimal 2-file-per-project vault and ignores machine-local notes", () => {
  const root = vault();
  mkdirSync(path.join(root, "_meta"));
  writeFileSync(path.join(root, "_meta", "local.md"), `home ${["", "home", "hidden"].join("/")}\n`);
  assert.deepEqual(rules(checkVault(root)), []);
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
  assert.deepEqual(rules(checkVault(root)), []);

  run("git", ["add", "-A"], root);
  run("git", ["commit", "-m", "add brief"], root);

  const moved = spawnSync(process.execPath, [wiki, "brief-move", "--root", root, "--project", "demo", "--change-id", changeId, "--lane", "later"], { encoding: "utf8" });
  assert.equal(moved.status, 0, moved.stderr);
  assert.ok(!existsSync(path.join(root, "projects", "demo", "briefs", "now", `${changeId}.md`)));
  assert.ok(existsSync(path.join(root, "projects", "demo", "briefs", "later", `${changeId}.md`)));
  assert.deepEqual(rules(checkVault(root)), []);

  const viewed = spawnSync(process.execPath, [wiki, "view", "--root", root, "--project", "demo"], { encoding: "utf8" });
  assert.equal(viewed.status, 0, viewed.stderr);
  assert.match(viewed.stdout, new RegExp(`Later \\(1\\)[\\s\\S]*${changeId}`));

  const shipped = spawnSync(process.execPath, [wiki, "brief-ship", "--root", root, "--project", "demo", "--change-id", changeId, "--summary", "Sample brief shipped", "--commit", "abc1234", "--receipt", "none", "--date", "2026-11-28"], { encoding: "utf8" });
  assert.equal(shipped.status, 0, shipped.stderr);
  assert.ok(existsSync(path.join(root, "projects", "demo", "briefs", "shipped", "2026-11", `${changeId}.md`)));
  assert.deepEqual(rules(checkVault(root)), []);

  const logged = spawnSync(process.execPath, [wiki, "log-new", "--root", root, "--project", "demo", "--slug", "audit-note", "--summary", "Audit completed", "--date", "2026-11-28"], { encoding: "utf8" });
  assert.equal(logged.status, 0, logged.stderr);
  assert.ok(existsSync(path.join(root, "logs", "2026-11", "2026-11-28-audit-note.md")));
  assert.deepEqual(rules(checkVault(root)), []);

  // Zero global files mutated across the entire lifecycle.
  assert.equal(readFileSync(path.join(root, "index.md"), "utf8"), beforeIndex);
  assert.equal(readFileSync(path.join(root, "hot.md"), "utf8"), beforeHot);
  assert.equal(readFileSync(path.join(root, "projects", "demo", "TRAIN.md"), "utf8"), beforeTrain);
  assert.equal(readFileSync(path.join(root, "log.md"), "utf8"), beforeLog);
  rmSync(root, { recursive: true, force: true });
});

test("reconcile compares briefs/now directly against git and GitHub", () => {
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
  const changeId = "sample-brief-0123456789abcdefghjkmnpqrs";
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
  assert.match(drifted.stdout, /primary checkout dirty/);
  rmSync(root, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});
