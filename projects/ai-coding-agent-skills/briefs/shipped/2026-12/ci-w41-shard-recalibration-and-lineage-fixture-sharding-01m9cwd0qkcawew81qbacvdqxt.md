---
title: Change Brief — CI Wave 41 Shard Recalibration and Lineage Fixture Sharding
type: brief
project: ai-coding-agent-skills
slug: ci-w41-shard-recalibration-and-lineage-fixture-sharding
change_id: ci-w41-shard-recalibration-and-lineage-fixture-sharding-01m9cwd0qkcawew81qbacvdqxt
github_issue: 430
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/item55-pr-fix-lineage-goal-first.test.mjs, tests/delivery-operations-briefs.test.mjs
scope_specs: native-test-scheduling
next_action: Driver implementing Wave 41 shard recalibration, lineage fixture sharding, and briefs re-measurement (#430)
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 9f2c9d3b55aef4adcbb064d8696ed2e2f93dadfe
receipt_sha256: none
prs: "433, 434"
summary: "Recalibrated all 75 win32/darwin shard weights from PR #428 timings, re-measured Goal-First lineage (-65s Win32 to 91.0s) and Briefs fixtures, enforced Wave 39-41 tail constraints, and dropped macOS peak to 3m37s (PR #433, archive PR #434)"
---

# Change Brief: CI Wave 41 Shard Recalibration and Lineage Fixture Sharding

## Goal

Cut native Windows CI peak latency further from Wave 41 PR `#428` (`run 48253465215`, `windows-latest (8/8)` at `4m17s` and `windows-latest (6/8)` at `4m01s`, while `macos-latest (1/4)` hit `3m45s` vs `(4/4)` at `1m42s`) by fixture-sharding the #1 remaining Win32 tail (`item55-pr-fix-lineage-goal-first.test.mjs`, `156.0s`), recalibrating all 75 `win32` and 75 `darwin` weights from real PR `#428` timings, and closing all Wave 41-A Claude Opus 5.5 R1 low advisories (`061aa2c6`):

1. **Fixture-shard `tests/item55-pr-fix-lineage-goal-first.test.mjs` (`tests/item55-pr-fix-lineage-goal-first.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `specs/native-test-scheduling/spec.md`):**
   - On Wave 41 PR `#428` (`run 48253465215`), `item55-pr-fix-lineage-goal-first.test.mjs` is the single slowest Windows test (`156.0s`, containing 4 independent top-level `test(...)` cases).
   - Add weighted fixture sharding for `tests/item55-pr-fix-lineage-goal-first.test.mjs` (measuring real per-test durations in `tests/fixture-durations.json`, preserving standalone `node --test tests/item55-pr-fix-lineage-goal-first.test.mjs` full execution, and capping to 2 workers on low-CPU Linux runners while running up to 3–4 workers on native `win32`/`darwin`).

2. **Re-measure `delivery-operations-briefs.test.mjs` fixture durations (Wave 41-A Claude R1 Low #1):**
   - Close Wave 41-A Claude R1 Low #1 (`tests/fixture-durations.json`, `tests/fixture-shards.json`): moving the forged-event block into the expired/lost-ack fixture shifted real runtime without re-measuring the updated fixture (`delivery-operations-briefs.test.mjs` measured `119.1s` on Win32 in PR `#428`, above the `92.8s` Wave 40 span). Re-measure every `delivery-operations-briefs` fixture cleanly and update `tests/fixture-durations.json` and `tests/fixture-shards.json` so worker estimates match measured durations accurately.

3. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 41 PR `#428` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w41/w41-pr428-timings.json`, run `48253465215`):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms increments, citing PR `#428` run `48253465215`, factoring in the fixture-sharded `item55-pr-fix-lineage-goal-first.test.mjs` estimate) to rebalance `windows-latest (8/8)` (`4m17s`) / `(6/8)` (`4m01s`) against `(1/8)` (`2m26s`) / `(5/8)` (`2m41s`) and `macos-latest (1/4)` (`3m45s`) against `(4/4)` (`1m42s`), targeting `<= ~3m30s` Windows and `<= ~3m15s` macOS.

4. **Harden cohort assertions & honest modeled-vs-hosted spec wording (Wave 41-A Claude R1 Low #2/#3):**
   - Keep `native-test-scheduling` spec wording explicit and honest about modeled shard budgets vs. hosted runner wall-time verification, and assert explicit Wave 41 heavy-tail cohort separations and weight-floor sanity checks in `tests/test-shard.test.mjs`.

## Problem Statement

Observed in Wave 41 PR `#428` (`48253465215`) and Claude Opus 5.5 R1 review (`061aa2c6`):
- Wave 41 cut peak Windows `4m49s -> 4m17s`, peak macOS `4m41s -> 3m45s`, and Ubuntu `2m57s -> 2m40s`, isolating `protected-finish.test.mjs` down to `90.9s`.
- Remaining spread is wide (`windows-latest (8/8)` `257s` vs `(1/8)` `146s`; `macos-latest (1/4)` `225s` vs `(4/4)` `102s`), `item55-pr-fix-lineage-goal-first.test.mjs` (`156.0s`) is now the #1 Win32 tail, and `delivery-operations-briefs.test.mjs` fixture durations need re-measurement after the Wave 41 forgery-coverage move.

## Scope

1. Weighted fixture sharding for `tests/item55-pr-fix-lineage-goal-first.test.mjs` (`tests/item55-pr-fix-lineage-goal-first.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`).
2. Re-measured `tests/delivery-operations-briefs.test.mjs` durations in `tests/fixture-durations.json` and `tests/fixture-shards.json`.
3. Measured Wave 41 PR `#428` (`48253465215`) `win32` & `darwin` recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 42 brief `worktree-copy-normative-spec-and-cleanup-failure-coverage-01m9cwd0w8tx1dpm8bk97y3jw1`).
- Standalone `node --test <file>` continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `tests/item55-pr-fix-lineage-goal-first.test.mjs` is fixture-sharded with verified standalone parity, `delivery-operations-briefs.test.mjs` durations are re-measured, `scripts/shard-weights.json` reflects measured Wave 41 PR `#428` (`48253465215`) 75-file `win32` & `darwin` timings, and all targeted + candidate gates pass.
