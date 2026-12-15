---
title: Change Brief — CI Wave 42 Shard Recalibration and Lineage Decomposition
type: brief
project: ai-coding-agent-skills
slug: ci-w42-shard-recalibration-and-lineage-decomposition
change_id: ci-w42-shard-recalibration-and-lineage-decomposition-01m9czfs3p49r85twp79pf78qe
github_issue: "#435"
lane: shipped
status: shipped
stage: pr-open
prs: "#438, #439"
next_action: "Watch PR #438 CI checks & Aikido settle, then squash-merge and run combined Wave 43 archive PR"
worktree_head: 82b2eb79536f8129bde8348afc2b9b75b596a16d
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/item55-pr-fix-lineage-goal-first.test.mjs, tests/item55-pr-fix-lineage-task-guided.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 3cd05c5
receipt_sha256: none
summary: "Decomposed Goal-First lineage, fixture-sharded Task-Guided lineage, recalibrated 75 win32 + 75 darwin weights from W42 PR #433 (run 48261730457) cutting peak Windows 5m28s -> 4m45s (-43s), and cleaned Wave 40 trigger wording (PR #438, archive PR #439)."
---

# Change Brief: CI Wave 42 Shard Recalibration and Lineage Decomposition

## Goal

Cut native Windows and macOS CI peak latency further from Wave 42 PR `#433` (`run 48261730457`, where `macos-latest` peak dropped to `3m37s` and `item55-pr-fix-lineage-goal-first.test.mjs` dropped `156.0s -> 91.0s` on Win32, while `windows-latest (8/8)` hit `5m28s` and the new top Win32 tails became `protected-finish.test.mjs` `189.5s`, `item55-pr-fix-lineage-task-guided.test.mjs` `171.5s`, `low-touch-delivery.test.mjs` `160.7s`, `delivery-runtime.test.mjs` `146.1s`, and `run-readonly-review.test.mjs` `145.7s`), and close Wave 42-A Claude Opus 5.5 R2 & archive closure low advisories (`5ec5ec63`, `e6f64ecd`):

1. **Decompose the single longest Goal-First lineage test & fixture-shard Task-Guided lineage (`tests/item55-pr-fix-lineage-goal-first.test.mjs`, `tests/item55-pr-fix-lineage-task-guided.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`):**
   - Close Wave 42-A Claude R2 Low #1 (`tests/fixture-durations.json:579`): decompose the single longest `157.2s` local (`91.0s` hosted) Goal-First lineage fixture (`sealed Goal-First PR-fix lineage ...`) into smaller independent test cases while preserving full scenario coverage and standalone `node --test` parity.
   - Fixture-shard `tests/item55-pr-fix-lineage-task-guided.test.mjs` (`171.5s` #2 Win32 tail, `75.6s` #2 macOS tail) with measured per-fixture durations and low-CPU Linux 2-worker cap.

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 42 PR `#433` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w42/w42-pr433-timings.json`, run `48261730457`):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms ceiling increments citing PR `#433` run `48261730457`), rebalancing `windows-latest (8/8)` (`5m28s`) against `(1/8)` (`2m15s`) and `(6/8)` (`2m43s`) and tightening `macos-latest` (`2m48s`–`3m37s`), targeting `<= ~3m45s` Windows and `<= ~3m15s` macOS.

3. **Clean up `Separate the Wave 40 native tails` trigger wording (`specs/native-test-scheduling/spec.md`):**
   - Close Wave 42-A Claude R2 Low #2 & Archive Closure Low #1 (`openspec/specs/native-test-scheduling/spec.md:366`): replace the awkward state-style `WHEN` clause (`the current ... shard layout supersedes the Wave 40 tail cohorts`) with a clean partition trigger (or consolidate superseded Wave 40 wording cleanly into the Wave 42 cohort scenario while preserving active macOS constraints in `scripts/test-shard.mjs` and `tests/test-shard.test.mjs`).

## Problem Statement

Observed in Wave 42 PR `#433` (`48261730457`) and Claude Opus 5.5 R2/closure reviews (`5ec5ec63`, `e6f64ecd`):
- Peak macOS dropped to `3m37s` and `item55-pr-fix-lineage-goal-first.test.mjs` dropped `-65.0s` (`156.0s -> 91.0s` on Win32), but `windows-latest` spread widened (`2m15s` to `5m28s`) with `protected-finish.test.mjs` (`189.5s`), `item55-pr-fix-lineage-task-guided.test.mjs` (`171.5s`), and `low-touch-delivery.test.mjs` (`160.7s`) dominating.
- One Goal-First lineage fixture remains monolithic (`157.2s` local) and the Wave 40 scenario `WHEN` clause in `native-test-scheduling` reads as a condition rather than a trigger.

## Scope

1. Decompose the monolithic Goal-First lineage test case and add weighted fixture sharding for `tests/item55-pr-fix-lineage-task-guided.test.mjs` (`tests/item55-pr-fix-lineage-goal-first.test.mjs`, `tests/item55-pr-fix-lineage-task-guided.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`).
2. Measured Wave 42 PR `#433` (`48261730457`) `win32` & `darwin` recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, and `tests/test-shard.test.mjs`.
3. Clean trigger wording in `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 43 brief `worktree-copy-spec-polish-and-non-dir-stage-coverage-01m9czfs5sfc29y9fr4pma3v95`).
- Standalone `node --test <file>` continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- Goal-First monolithic case is decomposed, Task-Guided lineage is fixture-sharded with verified standalone parity, `scripts/shard-weights.json` reflects measured Wave 42 PR `#433` (`48261730457`) 75-file `win32` & `darwin` timings, `native-test-scheduling` trigger wording is clean, and all targeted + candidate gates pass.
