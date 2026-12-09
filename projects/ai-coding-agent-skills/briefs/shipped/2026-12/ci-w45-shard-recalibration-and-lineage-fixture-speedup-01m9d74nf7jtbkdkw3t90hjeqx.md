---
title: Change Brief — CI Wave 45 Shard Recalibration and Lineage Fixture Speedup
type: brief
project: ai-coding-agent-skills
slug: ci-w45-shard-recalibration-and-lineage-fixture-speedup
change_id: ci-w45-shard-recalibration-and-lineage-fixture-speedup-01m9d74nf7jtbkdkw3t90hjeqx
github_issue: 450
lane: shipped
status: shipped
stage: pr-checks
prs: "453, 454"
worktree_head: d543d4e4cfe3e79e760c55b784b2ea3157eef059
next_action: "Watching PR #453 CI checks"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/item55-pr-fix-lineage-fixture.mjs, tests/item55-pr-fix-lineage-task-guided.test.mjs, tests/item55-pr-fix-lineage-goal-first.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: b90dd90bc011f6dbdce906d4a8aadb88652de50f
receipt_sha256: none
summary: "Wave 46 shipped W46-C wiki normalizeNativePath ENOENT guard & clean-flag proof (0b362c9, 80/80 dual-CWD tests, 31s Claude R1), W46-B worktree regular-file rejection & teardown (PR #452 at bc3e89e, 13/13 green after 1 empty-steps macOS runner outage rerun, 40s Claude R1), W46-A Wave 45 shard recalibration & lineage fixture speedup (PR #453 at b90dd90, 13/13 green in 5m08s 0 flakes, Windows peak 4m21s->3m55s -26s, macOS peak 4m57s->4m37s -20s, lineage-task-guided 155.6s->117.1s Win32 -38.5s, 1m52s Claude R1), combined archive PR #454 (4f7286c, 23s CI, 0-finding 34s Claude closure), 4-profile sync, Verify skills (48296591447), Publish skills (48296591534, build 3m47s + deploy 10s), and 181/181 live Pages parity."
---

# Change Brief: CI Wave 45 Shard Recalibration and Lineage Fixture Speedup

## Goal

Break the #1 remaining Windows CI single-file floor revealed by Wave 45 PR `#448` (`run 48283298685`, where `tests/run-readonly-review.test.mjs` plunged `78.0s -> 48.6s` Win32 and exited the top 10, leaving `tests/item55-pr-fix-lineage-task-guided.test.mjs` at `155.6s` Win32 / `76.2s` macOS and `tests/item55-pr-fix-lineage-goal-first.test.mjs` at `110.1s` Win32 / `96.2s` macOS as the dominant shard floor) and close all three Wave 45-A Claude Opus 5.5 R1 + archive closure low advisories (`7875c148` / `42be163e`):

1. **Speed up and rebalance the `item55-pr-fix-lineage` fixture & suites (`tests/item55-pr-fix-lineage-fixture.mjs`, `tests/item55-pr-fix-lineage-task-guided.test.mjs`, `tests/item55-pr-fix-lineage-goal-first.test.mjs`):**
   - Today `tests/fixture-shards.json` shows a 3:1 worker imbalance on `item55-pr-fix-lineage-task-guided.test.mjs` (`[184.6s, 154.1s, 108.6s, 63.6s]`) and 2:1 on `item55-pr-fix-lineage-goal-first.test.mjs` (`[146.4s, 126.0s, 92.8s, 77.3s]`), because `exerciseLineage` rebuilds the entire multi-step Git/worktree/gate/review lineage from scratch per test case and packs receipt/remediation assertions into a single `184.6s` case.
   - Profile and optimize `tests/item55-pr-fix-lineage-fixture.mjs` (and/or split the slowest receipt/readiness/remediation assertions into smaller balanced top-level cases while preserving 100% assertion coverage and standalone `node --test` parity), re-measure per-case durations in `tests/fixture-durations.json`, and recompute balanced worker loads in `tests/fixture-shards.json` so the modeled `item55-pr-fix-lineage-task-guided.test.mjs` peak drops well below `150s` on Windows.

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from live Wave 45 PR `#448` timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w45/w45-pr448-timings.json`, `run 48283298685`):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms ceiling increments citing PR `#448` run `48283298685`, reflecting the newly measured `run-readonly-review.test.mjs` spans `48,634 ms` Win32 / `52,592 ms` macOS and the newly measured/projected `item55-pr-fix-lineage-*` spans) to tighten Windows (`2m03s-4m21s`) and macOS (`3m40s-4m57s`) shard balance.

