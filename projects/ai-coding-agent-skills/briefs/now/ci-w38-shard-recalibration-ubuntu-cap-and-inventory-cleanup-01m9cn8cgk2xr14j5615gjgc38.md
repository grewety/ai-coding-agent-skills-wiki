---
title: Change Brief — CI Wave 38 Shard Recalibration, Ubuntu Cap, and Inventory Cleanup
type: brief
project: ai-coding-agent-skills
slug: ci-w38-shard-recalibration-ubuntu-cap-and-inventory-cleanup
change_id: ci-w38-shard-recalibration-ubuntu-cap-and-inventory-cleanup-01m9cn8cgk2xr14j5615gjgc38
github_issue: "#415"
lane: now
status: in-progress
stage: implementing
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: native-test-scheduling
worktree_head: 6839313c332aa1204b4b5d20f12e29b2c81d7d12
next_action: Dispatch Wave 39-A Driver for OpenSpec scaffold, shard recalibration, Linux 2-worker cap, and inventory cleanup
updated: 2026-12-09
---

# Change Brief: CI Wave 38 Shard Recalibration, Ubuntu Cap, and Inventory Cleanup

## Goal

Recalibrate native CI shards from Wave 38 PR `#413` (`run 48236377813`), recover the Ubuntu/`Publish skills` regression caused by expanding `delivery-operations-supervisor.test.mjs` to 4 workers on 4-CPU Linux runners, and close all four Wave 38-A / Archive PR `#414` Claude Opus 5.5 R1 low advisories (`0f330198`, `a5f8f8c7`):

1. **Cap `delivery-operations-supervisor.test.mjs` on low-CPU Linux runners (`tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `specs/native-test-scheduling/spec.md`):**
   - Close Wave 38-A Claude R1 Low #1: expanding `delivery-operations-supervisor.test.mjs` from 3 to 4 workers cut Win32 runtime (`148.1s -> 108.9s`, `-26.5%`), **but** because it was omitted from the low-CPU 2-worker cap (`operator-workflow`, `low-touch-delivery`, `protected-finish`, `openspec-integration`), 4-CPU Ubuntu runners spawned 4 workers and bumped `ubuntu-latest` (`3m03s -> 3m44s`) and `Publish skills` build (`2m30s -> 4m35s`).
   - Add `delivery-operations-supervisor.test.mjs` to the low-CPU 2-worker cap on Linux/4-CPU runners (preserving 4 workers on native `win32`/`darwin` runs) and document + test the cap cleanly.

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 38 PR `#413` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w38/w38-pr413-timings.json`, run `48236377813`):**
   - Wave 38 PR `#413` cut `macos-latest` peak `4m19s -> 3m18s` (`-61s`, every macOS file now `<= 80.7s`; `operator-workflow` dropped `92.8s -> 46.9s`, `item55-pr-fix-lineage-goal-first` dropped `96.0s -> 54.2s`) and `windows-latest` peak `4m34s -> 4m11s` (`7/8` shards `<= 3m47s`, `windows-latest (2/8)` at `4m11s`).
   - Recalibrate `win32` and `darwin` weights (100ms increments, citing PR `#413` run `48236377813`) to pull `windows-latest (2/8)` down toward `~3m15s` and tighten `darwin/4` around the `80.7s` macOS peak.

3. **Clean up fixture inventory & cross-inventory test coupling (`tests/fixture-shards.json`, `tests/test-shard.test.mjs`):**
   - Close Wave 38-A Claude R1 Low #2: reconcile the `100ms` total discrepancy in `tests/fixture-shards.json` for `operator-workflow.test.mjs` (`25,796ms` summed across 4 workers vs `25,696ms` in `tests/fixture-durations.json`) so worker sums match per-test duration inputs exactly.
   - Close Wave 38-A Claude R1 Low #3: decouple `tests/test-shard.test.mjs` line 193 from hard-linking `review-incremental` fixture sums within `1s` of `shardWeights.darwin['review-incremental.test.mjs']` (replace with a clean self-consistent proportional/order bound against `fixture-durations.json` so future macOS-only shard weight recalibrations do not spuriously fail).

4. **Document Windows per-shard baseline rationale (`specs/native-test-scheduling/spec.md`):**
   - Close Archive PR `#414` Claude R1 Low #1: add a concise 1-line rationale in `specs/native-test-scheduling/spec.md` explaining the Windows per-shard baseline limit relative to the `270s` hosted job target.

## Problem Statement

Observed in Wave 38 PR `#413` (`48236377813`), `Publish skills` (`48237492563`), and Claude Opus 5.5 R1 reviews (`0f330198`, `a5f8f8c7`):
- Omitting `delivery-operations-supervisor.test.mjs` from the low-CPU Linux 2-worker cap bumped `ubuntu-latest` to `3m44s` and `Publish skills` build to `4m35s`.
- Post-Wave-38 runtime drops (`operator-workflow` macOS `-49.4%`, `delivery-operations-supervisor` Win32 `-26.5%`, `item55-pr-fix-lineage-goal-first` macOS `-43.5%`) leave `windows-latest (2/8)` (`4m11s`) skewed vs `windows-latest (3/8)` (`2m26s`).
- `operator-workflow` 4-worker estimates sum to `25,796ms` vs `25,696ms` in `fixture-durations.json`, and `test-shard.test.mjs` couples `review-incremental` fixture sums tightly to `shardWeights.darwin`.

## Scope

1. Low-CPU Linux 2-worker cap for `delivery-operations-supervisor.test.mjs` in `tests/test-shards.mjs` + tests.
2. Wave 38 PR `#413` (`48236377813`) `win32` & `darwin` weight recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec.
3. Exact `operator-workflow` sum alignment in `tests/fixture-shards.json`, decoupled `review-incremental` assertion in `tests/test-shard.test.mjs`, and 1-line Windows shard limit rationale in `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 39 brief `readonly-review-leading-json-banner-and-bracket-prose-diagnostics-01m9cn8cjkfgfqht0tpk5j0zfp`).
- Standalone `node --test <file>` continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `delivery-operations-supervisor.test.mjs` is capped to 2 workers on low-CPU Linux runners while keeping 4 workers on Win32/macOS, `scripts/shard-weights.json` reflects PR `#413` (`48236377813`) timings, `operator-workflow` fixture sums match inputs, `review-incremental` test coupling is decoupled, `native-test-scheduling` spec includes the Windows limit rationale, and all targeted + candidate gates pass.
