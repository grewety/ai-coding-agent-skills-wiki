---
title: Change Brief — CI Measured Shard Calibration, Windows Flake Closure, and Review Diagnostics
type: brief
project: ai-coding-agent-skills
slug: ci-measured-shard-calibration-and-windows-flake-closure
change_id: ci-measured-shard-calibration-and-windows-flake-closure-01m9ana0whryh8aax38wwz3gaa
github_issue: 340
prs: "342, 343, 344"
lane: shipped
status: shipped
stage: merged-pending-archive
next_action: "Merged as b20eb55; waiting for PR #343 for combined archive"
worktree_head: b20eb55
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/agent-setup.test.mjs, tests/documentation.test.mjs, scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: native-test-scheduling, worktree-readonly-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: f08b393
receipt_sha256: none
summary: "Wave 25 shipped measured CI shard calibration + Windows flake closure + Windows documentation sh fallback + Claude protocol diagnostics (#340, PR #342, b20eb55), openspec-delivery script byte headroom <=41.96KB + openspec-integration spec trim 34,481B + 1.24.7/0.38.7/1.28.7 sync (#341, PR #343, 1f3b1bf), combined archive (#344, f08b393), and wiki Git-inventory fallback diagnostic + shippedIds dedup test (80fb83d)."
---

# Change Brief: CI Measured Shard Calibration, Windows Flake Closure, and Review Diagnostics

## Goal

Use Wave 24's first live `TEST_SHARD_TIMINGS_MS` measurements to pull every Windows and macOS CI shard tightly below `~4m30s`, close the two Windows CI flakes in `tests/agent-setup.test.mjs`, make `tests/documentation.test.mjs` pass cleanly on native Windows PowerShell, guard `printTimings` JSON parsing, and expose credential-free Claude protocol diagnostics on unsuccessful review results:

