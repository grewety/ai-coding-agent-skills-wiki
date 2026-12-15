---
title: Change Brief — CI Wave 35 Shard Recalibration, Fixture Expansion, and Windows CSC Retry
type: brief
project: ai-coding-agent-skills
slug: ci-w35-shard-recalibration-fixture-expansion-and-csc-retry
change_id: ci-w35-shard-recalibration-fixture-expansion-and-csc-retry-01m9c5cc33capxsnstcs6j91qr
github_issue: 400
prs: "403, 404"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: cf7429e2951706d6b38f7e19eb19cae98ff1bc9f
next_action: "Waiting for PR #403 CI and Aikido checks to settle before squash-merge and combined archive PR"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/review-direct-fixture.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: a252b7a63c1cea76734dbd86a771feeb42a646f8
receipt_sha256: none
summary: "Recalibrated win32/darwin shard weights from Wave 35 PR #398 (Windows max 240s->229s, goal-first macOS 142.4s->58.0s, protected-finish 159.8s->121.7s Win32 / 115.4s->72.0s macOS), expanded fixture shards, calibrated macOS/Linux review-incremental fixtures, and added EBUSY rename recovery + resilient pre-warm retry/fallback (PR #403, archive PR #404)."
---

# Change Brief: CI Wave 35 Shard Recalibration, Fixture Expansion, and Windows CSC Retry

## Goal

Push native 13-job PR CI wall time from `4m14s` max (`2m26s-4m00s` Windows, `2m56s-4m14s` macOS on Wave 35 PR `#398` run `48198929146`) down toward `~3m15s` across all 13 runners and close all actionable Wave 35-A Claude Opus 5.5 R1 low advisories:

1. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 35 PR `#398` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w35/w35-pr398-timings.json`, run `48198929146`):**
   - Wave 35 PR `#398` beat both the `270s` job target and `300s` matrix target across all 13 jobs (`<= 254s` max, zero `csc.exe` flakes!), and shifted per-file runtimes substantially: `delivery-operations-briefs` dropped from `169.5s` to `104.2s` (Win32), `delivery-operations` dropped from `172.4s` to `<104s` (Win32), `item55-pr-fix-lineage-goal-first` dropped from `251.0s` to `139.7s` (Win32), and `review-incremental` dropped from `164.1s` to `102.2s` (macOS).
   - Update `win32` and `darwin` entries in `scripts/shard-weights.json` (100ms increments, citing Wave 35 run `48198929146` in `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec) and refine hotspot separation + balance guards so `win32/8` (`2m26s-4m00s` skew -> tight) and `darwin/4` (`2m56s-4m14s` skew -> tight) converge cleanly.

2. **Expand fixture shard counts & recalibrate per-fixture durations for the new top CI bottlenecks (`tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`):**
   - On PR `#398`, `item55-pr-fix-lineage-goal-first.test.mjs` (`142.4s` #1 slowest macOS, `139.7s` Win32) still uses only `2` skewed fixture shards (`[9546, 5689]`), `item55-pr-fix-lineage-task-guided.test.mjs` (`123.7s` Win32) uses only `2` fixture shards, and `protected-finish.test.mjs` (`159.8s` #1 slowest Win32, `115.4s` #2 macOS) uses `3` fixture shards.
   - Expand `shardCounts` in `tests/test-shards.mjs` (e.g., `item55-pr-fix-lineage-goal-first.test.mjs` `2 -> 3` or `4`, `item55-pr-fix-lineage-task-guided.test.mjs` `2 -> 3`, `protected-finish.test.mjs` `3 -> 4`) and recalibrate their entries in `tests/fixture-durations.json` and `tests/fixture-shards.json`.
   - Close Wave 35-A Claude R1 Low #5: add calibrated non-100ms estimates in `tests/fixture-durations.json` for `review-incremental.test.mjs`'s macOS/Linux-only (`pinned agy fallback` / `mixed primary`) tests so macOS fixture workers balance evenly instead of falling back to 100ms defaults.

3. **Harden Windows `csc.exe` fixture pre-warm and concurrent rename recovery (`tests/review-direct-fixture.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`):**
   - Close Wave 35-A Claude R1 Low #1: add `EBUSY` (`ERROR_SHARING_VIOLATION` mapped by libuv when another process holds the target `.exe` open) to the accepted concurrent atomic-rename recovery error codes alongside `EEXIST`, `EPERM`, and `EACCES` in `tests/review-direct-fixture.mjs`, with a focused unit test in `tests/test-shard.test.mjs`.
   - Close Wave 35-A Claude R1 Low #2: add a bounded retry (1 retry) or graceful warning-and-continue fallback on parent pre-warm failure in `tests/test-shards.mjs` so a single transient Windows `csc.exe`/Defender hiccup never aborts an entire Windows shard before any worker starts (falling back cleanly to per-test compilation for only the tests that need it), with unit coverage in `tests/test-shard.test.mjs`.

## Problem Statement

Observed in Wave 35 PR `#398` (`48198929146`) and Claude Opus 5.5 R1 review (`a437418`):
- Post-Wave-35 file durations shifted dramatically, leaving `1m34s` Windows skew (`2m26s-4m00s`) and `1m18s` macOS skew (`2m56s-4m14s`) under Wave 34 weights.
- `item55-pr-fix-lineage-goal-first.test.mjs` (`2` skewed fixture shards) and `protected-finish.test.mjs` (`3` fixture shards) are now the #1 slowest suites on macOS and Windows respectively, and `review-incremental.test.mjs`'s 9 Windows-skipped tests lack calibrated entries in `tests/fixture-durations.json`.
- `tests/review-direct-fixture.mjs` does not recover from `EBUSY` on Windows `MoveFileEx` sharing violations, and `tests/test-shards.mjs` parent pre-warm makes a single unretried compile attempt that would abort the whole shard on a transient hiccup.

## Scope

1. Wave 35 PR `#398` (`48198929146`) `win32` & `darwin` weight recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec.
2. Expanded fixture shard counts and recalibrated `tests/fixture-durations.json` / `tests/fixture-shards.json` for `item55-pr-fix-lineage-goal-first.test.mjs`, `item55-pr-fix-lineage-task-guided.test.mjs`, `protected-finish.test.mjs`, and `review-incremental.test.mjs` (macOS/Linux fixtures).
3. `EBUSY` concurrent rename recovery in `tests/review-direct-fixture.mjs` + bounded retry/graceful fallback for parent pre-warm in `tests/test-shards.mjs` + unit tests in `tests/test-shard.test.mjs`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 36 brief `cli-help-dash-edge-cases-and-readonly-review-json-diagnostic-01m9c5cc51yqp404g0n646b0fx`).
- Standalone `node --test <file>` execution continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/verify-pages-parity.mjs`, `tests/pages-parity.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `scripts/shard-weights.json` reflects PR `#398` (`48198929146`) timings with tight `win32/8` and `darwin/4` balance, top fixture-sharded suites have expanded balanced shard counts and calibrated macOS/Windows durations, `review-direct-fixture.mjs` handles `EBUSY` and `test-shards.mjs` handles transient pre-warm failures resiliently, and all targeted + candidate gates pass.
