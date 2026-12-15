---
title: Change Brief — CI Wave 37 Shard Recalibration, Fixture Estimates, and macOS Headroom
type: brief
project: ai-coding-agent-skills
slug: ci-w37-shard-recalibration-fixture-estimates-and-macos-headroom
change_id: ci-w37-shard-recalibration-fixture-estimates-and-macos-headroom-01m9c95rqh81j3j52jz7qaq8bv
github_issue: 410
prs: "412, 413, 414"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: ac02c8405a9fc482a15969df527d4f7627bddb45
next_action: "Watch PR #413 CI and Aikido checks to settle and merge"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 6839313c332aa1204b4b5d20f12e29b2c81d7d12
receipt_sha256: none
summary: "Wave 38 shipped W38-A shard recalibration & 4-worker fixture expansion (PR #413, macOS peak -61s to 3m18s, Win32 4m11s), W38-B generalized leading-text candidate JSON diagnostics & spec alignment (PR #412), combined archive PR #414 (6839313c), W38-C wiki rotation diagnostics (1c8da34), immediate macOS wiki-check CI fix (8196d64), 4-profile sync, Publish skills, and 181/181 live Pages parity"
---

# Change Brief: CI Wave 37 Shard Recalibration, Fixture Estimates, and macOS Headroom

## Goal

Recalibrate native 13-job PR CI shards from Wave 37 PR `#408` (`run 48209622051`) to capitalize on Wave 37's fixture-sharding speedups and close all three Wave 37-A / Archive PR `#409` Claude Opus 5.5 R1 low advisories (`82534d66`, `aae86c55`):

1. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 37 PR `#408` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w37/w37-pr408-timings.json`, run `48209622051`):**
   - Wave 37 PR `#408` produced major runtime shifts: `openspec-integration.test.mjs` Win32 dropped `152.3s -> 58.1s` (`-94.2s` / `-61.8%`), `item55-pr-fix-lineage-task-guided.test.mjs` macOS dropped `150.4s -> 66.8s` (`-83.6s` / `-55.6%`), `review-incremental.test.mjs` macOS dropped `115.6s -> 56.5s` (`-59.1s`), `review-direct-runtime.test.mjs` macOS dropped `101.3s -> 61.2s`, Ubuntu dropped `3m29s -> 3m03s`, and every macOS test file now finishes in `<= 96.0s`.
   - Those shifts introduced new shard skew on PR `#408` (`macos-latest`: `1m54s-4m19s`, `windows-latest`: `2m03s-4m19s`). Recalibrating `win32` and `darwin` weights (100ms increments, citing PR `#408` run `48209622051`) can pull both platforms toward `~2m45s-3m15s` with tight load spread.
   - Close Wave 37-A Claude R1 Low #1: adjust the `darwin/4` two-lane wall-time guard cleanly above the new `96.0s` macOS peak (giving comfortable calibration headroom instead of a 600ms margin) and expand fixture sharding for the new top Win32 bottlenecks (`operator-workflow.test.mjs` `156.7s`, `delivery-operations-supervisor.test.mjs` `148.1s`) if clean and beneficial while keeping effective-concurrency capping documented clearly.

2. **Align `review-incremental.test.mjs` fixture worker estimates with Wave 37 hosted runtimes (`tests/fixture-durations.json`, `tests/fixture-shards.json`):**
   - Close Wave 37-A Claude R1 Low #2: restoring legacy per-test durations pushed `review-incremental.test.mjs` worker estimates to `~52s` each (`155,013ms` total), forcing its workers to start first on every platform even though hosted PR `#408` runtimes are `~59s` Win32 and `56.5s` macOS. Calibrate its per-test fixture estimates proportionally to hosted runtimes while keeping all 14 suites cleanly balanced and disjoint.

3. **Harmonize archived `native-test-scheduling` wording (`specs/native-test-scheduling/spec.md`):**
   - Close Archive PR `#409` Claude R1 Low #1: update the PR-fix lineage four-worker wording to `"assigns each test to exactly one of four workers"` to match the parallel scenarios (`assigns each test to exactly one of N workers`).

## Problem Statement

Observed in Wave 37 PR `#408` (`48209622051`) and Claude Opus 5.5 R1 reviews (`82534d66`, `aae86c55`):
- Post-Wave-37 macOS and Windows file runtimes dropped sharply on several formerly heavy files (`openspec-integration` Win32 `-61.8%`, `item55-pr-fix-lineage-task-guided` macOS `-55.6%`, `review-incremental` macOS `-51.1%`), leaving `macos-latest` (`1m54s-4m19s`) and `windows-latest` (`2m03s-4m19s`) skewed until weights are recalibrated.
- `review-incremental.test.mjs` worker estimates sum to `155s` despite `~56-59s` live hosted durations, skewing fixture start ordering.
- The `darwin/4` two-lane guard has only `600ms` headroom above Wave 36's peak, and PR-fix lineage spec wording diverges slightly from parallel fixture scenarios.

## Scope

1. Wave 37 PR `#408` (`48209622051`) `win32` & `darwin` weight recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec.
2. Proportionally calibrated `review-incremental.test.mjs` fixture estimates (and optional Win32 hotspot fixture expansion for `operator-workflow.test.mjs` / `delivery-operations-supervisor.test.mjs`) in `tests/test-shards.mjs`, `tests/fixture-durations.json`, and `tests/fixture-shards.json`.
3. Consistent `"assigns each test to exactly one of four workers"` wording and explicit headroom-safe `darwin/4` wall-time guard in `tests/test-shard.test.mjs` and `native-test-scheduling` delta spec.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 38 brief `readonly-review-leading-text-diagnostics-and-spec-alignment-01m9c95rse44gg0pk6z91t4p0w`).
- Standalone `node --test <file>` continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `openspec/specs/worktree-readonly-review`, or `openspec/specs/ci-supply-chain`.

## Done Looks Like

- `scripts/shard-weights.json` reflects PR `#408` (`48209622051`) timings with tight `win32/8` and `darwin/4` balance, `review-incremental.test.mjs` worker estimates match hosted proportions, `darwin/4` guard and PR-fix lineage spec wording are updated cleanly, and all targeted + candidate gates pass.
