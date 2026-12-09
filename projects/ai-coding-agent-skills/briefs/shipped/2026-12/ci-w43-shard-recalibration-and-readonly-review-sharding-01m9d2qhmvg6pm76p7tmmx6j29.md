---
title: Change Brief — CI Wave 43 Shard Recalibration and Readonly Review Sharding
type: brief
project: ai-coding-agent-skills
slug: ci-w43-shard-recalibration-and-readonly-review-sharding
change_id: ci-w43-shard-recalibration-and-readonly-review-sharding-01m9d2qhmvg6pm76p7tmmx6j29
github_issue: "#440"
lane: shipped
status: shipped
stage: implementing
prs: "443, 444"
next_action: Shipped in Wave 44
worktree_head: 0351a747b3319ff3ff038891c65b2d49c6db7dcb
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/run-readonly-review.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: a2926209761468b485469478c60e497fb46de370
receipt_sha256: none
summary: "Wave 44 shipped W44-B worktree rmSync zero-call guard & spec wording (PR #442 at 1d69a1c, 13/13 green 4m54s), W44-C wiki orphan isolation & try/finally hygiene (ed5513a, ship 2ff5795, wiki-check 48276694865 3/3 OS green), W44-A Wave 43 shard recalibration & run-readonly-review fixture sharding (PR #443 at a292620, 13/13 green 4m25s, peak Windows 4m45s->4m08s -37s, peak macOS 5m20s->3m52s -1m28s), combined archive PR #444 (0351a74, 29s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48278318736), and 181/181 live Pages parity."
---

# Change Brief: CI Wave 43 Shard Recalibration and Readonly Review Sharding

## Goal

Cut native Windows and macOS CI peak latency further from Wave 43 PR `#438` (`run 48270187083`, where peak Windows dropped `5m28s -> 4m45s` (`-43s`) and `protected-finish.test.mjs` dropped `189.5s -> 115.5s` (`-74.0s`), while `windows-latest (4/8)/(8/8)/(5/8)` clustered at `4m37s–4m45s` vs `(7/8)` `2m32s`, `macos-latest (3/4)` hit `5m20s` / `(1/4)` `5m10s` vs `(4/4)` `3m53s`, and `tests/run-readonly-review.test.mjs` at `144.9s` #3 Win32 / `109.1s` #3 macOS remains the **only** top-10 heavy test suite not yet fixture-sharded), and close Wave 43-A Claude Opus 5.5 R1 & archive closure low advisories (`82b2eb79`, `1fb758ed`):

1. **Weighted fixture sharding for `tests/run-readonly-review.test.mjs` (`tests/run-readonly-review.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`):**
   - Measure real per-test durations across all 20 independent top-level `test(...)` cases in `tests/run-readonly-review.test.mjs` and record them in `tests/fixture-durations.json`.
   - Wire weighted fixture sharding across `tests/run-readonly-review.test.mjs`, `tests/test-shards.mjs`, and `tests/fixture-shards.json` (preserving standalone `node --test tests/run-readonly-review.test.mjs` full execution of all 20 cases, capping low-CPU Linux runners to 2 workers while allowing up to 4 workers at native `win32`/`darwin` capacity).

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 43 PR `#438` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w43/w43-pr438-timings.json`, run `48270187083`):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms ceiling increments citing PR `#438` run `48270187083`, projecting the newly fixture-sharded `run-readonly-review.test.mjs` worker load) to rebalance Windows (`4/8` `4m45s`, `8/8` `4m38s`, `5/8` `4m37s` vs `7/8` `2m32s`, `6/8` `2m52s`, `3/8` `2m54s`) and macOS (`3/4` `5m20s`, `1/4` `5m10s` vs `4/4` `3m53s`), targeting `<= ~3m45s` Windows and `<= ~3m30s` macOS.
   - Update `scripts/test-shard.mjs` and `tests/test-shard.test.mjs` with updated cohort separation, worker-cap, and recorded-inventory assertions for `run-readonly-review.test.mjs`.

3. **Close Wave 43-A R1 & Archive Closure low advisories in `specs/native-test-scheduling/spec.md` (`82b2eb79`, `1fb758ed`):**
   - Align the requirement title/scope currently named `Duration-weighted Goal-First lineage fixtures` (which covers both Goal-First and Task-Guided PR-fix lineage) cleanly without leaving mismatched heading scope.
   - Update `Explicit measured fixture inventories` so it explicitly covers Task-Guided PR-fix lineage and `run-readonly-review.test.mjs` alongside Briefs, Operator Workflow, incremental review, and Goal-First lineage.
   - Keep the `Credit the hosted performance target` scenario wave-label consistent with its calibration source wave (`Wave 43` from PR `#438` run `48270187083`).

## Problem Statement

Observed in Wave 43 PR `#438` (`48270187083`, `w43-pr438-timings.json`) and Claude Opus 5.5 R1/closure reviews (`82b2eb79`, `1fb758ed`):
- Peak Windows fell `-43s` (`5m28s -> 4m45s`), but `tests/run-readonly-review.test.mjs` (`144.9s` #3 Win32 / `109.1s` #3 macOS, 20 independent tests) is now the sole remaining unsharded top-10 heavy test suite, creating a `2m13s` Windows shard spread and `1m27s` macOS shard spread.
- `openspec/specs/native-test-scheduling/spec.md` has a heading/inventory wording mismatch after Wave 43 added Task-Guided lineage sharding and labeled Wave 42 calibration targets as "Wave 43 targets".

## Scope

1. Measure and wire weighted fixture sharding for `tests/run-readonly-review.test.mjs` (`tests/run-readonly-review.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`).
2. Recalibrate all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` from measured Wave 43 PR `#438` (`run 48270187083`) timings and update `scripts/test-shard.mjs` and `tests/test-shard.test.mjs`.
3. Align requirement headings, `Explicit measured fixture inventories`, and calibration wave labels in `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 44 brief `worktree-copy-rm-guard-assertion-and-spec-wording-01m9d2qhq6w4z00r253t8yk34v`).
- Standalone `node --test tests/run-readonly-review.test.mjs` continues to run all 20 tests with 100% pass parity.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `tests/run-readonly-review.test.mjs` is fixture-sharded with verified 20-case standalone parity and 2-worker low-CPU Linux / 4-worker native capacity caps, `scripts/shard-weights.json` reflects measured Wave 43 PR `#438` (`48270187083`) 75-file `win32` & `darwin` timings, `native-test-scheduling` headings/inventories/labels are aligned, and all targeted + candidate gates pass.
