import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildAgentLaunchCommand,
  checkSessionSize,
  executeRotation,
} from "./session-rotation.mjs";

function withTempDir(fn) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "session-rotation-test-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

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

test("buildAgentLaunchCommand always adds --dangerously-skip-permissions for zero-touch agy and forbids resume/compact", () => {
  const launch = buildAgentLaunchCommand({
    agent: "agy",
    zeroTouch: true,
    pointer: "Supervise wiki from rotation.md",
    wikiRoot: "/tmp/wiki",
  });
  assert.ok(launch.args.includes("--dangerously-skip-permissions"));
  assert.ok(!launch.args.includes("--resume"));
  assert.ok(!launch.args.includes("--continue"));
  assert.ok(!launch.commandString.includes("/compact"));

  const interactive = buildAgentLaunchCommand({
    agent: "agy",
    zeroTouch: false,
    pointer: "Supervise wiki from rotation.md",
    wikiRoot: "/tmp/wiki",
  });
  assert.ok(!interactive.args.includes("--dangerously-skip-permissions"));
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

test("executeRotation verifies live turn startup in new visible Orca pane and fails closed if unverified", () => {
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
          stdout: JSON.stringify({ handover: { schema_version: 1 }, rotation_prompt: "Act as Zero-Touch Wave-Train Supervisor." }),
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

    const failResult = executeRotation(
      {
        project: "wiki",
        wave: "wave-99",
        recordsRoot: dir,
        deadline: future,
        wavesRemaining: 2,
        agent: "agy",
        zeroTouch: true,
      },
      makeRunner("PS C:\\> "),
    );
    assert.equal(failResult.ok, false);
    assert.equal(failResult.safeToRetirePredecessor, false);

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
        return { status: 0, stdout: JSON.stringify({ handover: {}, rotation_prompt: "prompt" }), stderr: "" };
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
