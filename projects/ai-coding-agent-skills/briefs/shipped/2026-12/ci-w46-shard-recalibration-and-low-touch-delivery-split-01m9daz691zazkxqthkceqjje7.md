---
title: Change Brief — CI Wave 46 Shard Recalibration and Low-Touch Delivery Split
type: brief
project: ai-coding-agent-skills
slug: ci-w46-shard-recalibration-and-low-touch-delivery-split
change_id: ci-w46-shard-recalibration-and-low-touch-delivery-split-01m9daz691zazkxqthkceqjje7
github_issue: 455
lane: shipped
status: shipped
stage: pr-checks
prs: "458, 459"
worktree_head: 6fc7168fe08996d99b3ccf0a32d07a4b6dcb72f8
next_action: "Watching PR #458 CI checks (W47-A)"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/low-touch-delivery.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: b4b92274
receipt_sha256: none
summary: "Split nested Low-Touch Delivery seal subtest dropping 4-worker peak 7433ms to 4262ms and hosted Win32 span 167.2s to 104.7s (-62.5s), recalibrated all 75 win32 and 75 darwin weights from PR #453 cutting macOS CI peak 4m37s to 3m43s (-54s), and restored 9.44% darwin/4 headroom (PR #458 merged at b4b92274, 13/13 green 7m28s, Claude R1 approve, archived in PR #459 at d8486ee1, 181/181 live Pages parity)"
---

# Change Brief: CI Wave 46 Shard Recalibration and Low-Touch Delivery Split

## Goal

Break the #1 remaining Windows CI single-file floor revealed by Wave 46 PR `#453` (`run 48295065248`, where `item55-pr-fix-lineage-task-guided.test.mjs` plunged `155.6s -> 117.1s` Win32 (`-38.5s`, #1 -> #5) and Windows peak dropped `4m21s -> 3m55s` (`-26s`), leaving `tests/low-touch-delivery.test.mjs` at `167.2s` Win32 as the #1 single-file floor with a 2:1 fixture imbalance `[7433, 3704, 3652, 3676]`) and close the actionable Wave 46-A Claude Opus 5.5 R1 low advisories (`4e09f169`):

1. **Break the 2:1 worker imbalance in `tests/low-touch-delivery.test.mjs`:**
   - Today `tests/fixture-shards.json` shows `low-touch-delivery.test.mjs` at `[7433, 3704, 3652, 3676]` because `test("candidate export includes custom artifacts and omits reserved vault preimages and postimages", ...)` (`7,433 ms`) nests `await t.test("configured reviewer requires an independent seal before offline or live admission", ...)` (`3,577 ms`) inside it, pinning Worker 0 at 2.0x workers 1–3.
   - Promote that nested subtest into an independent top-level `test(...)` case (and share setup helpers cleanly if needed) while preserving 100% assertion coverage and standalone `node --test tests/low-touch-delivery.test.mjs` parity.
   - Re-measure per-case durations for the split cases in `tests/fixture-durations.json` and recompute balanced 4-worker loads in `tests/fixture-shards.json` (updating `tests/test-shards.mjs` as needed) so the 4-worker peak drops from `7,433 ms` to `~4,650 ms` (~1.02x balance).

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from live Wave 46 PR `#453` timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w46/w46-pr453-timings.json`, `run 48295065248`):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms ceiling increments citing PR `#453` run `48295065248`), replacing the locally-projected lineage weights with their real hosted PR `#453` spans (`117,140 ms` / `86,705 ms` Win32, `76,970 ms` / `85,989 ms` macOS — directly closing Wave 46-A Claude R1 Low #3) and projecting the newly balanced `low-touch-delivery.test.mjs` span proportionally from its 4-worker peak reduction.

3. **Restore healthy `darwin/4` replay headroom (`tests/test-shard.test.mjs`, Wave 46-A Claude R1 Low #2) & align `specs/native-test-scheduling/spec.md`:**
   - Wave 46-A's `darwin/4` modeled peak (`164.6s / 170s`) left only `3.2%` headroom. With PR `#453` measured macOS spans (`protected-finish` dropped `126.0s -> 99.6s`), recalibrate `darwin/4` and `darwin/2` bounds in `tests/test-shard.test.mjs` with healthy (`>= 8%`) headroom and update `specs/native-test-scheduling/spec.md` coherently (recording Wave 46 calibration data, hosted lineage verification, and the `low-touch-delivery.test.mjs` top-level case split).

## Problem Statement

Observed in Wave 46 PR `#453` (`run 48295065248`, `w46-pr453-timings.json`) and Claude Opus 5.5 R1 review (`4e09f169`):
- `low-touch-delivery.test.mjs` (`167.2s` Win32) is now the #1 single-file Windows floor, caused by a nested `3,577 ms` `t.test(...)` inside the `7,433 ms` `candidate export` top-level case creating a 2:1 worker imbalance `[7433, 3704, 3652, 3676]`.
- `scripts/shard-weights.json` currently carries locally-projected lineage weights that should be confirmed and replaced by the real hosted PR `#453` spans (Low #3).
- `tests/test-shard.test.mjs` `darwin/4` replay had only `3.2%` headroom (`164.6s / 170s`, Low #2).

## Scope

1. Promote the nested `configured reviewer requires an independent seal before offline or live admission` subtest in `tests/low-touch-delivery.test.mjs` to an independent top-level `test(...)`, updating `tests/fixture-durations.json`, `tests/fixture-shards.json`, and `tests/test-shards.mjs` as needed.
2. Recalibrate all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` from measured Wave 46 PR `#453` (`run 48295065248`) timings and update `scripts/test-shard.mjs` and `tests/test-shard.test.mjs` (closing Low #2 and #3).
3. Update `specs/native-test-scheduling/spec.md` coherently with Wave 46 calibration data and `low-touch-delivery.test.mjs` fixture inventory.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 47 brief `worktree-copy-cleanup-teardown-guard-and-stderr-pin-01m9daz6bh26gnka8091ctjcdy`).
- Standalone `node --test tests/low-touch-delivery.test.mjs` continues to pass 100% of assertions with zero coverage loss.
- Do NOT run extra multi-pass `NODE_V8_COVERAGE` profiling loops beyond the required verification gates (keep Driver execution fast and focused).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `low-touch-delivery.test.mjs` worker loads in `tests/fixture-shards.json` drop from `[7433, 3704, 3652, 3676]` to balanced ~4.6s workers, all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` reflect hosted PR `#453` (`run 48295065248`), `darwin/4` replay headroom is restored, and all targeted + candidate gates pass.
