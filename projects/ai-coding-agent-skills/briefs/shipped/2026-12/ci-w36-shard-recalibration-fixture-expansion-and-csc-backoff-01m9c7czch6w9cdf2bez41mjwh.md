---
title: Change Brief — CI Wave 36 Shard Recalibration, Fixture Expansion, and Windows CSC Backoff
type: brief
project: ai-coding-agent-skills
slug: ci-w36-shard-recalibration-fixture-expansion-and-csc-backoff
change_id: ci-w36-shard-recalibration-fixture-expansion-and-csc-backoff-01m9c7czch6w9cdf2bez41mjwh
github_issue: "#405"
prs: "#408"
lane: shipped
status: shipped
stage: pr-checks
next_action: "Watch PR #408 CI and Aikido checks, then squash-merge and run combined Wave 37 archive"
worktree_head: 07e4d7ee757f7ab8f2da8686627d225d534610c7
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 8a42a2b2
receipt_sha256: none
summary: "Recalibrated win32/darwin shard weights from PR #403 (run 48204800572, 100ms predicted spread), expanded 4 fixture-sharded suites 3->4 (openspec-integration Win32 152.3s->58.1s -61.8%, task-guided macOS 150.4s->66.8s -55.6%, Ubuntu 3m29s->3m03s, all macOS files <=96s, 0 flakes), and added bounded injectable retry backoff to prepareWindowsFixtureCache (PR #408, archive PR #409)."
---

# Change Brief: CI Wave 36 Shard Recalibration, Fixture Expansion, and Windows CSC Backoff

## Goal

Push native 13-job PR CI wall time from Wave 36 PR `#403` (`run 48204800572`: Windows `2m13s-3m49s` max `229s`, macOS `2m04s-4m13s` max `253s`, Ubuntu `3m29s`) down toward `~3m00s` across all 13 runners and close all three Wave 36-A Claude Opus 5.5 R1 low advisories (`979d59da`):

1. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 36 PR `#403` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w36/w36-pr403-timings.json`, run `48204800572`):**
   - Wave 36 PR `#403` dropped `item55-pr-fix-lineage-goal-first.test.mjs` macOS from `142.4s` to `58.0s` (`-84.4s` / `-59.3%`), dropped `protected-finish.test.mjs` from `159.8s` -> `121.7s` (Win32) and `115.4s` -> `72.0s` (macOS), and cut Windows max shard time from `240s` -> `229s` (`0` flakes).
   - That shift left `macos-latest (1/4)` at `124s` (`2m04s`) while `macos-latest (3/4)` hit `253s` (`4m13s`) and `windows-latest (2/8)` at `133s` (`2m13s`) while `(8/8)` hit `229s` (`3m49s`).
   - Update `win32` and `darwin` entries in `scripts/shard-weights.json` (100ms increments, citing Wave 36 run `48204800572` in `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec) and refine hotspot separation + balance guards (closing W36-A Claude R1 Low #2 by keeping `darwin/2` historical replay guard clear and explicit).

2. **Expand fixture shard counts for the new #1 CI bottlenecks & preserve proportional host durations (`tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`):**
   - On PR `#403`, `item55-pr-fix-lineage-task-guided.test.mjs` (`150.4s`, #1 slowest macOS) and `item55-pr-fix-lineage-goal-first.test.mjs` (`149.6s`, #3 slowest Win32) each have 4 tests across `3` fixture shards (leaving 1 worker running 2 tests), while `openspec-integration.test.mjs` (`152.3s`, #1 slowest Win32) and `low-touch-delivery.test.mjs` (`150.3s`, #2 slowest Win32) use `3` fixture shards.
   - Expand `shardCounts` in `tests/test-shards.mjs` (`item55-pr-fix-lineage-task-guided.test.mjs` `3 -> 4`, `item55-pr-fix-lineage-goal-first.test.mjs` `3 -> 4`, `openspec-integration.test.mjs` `3 -> 4`, `low-touch-delivery.test.mjs` `3 -> 4`) and recalibrate `tests/fixture-durations.json` and `tests/fixture-shards.json`.
   - Close Wave 36-A Claude R1 Low #1: ensure `tests/fixture-durations.json` preserves proportional Windows/hosted timing ratios (avoiding flattening heavy hosted-Windows tests with fast offline Linux timings where relative weights drift) while keeping all 14 fixture-sharded suites cleanly balanced and disjoint.

3. **Add bounded retry backoff to Windows `csc.exe` parent pre-warm (`tests/test-shards.mjs`, `tests/test-shard.test.mjs`):**
   - Close Wave 36-A Claude R1 Low #3: add a brief bounded retry delay/backoff (e.g., `250ms` default, injectable `retryDelayMs: 0` for fast deterministic unit tests) between the first and second attempt in `prepareWindowsFixtureCache` so transient Windows Defender AV scans or file locks have time to clear before the retry, with unit coverage in `tests/test-shard.test.mjs`.

## Problem Statement

Observed in Wave 36 PR `#403` (`48204800572`) and Claude Opus 5.5 R1 review (`979d59da`):
- Post-Wave-36 macOS and Windows file runtimes shifted significantly (`macos-latest` `2m04s-4m13s`, `windows-latest` `2m13s-3m49s`), leaving `>2m` macOS skew and `>1m30s` Windows skew.
- `item55-pr-fix-lineage-task-guided.test.mjs` (`150.4s` #1 macOS), `openspec-integration.test.mjs` (`152.3s` #1 Win32), and `low-touch-delivery.test.mjs` (`150.3s` #2 Win32) are all capped at `3` fixture shards.
- `prepareWindowsFixtureCache` retries immediately with zero delay, and offline Ubuntu durations flattened relative hosted-Windows weights on some tests in `tests/fixture-durations.json`.

## Scope

1. Wave 36 PR `#403` (`48204800572`) `win32` & `darwin` weight recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec.
2. Expanded fixture shard counts (`3 -> 4`) and balanced `tests/fixture-durations.json` / `tests/fixture-shards.json` for `item55-pr-fix-lineage-task-guided.test.mjs`, `item55-pr-fix-lineage-goal-first.test.mjs`, `openspec-integration.test.mjs`, and `low-touch-delivery.test.mjs`.
3. Bounded injectable retry backoff in `prepareWindowsFixtureCache` (`tests/test-shards.mjs`) + unit tests in `tests/test-shard.test.mjs`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 37 brief `readonly-review-non-object-diagnostics-and-fenced-spec-clarity-01m9c7czeg4g2srpkd80vcmv41`).
- Standalone `node --test <file>` execution continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `scripts/shard-weights.json` reflects PR `#403` (`48204800572`) timings with tight `win32/8` and `darwin/4` balance, the 4 top fixture-sharded suites use 4 balanced shards with proportional durations, `prepareWindowsFixtureCache` uses bounded injectable backoff on retry, and all targeted + candidate gates pass.
