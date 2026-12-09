---
title: Change Brief — CI Wave 39 Shard Recalibration, Briefs Fixture Sharding, and Test Hardening
type: brief
project: ai-coding-agent-skills
slug: ci-w39-shard-recalibration-fixture-sharding-and-test-hardening
change_id: ci-w39-shard-recalibration-fixture-sharding-and-test-hardening-01m9cqkc0325sg5k0zv24c2rve
github_issue: "#420"
prs: "422, 423, 424"
lane: shipped
status: shipped
stage: implementing
worktree_head: a2eeea9b9d4e7f3f75b351aac47a1f01c54b0dab
next_action: Implement Wave 40-A fixture sharding, shard recalibration, and test hardening in linked worktree
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/delivery-operations-briefs.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 42fd622a
receipt_sha256: none
summary: "Wave 40 shipped W40-C wiki loud CI-health degradation & custom host support (7f0861a, 78/78 dual-CWD tests, wiki-check 48246622549), W40-B worktree --copy-node-modules + Claude envelope diagnostics (PR #422 at c5486be, 13/13 green 0 flakes), W40-A Wave 39 shard recalibration + Briefs fixture sharding (-49.6s Win32, ubuntu-latest 2m57s, PR #423 at 5cc9faa, 13/13 green 0 flakes), combined archive PR #424 (42fd622, 33s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48249264474, build 3m51s, deploy 10s), and 181/181 live Pages parity"
---

# Change Brief: CI Wave 39 Shard Recalibration, Briefs Fixture Sharding, and Test Hardening

## Goal

Cut native CI peak latency from Wave 39 PR `#418` (`run 48241871576`, `windows-latest (2/8)` at `4m12s` and `macos-latest (3/4)` at `4m09s`), add fixture sharding to `tests/delivery-operations-briefs.test.mjs` (`142.4s` Win32), and close all three Wave 39-A Claude Opus 5.5 R1 low advisories (`2c6697b3`):

1. **Fixture-shard `tests/delivery-operations-briefs.test.mjs` (`tests/delivery-operations-briefs.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `specs/native-test-scheduling/spec.md`):**
   - On Wave 39 PR `#418` (`run 48241871576`), `delivery-operations-briefs.test.mjs` ran in `142.4s` on `win32` inside `windows-latest (2/8)` alongside `low-touch-delivery.test.mjs` (`209.9s`), pushing shard 2/8 to `4m12s` (`252s`).
   - Add weighted fixture sharding for `tests/delivery-operations-briefs.test.mjs` (preserving standalone `node --test tests/delivery-operations-briefs.test.mjs` full execution and capping to 2 workers on low-CPU Linux runners while running 3–4 workers on native `win32`/`darwin`), cutting its Win32 span sharply.

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 39 PR `#418` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w39/w39-pr418-timings.json`, run `48241871576`):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms increments, citing PR `#418` run `48241871576`, factoring in the fixture-sharded `delivery-operations-briefs.test.mjs` estimate) to separate `low-touch-delivery.test.mjs` (`209.9s`) from heavy Win32 companions and pull `macos-latest (3/4)` (`run-readonly-review.test.mjs` `93.5s` peak -> `4m09s`) back below `~3m20s`.

3. **Close all three Wave 39-A Claude Opus 5.5 R1 low advisories (`tests/test-shards.mjs`, `tests/test-shard.test.mjs`):**
   - **Low #1 (`tests/test-shards.mjs` line 93):** Update the stale comment on `review-incremental` per-test estimates so it accurately states they come from recorded `tests/fixture-durations.json` inputs rather than the Wave 37 PR `#408` file span.
   - **Low #2 (`tests/test-shard.test.mjs` line 207):** Assert that every discovered fixture name in each fixture-sharded suite (`operator-workflow`, `review-incremental`, `delivery-operations-briefs`) has an explicit entry in `tests/fixture-durations.json` (failing closed if a newly added test is missing a recorded duration rather than silently mapping it to `0`).
   - **Low #3 (`tests/test-shard.test.mjs` line 214):** Clear `NODE_TEST_CONTEXT` in the spawned `--eval` child environment (and/or frame JSON stdout with an explicit sentinel) so future direct `node:test` calls or top-level hooks cannot corrupt stdout JSON parsing.

## Problem Statement

Observed in Wave 39 PR `#418` (`48241871576`) and Wave 39-A Claude Opus 5.5 R1 review (`2c6697b3`):
- `windows-latest (2/8)` hit `4m12s` (`low-touch-delivery` `209.9s` + unsharded `delivery-operations-briefs` `142.4s`) and `macos-latest (3/4)` hit `4m09s` (`run-readonly-review` `93.5s`).
- `tests/test-shards.mjs` retained a stale PR `#408` comment, `tests/test-shard.test.mjs` silently mapped unmeasured fixture names to `0`, and its `--eval` child inherited `NODE_TEST_CONTEXT`.

## Scope

1. Fixture sharding for `tests/delivery-operations-briefs.test.mjs` (including low-CPU Linux 2-worker cap) and updated `fixture-durations.json` / `fixture-shards.json`.
2. Wave 39 PR `#418` (`48241871576`) `win32` & `darwin` weight recalibration in `scripts/shard-weights.json` and `scripts/test-shard.mjs`.
3. Wave 39-A Claude R1 low #1–#3 hardening in `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, and `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 40 brief `worktree-junction-safety-and-readonly-review-envelope-diagnostics-01m9cqkc2cha7t2nr3dbzqfa43`).
- Standalone `node --test <file>` continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `delivery-operations-briefs.test.mjs` runs via weighted fixture shards (with low-CPU Linux 2-worker cap), `scripts/shard-weights.json` reflects PR `#418` (`48241871576`) timings, all three Wave 39-A Claude R1 advisories are closed with regression assertions, and all targeted + candidate gates pass.