3. **Close all three Wave 45-A Claude Opus 5.5 R1 + archive closure low advisories (`7875c148` / `42be163e`):**
   - **Low #1 (`tests/test-shard.test.mjs:162`):** Eliminate the `0.49%` (`184.1s / 185s`) headroom squeeze on the `win32/8` wall-time limit by breaking the lineage single-file floor and restoring healthy headroom.
   - **Low #2 (`tests/test-shard.test.mjs:257`):** Add a concise provenance comment above `previousMax = 71_788` tying it to the retired `'candidate report distinguishes empty, non-object, and invalid JSON'` duration.
   - **Low #3 (`specs/native-test-scheduling/spec.md:169`):** Update `'Credit the hosted performance target'` from stale Wave 43 calibration figures (`~225s Windows / ~210s macOS`) to the Wave 45 calibration baseline so all scenarios in `specs/native-test-scheduling/spec.md` stay aligned.

## Problem Statement

Observed in Wave 45 PR `#448` (`run 48283298685`, `w45-pr448-timings.json`) and Claude Opus 5.5 R1 + archive reviews (`7875c148`, `42be163e`):
- `run-readonly-review.test.mjs` dropped to `48.6s` Win32 / `52.6s` macOS (exiting the top 10), leaving `item55-pr-fix-lineage-task-guided.test.mjs` (`155.6s` Win32, `184.6s` worker-0 load in `fixture-shards.json`) as the #1 single-file Windows floor.
- The `win32/8` replay bound (`185,000 ms`) had only `900 ms` (`0.49%`) headroom against the `184,100 ms` Task-Guided lineage weight.
- `tests/test-shard.test.mjs:257` hardcoded `previousMax = 71_788` without a provenance comment, and `'Credit the hosted performance target'` in `specs/native-test-scheduling/spec.md` still cited Wave 43 calibration figures.

## Scope

1. Optimize/split the slowest `item55-pr-fix-lineage` fixture/cases across `tests/item55-pr-fix-lineage-fixture.mjs`, `tests/item55-pr-fix-lineage-task-guided.test.mjs`, and `tests/item55-pr-fix-lineage-goal-first.test.mjs`, updating `tests/fixture-durations.json`, `tests/fixture-shards.json`, and `tests/test-shards.mjs` as needed.
2. Recalibrate all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` from measured Wave 45 PR `#448` (`run 48283298685`) timings and update `scripts/test-shard.mjs` and `tests/test-shard.test.mjs` (closing Low #1 and #2).
3. Update `specs/native-test-scheduling/spec.md` coherently with Wave 45 calibration data and updated hosted performance target wording (closing Low #3).

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 46 brief `worktree-copy-cleanup-file-substitution-and-teardown-coverage-01m9d74nhj85np6fjm7v2tbs9p`).
- Standalone `node --test tests/item55-pr-fix-lineage-task-guided.test.mjs tests/item55-pr-fix-lineage-goal-first.test.mjs` continues to pass 100% of assertions with zero coverage loss.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `item55-pr-fix-lineage-task-guided.test.mjs` and `item55-pr-fix-lineage-goal-first.test.mjs` worker loads are substantially faster and rebalanced in `tests/fixture-durations.json` and `tests/fixture-shards.json`, all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` reflect PR `#448` (`run 48283298685`), all 3 Wave 45-A low advisories are closed, and all targeted + candidate gates pass.