1. **Measured CI shard calibration (`scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`):**
   - Calibrate `win32` and `darwin` job weights in `scripts/shard-weights.json` directly from the live `TEST_SHARD_TIMINGS_MS` telemetry emitted on Wave 24 PR `#337` (`run 48039067160`) and PR `#338` (`run 48043005806`):
     - On Windows (`6` shards): PR `#338` ran `3m07s–4m46s` on 5 shards while `windows (5/6)` trailed at `6m12s` because `delivery-operations-supervisor.test.mjs` (`250s`) and `item55-pr-fix-lineage-goal-first.test.mjs` (`184s`) co-landed in the same shard alongside `intent-driven-adr.test.mjs` (`72s`), while `windows (4/6)` carried `protected-finish.test.mjs` (`246s`). Update `win32` weights and hotspot separation so the heaviest measured suites spread evenly across all 6 Windows shards (`<= ~4m30s`).
     - On macOS (`3` shards): update `darwin` weights from the measured PR `#337`/`#338` timings (`review-incremental.test.mjs` `211s`, `review-direct-runtime.test.mjs` `129s`, `protected-finish.test.mjs` `128s`, `delivery-runtime.test.mjs` `85s`, `item55-pr-fix-lineage-task-guided.test.mjs` `77s`, `delivery-operations-supervisor.test.mjs` `76s`, `delivery-operations-briefs.test.mjs` `75s`) to keep all 3 macOS shards tightly balanced.
   - Wrap `JSON.parse` / file read in `tests/test-shards.mjs` `printTimings` in a `try/catch` that falls back to `null` on truncated/corrupt timing files so a killed child mid-write never rejects `runTestFiles` (closes W24-A R1 Claude Low #2), with a unit test in `tests/test-shard.test.mjs`.
   - Tighten `openspec/specs/native-test-scheduling/spec.md` via its delta spec: merge the duplicate `Separate the Wave 23 tail suites` scenario into a concrete, testable cohort-separation requirement and restore explicit SHALL-level rejection/inspection wording (closes Wave 24 Archive R1 Claude Lows #1–#2).
2. **Eliminate Windows CI flakes in `tests/agent-setup.test.mjs`:**
   - Retry transient Windows `EBUSY` / `EPERM` directory cleanup errors (`rmSync(..., { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })`) in `setup previews exact bytes, refuses drift and reads back independent role and host pins`.
   - Fix the `child-pid.txt` `ENOENT` race in `Windows shim probe settles the descendant on timeout` so the descendant process deterministically writes `child-pid.txt` before the timeout expires under Windows CI shard CPU load.
3. **Native Windows PowerShell `sh` resolution in `tests/documentation.test.mjs`:**
   - Resolve Git Bash `sh.exe` cleanly on Windows (via `git --exec-path` / standard Git `usr/bin/sh.exe` fallback when `sh` is not on default `PATH`) so `node --test tests/documentation.test.mjs` passes all 28 tests on native Windows PowerShell without manual `PATH` tweaking.
4. **Protocol-level Claude error diagnostics (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Include `is_error`, `stop_reason`, and `terminal_reason` (strictly credential-free protocol fields) in `requireClaudeEvent` diagnostic messages when a Claude result fails validation (preventing opaque `type=result, subtype=success` errors as seen during Wave 24-B R1), with unit test coverage in `tests/run-readonly-review.test.mjs` and matching delta in `worktree-readonly-review`.

## Problem Statement

Observed during Wave 24:
- Live `TEST_SHARD_TIMINGS_MS` on PR `#337` and PR `#338` pinpointed exact heavy Windows/macOS suites (`delivery-operations-supervisor.test.mjs` `250s` + `item55-pr-fix-lineage-goal-first.test.mjs` `184s` pushing `windows (5/6)` to `6m12s`).
- `tests/agent-setup.test.mjs` flaked on PR `#337` `windows-latest (4/6)` with `EBUSY` rmdir cleanup and `child-pid.txt` `ENOENT` under shard concurrency.
- `tests/documentation.test.mjs:942` failed locally on native Windows PowerShell with `spawnSync sh ENOENT`.
- `scripts/run-readonly-review.mjs` threw an opaque `Reviewer reported an unsuccessful result (type=result, subtype=success, rate_limit_info.status=missing)` during W24-B R1 without exposing `is_error`/`stop_reason`/`terminal_reason`.

## Scope

1. Update `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shards.mjs`, and `tests/test-shard.test.mjs`.
2. Harden `tests/agent-setup.test.mjs` and `tests/documentation.test.mjs`.
3. Update `scripts/run-readonly-review.mjs` and `tests/run-readonly-review.test.mjs`.
4. Update OpenSpec deltas for `native-test-scheduling` and `worktree-readonly-review` (keeping all specs `< 37,000 B` pre- and post-archive).

## Hard Invariants

- Never skips or drops any test file across Linux, macOS, or Windows (`union === allTestFiles`, pairwise disjoint, deterministic).
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, every script `< 46,000 B`, and every spec `< 37,000 B` pre- and post-archive.
- Does not touch `skills/**`, `tests/openspec-delivery.test.mjs`, `tests/openspec-integration.test.mjs`, `tests/item55-pr-fix-lineage-*.test.mjs`, or `openspec/specs/openspec-integration` (100% disjoint from sibling Wave 25 brief `openspec-delivery-script-headroom-and-integration-spec-trim-01m9ana0yspts0smbwh0snz4dv`).

## Non-Goals

- Modifying skill packages under `skills/**` or `openspec/specs/openspec-integration/spec.md`.

## Done Looks Like

- `scripts/shard-weights.json` reflects exact Wave 24 measured timings, `printTimings` handles corrupt timing files cleanly, `tests/agent-setup.test.mjs` is flake-free, `tests/documentation.test.mjs` passes 28/28 on native Windows PowerShell, and `run-readonly-review.mjs` reports credential-free `is_error`/`stop_reason`/`terminal_reason` diagnostics.
