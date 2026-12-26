import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildAgentLaunchCommand,
  checkSessionSize,
  executeRotation as rotateSession,
} from "./session-rotation.mjs";

function executeRotation(options, runner) {
  return rotateSession({ adapter: "orca", maxWallHours: 6, autoPromote: true, ...options }, runner);
}

const rotationPlan = JSON.stringify({
  handover: {
    schema_version: 1,
    recommendation: { mode: "sequential", briefs: [{ project: "wiki", changeId: "rotation-ready-0123456789abcdefghjkmnpqrs" }] },
  },
  rotation_prompt: "Act as Zero-Touch Wave-Train Supervisor.",
});

function withTempDir(fn) {
  const dir = mkdtempSync(path.join(realpathSync.native(os.tmpdir()), "session-rotation-test-"));
  try {
    if (process.platform === "win32") {
      // Private rotation records require an owner-only fixture directory.
      const acl = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
        '$sid = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value; icacls.exe $env:FIXTURE /inheritance:r /grant:r ("*" + $sid + ":(OI)(CI)F"); exit $LASTEXITCODE',
      ], { env: { ...process.env, FIXTURE: dir }, encoding: "utf8" });
      assert.equal(acl.status, 0, acl.stderr);
    }
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function initRotationVault(wikiRoot) {
  mkdirSync(path.join(wikiRoot, "projects", "wiki"), { recursive: true });
  cpSync(fileURLToPath(new URL(".", import.meta.url)), path.join(wikiRoot, "scripts"), { recursive: true });
  writeFileSync(path.join(wikiRoot, "projects", "wiki", "PROJECT.md"), "---\ntitle: Wiki\ntype: project\n---\n");
  writeFileSync(path.join(wikiRoot, ".gitignore"), "/_meta/local.md\n");
  mkdirSync(path.join(wikiRoot, "_meta"));
  writeFileSync(path.join(wikiRoot, "_meta", "local.md"), "---\nprojects: []\n---\n");
  function git(...args) {
    const result = spawnSync("git", args, { cwd: wikiRoot, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
  }
  git("init", "-b", "main");
  git("add", ".");
  git("-c", "user.name=Test", "-c", "user.email=t@example.com", "commit", "-m", "init");
  return git;
}

test("rotate --dry-run defaults to all projects and accepts an explicit project", () => {
  withTempDir((dir) => {
    const wikiRoot = path.join(dir, "wiki");
    const recordsRoot = path.join(dir, "records");
    const git = initRotationVault(wikiRoot);
    const nextLane = path.join(wikiRoot, "projects", "wiki", "briefs", "next");
    const changeId = "rotation-ready-0123456789abcdefghjkmnpqrs";
    mkdirSync(nextLane, { recursive: true });
    writeFileSync(path.join(nextLane, `${changeId}.md`), [
      "---", "title: Rotation Ready", "type: brief", "project: wiki", "slug: rotation-ready",
      `change_id: ${changeId}`, "lane: next", "status: brief", "depends_on: none",
      "scope_paths: scripts/wiki.mjs", "scope_specs: none", "---", "",
    ].join("\n"));
    git("add", "projects/wiki/briefs/next");
    git("-c", "user.name=Test", "-c", "user.email=t@example.com", "commit", "-m", "add eligible brief");
    const cli = path.join(wikiRoot, "scripts", "session-rotation.mjs");
    const deadline = new Date(Date.now() + 3600_000).toISOString();
    function runRotation(...flags) {
      return spawnSync(process.execPath, [
        cli, "rotate", "--wiki-root", wikiRoot, "--records-root", recordsRoot,
        "--wave", "wave-test", "--deadline", deadline, "--waves-remaining", "2",
        "--adapter", "orca", "--max-wall-hours", "6", "--auto-promote", "true", "--dry-run", "--json", ...flags,
      ], { encoding: "utf8" });
    }
    function rotate(...flags) {
      const result = runRotation(...flags);
      assert.equal(result.status, 0, result.stderr || result.stdout);
      return JSON.parse(result.stdout);
    }
    const all = rotate("--project", "all");
    assert.deepEqual(rotate(), all);
    assert.equal(all.dryRun, true);
    assert.match(all.pointer, /^Supervise all-projects /);
    assert.match(rotate("--project", "wiki").pointer, /^Supervise wiki /);
    assert.deepEqual(rotate("--verify-timeout-ms", "2500"), all);
    for (const invalid of ["", "-1", "0", "1.5", "Infinity", "invalid"]) {
      const result = runRotation(`--verify-timeout-ms=${invalid}`);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /Expected --verify-timeout-ms to be a positive integer/);
      assert.equal(result.stdout, "");
    }
    const empty = runRotation("--project=");
    assert.equal(empty.status, 1);
    assert.match(empty.stderr, /Expected a project name or "all" for --project/);

    const bindings = ["product-a", "product-b"].map((project_key) => {
      const repository_root = path.join(dir, project_key);
      git("init", repository_root);
      git("-C", repository_root, "-c", "user.name=Test", "-c", "user.email=t@example.com", "commit", "--allow-empty", "-m", "init");
      return { project_key, project_path: `projects/${project_key}`, repository: `example/${project_key}`, repository_root };
    });
    const meta = path.join(wikiRoot, "_meta");
    writeFileSync(path.join(meta, "local.md"), `---\nprojects: ${JSON.stringify(bindings)}\n---\n`);
    assert.deepEqual(rotate(), all);

    const [first, second] = bindings.map(({ repository_root }) => repository_root);
    const untracked = path.join(first, "dirty.txt");
    writeFileSync(untracked, "pending\n");
    const dirty = runRotation();
    assert.equal(dirty.status, 1);
    assert.deepEqual(JSON.parse(dirty.stdout), {
      ok: false,
      safeToRetirePredecessor: false,
      reason: "product-a checkout is dirty; commit or clean before rotating.",
    });
    rmSync(untracked);

    git("-C", second, "worktree", "add", "-b", "extra", path.join(dir, "extra"));
    const linked = runRotation("--project", "all");
    assert.equal(linked.status, 1);
    assert.deepEqual(JSON.parse(linked.stdout), {
      ok: false,
      safeToRetirePredecessor: false,
      reason: "product-b still has 1 linked worktree(s); retire them before rotating.",
    });
    assert.deepEqual(rotate("--repo-root", first), all);
    assert.equal(existsSync(recordsRoot), false);
  });
});

test("checkSessionSize detects <65% ok, >=65% rotate_recommended, >=80% rotate_required, and compaction", () => {
  assert.equal(checkSessionSize({ usedPct: 40 }).status, "ok");
  assert.equal(checkSessionSize({ usedPct: 40 }).shouldRotate, false);

  const rec = checkSessionSize({ usedPct: 65 });
  assert.equal(rec.status, "rotate_recommended");
  assert.equal(rec.shouldRotate, true);

  const req = checkSessionSize({ usedPct: 82 });
  assert.equal(req.status, "rotate_required");
  assert.equal(req.shouldRotate, true);

  withTempDir((dir) => {
    const cleanFile = path.join(dir, "clean.jsonl");
    writeFileSync(cleanFile, '{"role":"user","text":"hello"}\n', "utf8");
    const cleanVerdict = checkSessionSize({ transcript: cleanFile, usedPct: 20 });
    assert.equal(cleanVerdict.status, "ok");
    assert.equal(cleanVerdict.compacted, false);
    assert.equal(cleanVerdict.measuredLines, 1);

    const compactedFile = path.join(dir, "compacted.jsonl");
    writeFileSync(compactedFile, '{"text":"<CONTEXT_SUMMARY>prior summary</CONTEXT_SUMMARY>"}\n', "utf8");
    const compactedVerdict = checkSessionSize({ transcript: compactedFile, usedPct: 25 });
    assert.equal(compactedVerdict.status, "rotate_required");
    assert.equal(compactedVerdict.compacted, true);
    assert.equal(compactedVerdict.shouldRotate, true);
  });
});

test("buildAgentLaunchCommand applies verified YOLO flags across agy, codex, claude, grok, hermes and fails closed on unverified clients", () => {
  const ptr = "Supervise wiki from rotation.md";
  const agyYolo = buildAgentLaunchCommand({ agent: "agy", zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.ok(agyYolo.args.includes("--dangerously-skip-permissions"));
  assert.ok(!agyYolo.args.includes("--resume"));
  assert.ok(!agyYolo.args.includes("--continue"));
  assert.ok(!agyYolo.commandString.includes("/compact"));

  const agyInteractive = buildAgentLaunchCommand({ agent: "agy", zeroTouch: false, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.ok(!agyInteractive.args.includes("--dangerously-skip-permissions"));

  const codexYolo = buildAgentLaunchCommand({ agent: "codex", zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.ok(codexYolo.args.includes("--dangerously-bypass-approvals-and-sandbox"));
  assert.ok(!codexYolo.args.includes("--approve-for-me"));

  const codexInteractive = buildAgentLaunchCommand({ agent: "codex", zeroTouch: false, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.ok(codexInteractive.args.includes("--approve-for-me"));
  assert.ok(!codexInteractive.args.includes("--dangerously-bypass-approvals-and-sandbox"));

  const claudeYolo = buildAgentLaunchCommand({ agent: "claude", zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.ok(claudeYolo.args.includes("--dangerously-skip-permissions"));

  const claudeAlias = buildAgentLaunchCommand({ agent: "claude-code", zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.equal(claudeAlias.args[0], "claude");
  assert.ok(claudeAlias.args.includes("--dangerously-skip-permissions"));

  const grokYolo = buildAgentLaunchCommand({ agent: "grok", zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.ok(grokYolo.args.includes("--always-approve"));

  const grokInteractive = buildAgentLaunchCommand({ agent: "grok-build", zeroTouch: false, pointer: ptr, wikiRoot: "/tmp/wiki" });
  assert.equal(grokInteractive.args[0], "grok");
  assert.ok(!grokInteractive.args.includes("--always-approve"));

  const hermesYolo = buildAgentLaunchCommand({
    agent: "hermes",
    profile: "hermes-dev",
    zeroTouch: true,
    pointer: ptr,
    wikiRoot: "/tmp/wiki",
  });
  assert.ok(hermesYolo.args.includes("--yolo"));
  assert.ok(hermesYolo.args.includes("--accept-hooks"));
  assert.equal(hermesYolo.deliverPointerViaPane, true);

  assert.throws(
    () => buildAgentLaunchCommand({ agent: "hermes", zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" }),
    /profile/i,
  );

  for (const unverified of ["pi", "opencode", "gemini", "kilo"]) {
    assert.throws(
      () => buildAgentLaunchCommand({ agent: unverified, zeroTouch: true, pointer: ptr, wikiRoot: "/tmp/wiki" }),
      /fail-closed/i,
    );
  }
});

test("executeRotation refuses hidden background conversation APIs", () => {
  withTempDir((dir) => {
    assert.throws(
      () =>
        executeRotation({
          project: "wiki",
          wave: "wave-test",
          recordsRoot: dir,
          deadline: new Date(Date.now() + 3600_000).toISOString(),
          wavesRemaining: 2,
          background: true,
        }),
      /forbidden/i,
    );
  });
});

test("executeRotation verifies live turn startup in a new visible Orca pane", () => {
  withTempDir((dir) => {
    const future = new Date(Date.now() + 3600_000).toISOString();
    const calls = [];
    const makeRunner = (screenText) => (cmd, args) => {
      calls.push([cmd, args]);
      if (cmd === "git" && args.includes("status")) return { status: 0, stdout: "", stderr: "" };
      if (cmd === "git" && args.includes("worktree")) return { status: 0, stdout: "worktree /repo\n", stderr: "" };
      if (args.includes("wave-plan") && args.includes("--json")) {
        return {
          status: 0,
          stdout: rotationPlan,
          stderr: "",
        };
      }
      if (args.includes("wave-plan") && args.includes("--pointer")) {
        return { status: 0, stdout: "Supervise wiki from rotation-prompt.md", stderr: "" };
      }
      if (cmd === "orca" && args[0] === "terminal" && args[1] === "create") {
        return { status: 0, stdout: JSON.stringify({ ok: true, result: { handle: "term_new_123" } }), stderr: "" };
      }
      if (cmd === "orca" && args[0] === "terminal" && args[1] === "read") {
        return { status: 0, stdout: JSON.stringify({ ok: true, result: { text: screenText } }), stderr: "" };
      }
      return { status: 0, stdout: "", stderr: "" };
    };

    const okResult = executeRotation(
      {
        project: "wiki",
        wave: "wave-100",
        recordsRoot: dir,
        deadline: future,
        wavesRemaining: 2,
        agent: "agy",
        zeroTouch: true,
      },
      makeRunner("Running command... Supervise wiki from rotation-prompt.md"),
    );
    assert.equal(okResult.ok, true);
    assert.equal(okResult.safeToRetirePredecessor, true);
    assert.equal(okResult.newHandle, "term_new_123");
    assert.ok(okResult.launchCommand.includes("--dangerously-skip-permissions"));
    assert.ok(calls.every(([cmd, args]) => !args.join(" ").includes("ConversationService")));
  });
});

test("executeRotation halts cleanly when kill-switch pause file is present and supports dry-run", () => {
  withTempDir((dir) => {
    const future = new Date(Date.now() + 3600_000).toISOString();
    const pauseFile = path.join(dir, "wave-train.pause");
    writeFileSync(pauseFile, "paused\n", "utf8");
    const halted = executeRotation({
      project: "wiki",
      wave: "wave-paused",
      recordsRoot: dir,
      deadline: future,
      wavesRemaining: 2,
      pauseFile,
    });
    assert.equal(halted.ok, false);
    assert.equal(halted.halted, true);
    assert.equal(halted.safeToRetirePredecessor, false);

    const mockRunner = (cmd, args) => {
      if (cmd === "git") return { status: 0, stdout: "", stderr: "" };
      if (args.includes("--json")) {
        return { status: 0, stdout: rotationPlan, stderr: "" };
      }
      return { status: 0, stdout: "Supervise wiki pointer", stderr: "" };
    };
    const dry = executeRotation(
      {
        project: "wiki",
        wave: "wave-dry",
        recordsRoot: dir,
        deadline: future,
        wavesRemaining: 2,
        pauseFile: path.join(dir, "missing.pause"),
        dryRun: true,
      },
      mockRunner,
    );
    assert.equal(dry.ok, true);
    assert.equal(dry.dryRun, true);
    assert.equal(dry.safeToRetirePredecessor, false);
    assert.ok(dry.launchCommand.includes("--dangerously-skip-permissions"));
  });
});

test("executeRotation polls until startup verifies or times out, and closes stale panes only after verification", () => {
  withTempDir((dir) => {
    const wikiDir = path.join(dir, "wiki");
    const otherDir = path.join(dir, "product");
    const future = new Date(Date.now() + 3600_000).toISOString();
    const closed = [];
    let elapsed = 0;
    const reads = [];
    const makeRunner = (activeAt) => (cmd, args, options) => {
      if (cmd === "git") return { status: 0, stdout: "", stderr: "" };
      if (args.includes("wave-plan") && args.includes("--json")) {
        return { status: 0, stdout: rotationPlan, stderr: "" };
      }
      if (args.includes("wave-plan") && args.includes("--pointer")) {
        return { status: 0, stdout: "Supervise wiki from rotation-prompt.md", stderr: "" };
      }
      if (cmd === "orca" && args[1] === "create") {
        return { status: 0, stdout: JSON.stringify({ ok: true, result: { handle: "term_new" } }), stderr: "" };
      }
      if (cmd === "orca" && args[1] === "read") {
        reads.push([elapsed, options.timeoutMs]);
        const screenText = elapsed >= activeAt ? "Running... Supervise wiki from rotation-prompt.md" : "PS C:\\>";
        return { status: 0, stdout: JSON.stringify({ ok: true, result: { text: screenText } }), stderr: "" };
      }
      if (cmd === "orca" && args[1] === "list") {
        return {
          status: 0,
          stdout: JSON.stringify({
            ok: true,
            result: {
              terminals: [
                { handle: "term_new", worktreePath: wikiDir, agentIdentity: "antigravity" },
                { handle: "term_current", worktreePath: wikiDir, agentIdentity: "antigravity" },
                { handle: "term_active", worktreePath: wikiDir, title: "Supervisor", status: "running" },
                { handle: "term_stale_1", worktreePath: wikiDir, title: "Supervisor W14", status: "idle" },
                { handle: "term_stale_2", worktreePath: wikiDir, title: "Supervisor W15", status: "retired" },
                { handle: "term_plain_shell", worktreePath: wikiDir, title: "pwsh.exe" },
                { handle: "term_other_repo", worktreePath: otherDir, agentIdentity: "codex" },
              ],
            },
          }),
          stderr: "",
        };
      }
      if (cmd === "orca" && args[1] === "close") {
        assert.ok(elapsed >= activeAt);
        closed.push(args[3]);
        return { status: 0, stdout: JSON.stringify({ ok: true }), stderr: "" };
      }
      return { status: 0, stdout: "", stderr: "" };
    };

    const options = {
      project: "wiki",
      recordsRoot: dir,
      wikiRoot: wikiDir,
      deadline: future,
      wavesRemaining: 3,
      currentTerminal: "term_current",
      skipCleanCheck: true,
      verifyTimeoutMs: 250,
      verifyIntervalMs: 100,
      now: () => elapsed,
      sleep: (ms) => { elapsed += ms; },
    };
    const failRes = executeRotation({ ...options, wave: "wave-fail" }, makeRunner(Infinity));
    assert.equal(failRes.ok, false);
    assert.equal(failRes.safeToRetirePredecessor, false);
    assert.deepEqual(failRes.closedStaleHandles, []);
    assert.deepEqual(reads, [[0, 250], [100, 150], [200, 50]]);
    assert.equal(elapsed, 250);
    assert.deepEqual(closed, []);

    elapsed = 0;
    reads.length = 0;
    const okRes = executeRotation({ ...options, wave: "wave-ok" }, makeRunner(100));
    assert.equal(okRes.ok, true);
    assert.equal(okRes.safeToRetirePredecessor, true);
    assert.deepEqual(reads, [[0, 250], [100, 150]]);
    assert.equal(okRes.closeOldPanes, true);
    assert.equal(okRes.priorSupervisorHandle, "term_current");
    assert.deepEqual(okRes.closedStaleHandles, ["term_stale_1", "term_stale_2"]);
    assert.deepEqual(closed, ["term_stale_1", "term_stale_2"]);
  });
});

function runStartupPolls(adapter, readPane, splitResult = { status: 0, stdout: "new\n", stderr: "" }) {
  return withTempDir((dir) => {
    let elapsed = 0;
    const paneCommands = [];
    const runner = (command, args, options) => {
      if (command === process.execPath && args.includes("wave-plan")) {
        const stdout = args.includes("--pointer")
          ? "Supervise wiki from rotation-prompt.md"
          : rotationPlan;
        return { status: 0, stdout, stderr: "" };
      }
      assert.equal(command, adapter);
      paneCommands.push(args);
      switch (args[1]) {
        case "create":
          return { status: 0, stdout: JSON.stringify({ result: { handle: "new" } }), stderr: "" };
        case "split":
          return splitResult;
        case "read":
          return readPane(elapsed, options.timeoutMs, (ms) => { elapsed += ms; });
        case "list":
          return {
            status: 0,
            stdout: JSON.stringify([
              { id: "new", cwd: dir, title: "Supervisor new" },
              { id: "current", cwd: dir, title: "Supervisor current" },
              { id: "stale", cwd: dir, title: "Supervisor stale", state: "exited" },
            ]),
            stderr: "",
          };
        case "send-text":
        case "send-keys":
        case "close":
          return { status: 0, stdout: "", stderr: "" };
        default:
          assert.fail(`Unexpected ${command} command: ${args.join(" ")}`);
      }
    };
    const result = executeRotation({
      adapter,
      project: "wiki",
      wave: "wave-startup",
      recordsRoot: dir,
      wikiRoot: dir,
      deadline: new Date(Date.now() + 3600_000).toISOString(),
      wavesRemaining: 2,
      currentTerminal: "current",
      skipCleanCheck: true,
      verifyTimeoutMs: 250,
      verifyIntervalMs: 100,
      now: () => elapsed,
      sleep: (ms) => { elapsed += ms; },
    }, runner);
    return { result, paneCommands };
  });
}

for (const [label, stdout, stderr, diagnostic] of [
  ["stdout only", "  stdout detail\n", undefined, ": stdout detail"],
  ["Buffer stdout", Buffer.from("  stdout detail\r\n"), Buffer.alloc(0), ": stdout detail"],
  ["Buffer stdout and stderr", Buffer.from("stdout detail"), Buffer.from("  stderr detail\r\n"), ": stderr detail"],
  ["empty stdout and stderr", "", "", ""],
  ["missing stdout and stderr", undefined, undefined, ""],
]) {
  test(`Herdr split failure with ${label} stops before listing or closing panes`, () => {
    const { result, paneCommands } = runStartupPolls(
      "herdr", () => assert.fail("Unexpected pane read"), { status: 1, stdout, stderr },
    );
    assert.deepEqual(result, {
      ok: false,
      safeToRetirePredecessor: false,
      reason: `Failed to open new visible Herdr pane${diagnostic}`,
    });
    assert.deepEqual(paneCommands.map(([, action]) => action), ["split"]);
  });
}

for (const { label, statusOutput, worktreeOutput, reason } of [
  {
    label: "dirty wiki checkout",
    statusOutput: "?? pending.txt\n",
    reason: "wiki checkout is dirty; commit or clean before rotating.",
  },
  {
    label: "leftover product worktree",
    statusOutput: "",
    worktreeOutput: "worktree product\r\n\r\nworktree extra\r\n",
    reason: "product still has 1 linked worktree(s); retire them before rotating.",
  },
]) {
  test(`rotation preflight rejects a ${label} without running pane commands`, () => {
    withTempDir((dir) => {
      const commands = [];
      const result = executeRotation({
        project: "wiki",
        wave: "wave-preflight",
        recordsRoot: dir,
        wikiRoot: dir,
        repoRoot: path.join(dir, "product"),
        deadline: new Date(Date.now() + 3600_000).toISOString(),
        wavesRemaining: 2,
      }, (command, args) => {
        commands.push(command);
        const stdout = args.includes("worktree") ? worktreeOutput : statusOutput;
        return { status: 0, stdout };
      });
      assert.deepEqual(result, { ok: false, safeToRetirePredecessor: false, reason });
      assert.deepEqual(commands, worktreeOutput ? ["git", "git", "git"] : ["git"]);
    });
  });
}

for (const { label, statusOutput, hasLinkedWorktree, reason } of [
  {
    label: "dirty bound product checkout",
    statusOutput: "?? pending.txt\n",
    reason: "product-a checkout is dirty; commit or clean before rotating.",
  },
  {
    label: "bound product checkout with a linked worktree",
    statusOutput: "",
    hasLinkedWorktree: true,
    reason: "product-a still has 1 linked worktree(s); retire them before rotating.",
  },
]) {
  test(`all-project rotation rejects a ${label} without running pane commands`, () => {
    withTempDir((wikiRoot) => {
      const init = spawnSync("git", ["init", "--quiet"], { cwd: wikiRoot, encoding: "utf8" });
      assert.equal(init.status, 0, init.stderr);
      writeFileSync(path.join(wikiRoot, ".gitignore"), "/_meta/local.md\n");
      mkdirSync(path.join(wikiRoot, "_meta"));
      const productRoot = path.join(wikiRoot, "product");
      const bindings = [{
        project_key: "product-a",
        project_path: "projects/product-a",
        repository: "example/product-a",
        repository_root: productRoot,
      }];
      writeFileSync(path.join(wikiRoot, "_meta", "local.md"), `---\nprojects: ${JSON.stringify(bindings)}\n---\n`);

      const statusArgs = ["--no-optional-locks", "status", "--porcelain"];
      const expectedCalls = [
        ["git", "-C", wikiRoot, ...statusArgs],
        ["git", "-C", productRoot, ...statusArgs],
      ];
      if (hasLinkedWorktree) {
        expectedCalls.push(["git", "-C", productRoot, "worktree", "list", "--porcelain"]);
      }

      const calls = [];
      const recordsRoot = path.join(wikiRoot, "records");
      const result = executeRotation({
        project: "all",
        wave: "wave-bound-preflight",
        recordsRoot,
        wikiRoot,
        deadline: new Date(Date.now() + 3600_000).toISOString(),
        wavesRemaining: 2,
      }, (command, args) => {
        calls.push([command, ...args]);
        if (command !== "git") return { status: 1 };
        if (args[1] === wikiRoot) return { status: 0, stdout: "" };
        const stdout = args[2] === "worktree"
          ? `worktree ${productRoot}\r\n\r\nworktree ${path.join(wikiRoot, "linked")}\r\n`
          : statusOutput;
        return { status: 0, stdout };
      });

      assert.deepEqual(result, { ok: false, safeToRetirePredecessor: false, reason });
      assert.deepEqual(calls, expectedCalls);
      assert.equal(existsSync(recordsRoot), false);
    });
  });
}

for (const { label, fullOutput, pointerOutput, reason } of [
  { label: "invalid JSON", fullOutput: "{", reason: "wave-plan --emit-rotation returned invalid JSON." },
  { label: "an array", fullOutput: "[]", reason: "wave-plan --emit-rotation returned an invalid payload." },
  { label: "null", fullOutput: "null", reason: "wave-plan --emit-rotation returned an invalid payload." },
  { label: "an incomplete object", fullOutput: "{}", reason: "wave-plan --emit-rotation returned an invalid payload." },
  {
    label: "an unsupported recommendation mode",
    fullOutput: rotationPlan.replace('"sequential"', '"unexpected"'),
    reason: 'wave-plan --emit-rotation returned unsupported recommendation mode "unexpected".',
  },
  {
    label: "an inconsistent empty recommendation",
    fullOutput: rotationPlan.replace('"sequential"', '"empty"'),
    reason: 'wave-plan --emit-rotation returned an inconsistent payload: mode "empty" has non-empty briefs.',
  },
  {
    label: "an empty pointer",
    fullOutput: rotationPlan,
    pointerOutput: " \r\n\t",
    reason: "wave-plan --emit-rotation --pointer returned an empty pointer.",
  },
]) {
  test(`wave-plan returning ${label} stops before running pane commands`, () => {
    withTempDir((dir) => {
      const paneCommands = [];
      const wave = "wave-plan-edge";
      const result = executeRotation({
        project: "wiki",
        wave,
        recordsRoot: dir,
        wikiRoot: dir,
        deadline: new Date(Date.now() + 3600_000).toISOString(),
        wavesRemaining: 2,
        skipCleanCheck: true,
      }, (command, args) => {
        if (command === "orca" || command === "herdr") {
          paneCommands.push(args[1]);
          return { status: 1 };
        }
        assert.equal(command, process.execPath);
        assert.equal(args[1], "wave-plan");
        assert.equal(args.includes("--readiness-lint"), false);
        const stdout = args.includes("--pointer")
          ? pointerOutput ?? "Supervise wiki from rotation-prompt.md"
          : fullOutput;
        return { status: 0, stdout };
      });
      assert.deepEqual(result, { ok: false, safeToRetirePredecessor: false, reason });
      assert.deepEqual(paneCommands, []);
      assert.equal(existsSync(path.join(dir, "waves")), false);
    });
  });
}

const emptyRecommendation = { mode: "empty", briefs: [] };
const emptyRotation = JSON.stringify({
  handover: { recommendation: emptyRecommendation },
  rotation_prompt: "Supervise wiki",
});

for (const { label, excluded, readiness, checkReason } of [
  {
    label: "control characters and excess items",
    excluded: [{
      brief: { project: "wiki", changeId: "blocked\x00\x1b\x7fbrief" },
      blockers: [{ detail: "first\r\n\tblocker\r\n" }],
    }],
    readiness: [
      { project: "wiki", message: "first\r\nfinding\u2028here" },
      { project: "wiki", message: "\u2029" },
      ...[2, 3, 4, 5, 6].map((number) => ({ message: "finding " + number })),
    ],
    checkReason(reason) {
      assert.equal(reason, "wave-plan found a blocked next/ lane (1 excluded, 7 readiness finding(s)): "
        + "wiki/blocked brief: first blocker | wiki: first finding here | finding 2 | finding 3 | finding 4 | +2 more");
    },
  },
  {
    label: "missing and blank items before the detail limit",
    excluded: [
      null, {}, { brief: { changeId: "\r\n\t" } },
      { blockers: [{ detail: "\x00" }, { detail: "\r\n" }] },
      { brief: { project: "wiki", changeId: "first" } },
    ],
    readiness: [
      {}, { project: "wiki", message: "\t" }, { message: "second" }, { message: "third" },
    ],
    checkReason(reason) {
      assert.equal(reason, "wave-plan found a blocked next/ lane (5 excluded, 4 readiness finding(s)): "
        + "wiki/first | second | third");
    },
  },
  {
    label: "overlong details",
    excluded: [],
    readiness: [{ message: "a".repeat(4_000) }],
    checkReason(reason) {
      assert.match(reason, /^wave-plan found a blocked next\/ lane \(0 excluded, 1 readiness finding\(s\)\): a/);
      assert.ok(reason.length <= 1_024, "the entire reason must fit within the limit");
    },
  },
]) {
  test("blocked rotation diagnostics handle " + label, () => {
    withTempDir((dir) => {
      const calls = [];
      const result = executeRotation({
        project: "wiki",
        wave: "wave-blocked-details",
        recordsRoot: dir,
        wikiRoot: dir,
        deadline: new Date(Date.now() + 3600_000).toISOString(),
        wavesRemaining: 2,
        skipCleanCheck: true,
      }, (command, args, runnerOptions) => {
        assert.equal(command, process.execPath);
        assert.deepEqual(args.slice(1, 4), ["wave-plan", "--project", "wiki"]);
        calls.push(args[4]);
        if (args.includes("--readiness-lint")) {
          assert.equal(runnerOptions.timeoutMs, 75_000);
          return { status: 0, stdout: JSON.stringify({ excluded, readiness, recommendation: emptyRecommendation }) };
        }
        return { status: 0, stdout: emptyRotation };
      });
      assert.equal(result.ok, false);
      assert.equal(result.safeToRetirePredecessor, false);
      assert.deepEqual(calls, ["--emit-rotation", "--readiness-lint"]);
      assert.equal(existsSync(path.join(dir, "waves")), false);
      checkReason(result.reason);
    });
  });
}

test("invalid rotation policy stops before any pane command", () => {
  assert.throws(() => executeRotation({ autoPromote: "invalid" }, () => assert.fail("unexpected launch")),
    /Expected explicit --auto-promote/);
});

const blockedChangeId = "rotation-blocked-0123456789abcdefghjkmnpqrs";
const unshippedDependency = "rotation-prerequisite-0123456789abcdefghjkmnpqrs";

for (const { label, blocked, reason } of [
  {
    label: "an empty next lane",
    reason: "wave-plan found an empty next/ lane.",
  },
  {
    label: "an all-blocked next lane",
    blocked: true,
    reason: `wave-plan found a blocked next/ lane (1 excluded): wiki/${blockedChangeId}: ${blockedChangeId} depends on ${unshippedDependency} (frontmatter depends_on); no verified shipped brief`,
  },
]) {
  test(`real wave-plan rejects ${label} before creating artifacts or running pane commands`, () => {
    withTempDir((dir) => {
      const wikiRoot = path.join(dir, "wiki");
      const recordsRoot = path.join(dir, "records");
      const wave = "wave-invalid-rotation";
      const git = initRotationVault(wikiRoot);
      const nextLane = path.join(wikiRoot, "projects", "wiki", "briefs", "next");
      mkdirSync(nextLane, { recursive: true });
      if (blocked) {
        writeFileSync(path.join(nextLane, `${blockedChangeId}.md`), [
          "---", "title: Rotation Blocked", "type: brief", "project: wiki", "slug: rotation-blocked",
          `change_id: ${blockedChangeId}`, "lane: next", "status: brief", `depends_on: ${unshippedDependency}`,
          "scope_paths: scripts/wiki.mjs", "---", "",
        ].join("\n"));
        git("add", "projects/wiki/briefs/next");
        git("-c", "user.name=Test", "-c", "user.email=t@example.com", "commit", "-m", "add blocked brief");
      }
      const commands = [];
      const result = executeRotation({
        project: "wiki",
        wave,
        recordsRoot,
        wikiRoot,
        deadline: new Date(Date.now() + 3600_000).toISOString(),
        wavesRemaining: 2,
      }, (command, args, runnerOptions) => {
        commands.push(command);
        if (command === "git" || command === process.execPath) {
          return spawnSync(command, args, { ...runnerOptions, encoding: "utf8" });
        }
        return { status: 1 };
      });
      assert.deepEqual(result, { ok: false, safeToRetirePredecessor: false, reason });
      assert.deepEqual(commands, ["git", process.execPath, process.execPath]);
      assert.equal(existsSync(recordsRoot), false, "rotation must leave no artifact directory or partial files");
    });
  });
}

const failedCommandCases = [
  { command: "git status", reason: "Failed to inspect wiki Git status", fallback: "unknown error", fallbackToStdout: false },
  { command: "git worktree", reason: "Failed to inspect product worktrees", fallback: "unknown error", fallbackToStdout: false },
  { command: "wave-plan --json", reason: "wave-plan --emit-rotation failed" },
  { command: "wave-plan --pointer", reason: "wave-plan --emit-rotation --pointer failed" },
  { command: "orca create", reason: "Failed to open new visible Orca pane" },
  { command: "orca split", reason: "Failed to open new visible Orca pane" },
  { command: "herdr send-text", reason: "Failed to send launch command to Herdr pane new" },
];

for (const { command, reason, fallback = "", fallbackToStdout = true } of failedCommandCases) {
  test(`${command} fails closed with Buffer, empty, or missing output`, () => {
    const stdout = Buffer.from("  stdout detail\r\n");
    const stdoutDiagnostic = fallbackToStdout ? "stdout detail" : fallback;
    for (const [failure, diagnostic] of [
      [{ status: 1 }, fallback],
      [{ status: 1, stdout: "", stderr: " \r\n" }, fallback],
      [{ status: 1, stdout, stderr: Buffer.from("  stderr detail\r\n") }, "stderr detail"],
      [{ status: 1, stdout, stderr: Buffer.alloc(0) }, stdoutDiagnostic],
      [{ status: 1, stdout }, stdoutDiagnostic],
    ]) {
      withTempDir((dir) => {
        const [adapter, action] = command.split(" ");
        const paneAdapter = adapter === "herdr" ? "herdr" : "orca";
        const launchAction = adapter === "orca" && action === "split" ? "split" : "create";
        const steps = [
          ["git status", { status: 0 }],
          ["git status", { status: 0, stdout: Buffer.alloc(0) }],
          ["git worktree", { status: 0, stdout: Buffer.from("worktree /repo\r\n") }],
          ["wave-plan --json", { status: 0, stdout: Buffer.from(rotationPlan) }],
          ["wave-plan --pointer", { status: 0, stdout: Buffer.from("  Supervise wiki from rotation-prompt.md\n") }],
          ...(paneAdapter === "herdr"
            ? [["herdr split", { status: 0, stdout: Buffer.from("  new\r\n") }], ["herdr send-text"]]
            : [[`orca ${launchAction}`]]),
        ];
        let failed = false;
        const result = executeRotation({
          adapter: paneAdapter,
          layout: launchAction,
          currentTerminal: "current",
          project: "wiki",
          wave: "wave-failure",
          recordsRoot: dir,
          wikiRoot: dir,
          repoRoot: path.join(dir, "product"),
          deadline: new Date(Date.now() + 3600_000).toISOString(),
          wavesRemaining: 2,
        }, (executable, args) => {
          assert.equal(failed, false, `Unexpected command after failure: ${executable} ${args.join(" ")}`);
          const [expected, success] = steps.shift() ?? [];
          const actual = executable === "git"
            ? `git ${args.includes("status") ? "status" : args[2]}`
            : executable === process.execPath
              ? `${args[1]} ${args.at(-1)}`
              : `${executable} ${args[1]}`;
          assert.equal(actual, expected);
          if (actual === "herdr send-text") assert.equal(args[2], "new");
          failed = actual === command;
          return failed ? failure : success;
        });
        assert.equal(failed, true);
        assert.equal(result.ok, false);
        assert.equal(result.safeToRetirePredecessor, false);
        assert.equal(result.reason, diagnostic ? `${reason}: ${diagnostic}` : reason);
      });
    }
  });
}

test("Herdr startup verification closes stale panes after a later active-turn read", () => {
  const { result, paneCommands } = runStartupPolls("herdr", (elapsed) => ({
    status: 0,
    stdout: elapsed >= 100 ? "Working on the wave" : "PS C:\\>",
    stderr: "",
  }));
  assert.equal(result.ok, true);
  assert.equal(result.safeToRetirePredecessor, true);
  assert.deepEqual(result.closedStaleHandles, ["stale"]);
  assert.deepEqual(paneCommands.filter(([kind, action]) => kind === "pane" && ["read", "list", "close"].includes(action)), [
    ["pane", "read", "new"],
    ["pane", "read", "new"],
    ["pane", "list", "--json"],
    ["pane", "close", "stale"],
  ]);
});

for (const adapter of ["herdr", "orca"]) {
  test(`${adapter} timeout fails closed and reports the last non-zero read stderr`, () => {
    const reads = [];
    const { result, paneCommands } = runStartupPolls(adapter, (elapsed, timeoutMs) => {
      reads.push([elapsed, timeoutMs]);
      if (elapsed === 200) return { status: 0, stdout: "Idle", stderr: "successful read warning" };
      const stderr = elapsed === 0
        ? "earlier read failure"
        : " \r\n transport\t  unavailable \n " + "x".repeat(300) + " diagnostic tail ";
      return { status: 1, stdout: "Working", stderr };
    });
    assert.deepEqual(reads, [[0, 250], [100, 150], [200, 50]]);
    assert.equal(result.ok, false);
    assert.equal(result.safeToRetirePredecessor, false);
    assert.deepEqual(result.closedStaleHandles, []);
    assert.ok(paneCommands.every(([, action]) => !["list", "close", "switch"].includes(action)));
    assert.match(result.reason, /Last pane read stderr: transport unavailable x+…$/);
    assert.doesNotMatch(result.reason, /earlier read failure|successful read warning|diagnostic tail/);
    assert.equal(result.reason.split("Last pane read stderr: ")[1].length, 240);
  });
}

test("startup timeout reports normalized Buffer stderr", () => {
  const { result, paneCommands } = runStartupPolls("herdr", () => ({
    status: 1,
    stdout: "Working",
    stderr: Buffer.from(" \n transport\t unavailable \r\n"),
  }));
  assert.equal(result.ok, false);
  assert.equal(result.safeToRetirePredecessor, false);
  assert.deepEqual(result.closedStaleHandles, []);
  assert.ok(paneCommands.every(([, action]) => !["list", "close"].includes(action)));
  assert.match(result.reason, /Last pane read stderr: transport unavailable$/);
});

test("startup timeout retains the last diagnostic across empty failed reads", () => {
  const polls = [];
  const { result, paneCommands } = runStartupPolls("herdr", (elapsed) => {
    polls.push(elapsed);
    const stderr = elapsed === 0 ? "initial read failure" : "";
    return { status: 1, stdout: "Working", stderr };
  });
  assert.deepEqual(polls, [0, 100, 200]);
  assert.equal(result.ok, false);
  assert.equal(result.safeToRetirePredecessor, false);
  assert.ok(paneCommands.every(([, action]) => action !== "close"));
  assert.match(result.reason, /Last pane read stderr: initial read failure$/);
});

test("an active-turn read completing after the deadline fails closed", () => {
  const reads = [];
  const { result, paneCommands } = runStartupPolls("herdr", (elapsed, timeoutMs, advanceTime) => {
    reads.push([elapsed, timeoutMs]);
    advanceTime(timeoutMs + 1);
    return { status: 0, stdout: "Working on the wave", stderr: "" };
  });
  assert.deepEqual(reads, [[0, 250]]);
  assert.equal(result.ok, false);
  assert.equal(result.safeToRetirePredecessor, false);
  assert.deepEqual(result.closedStaleHandles, []);
  assert.ok(paneCommands.every(([, action]) => !["list", "close"].includes(action)));
});
