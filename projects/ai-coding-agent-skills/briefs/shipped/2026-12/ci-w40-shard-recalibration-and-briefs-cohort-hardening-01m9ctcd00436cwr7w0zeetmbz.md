---
title: Change Brief — CI Wave 40 Shard Recalibration and Briefs Cohort Hardening
type: brief
project: ai-coding-agent-skills
slug: ci-w40-shard-recalibration-and-briefs-cohort-hardening
change_id: ci-w40-shard-recalibration-and-briefs-cohort-hardening-01m9ctcd00436cwr7w0zeetmbz
github_issue: 425
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/delivery-operations-briefs.test.mjs
scope_specs: native-test-scheduling
next_action: Driver implementing Wave 40 shard recalibration, forged-event coverage, and explicit cohort specs (#425)
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 44308b94487026bdd513f8da7881b455e396ee41
receipt_sha256: none
prs: "428, 429"
summary: "Recalibrated all 75 win32/darwin weights from measured PR #423 timings (peak Windows 4m49s -> 4m17s, peak macOS 4m41s -> 3m45s, Ubuntu 2m57s -> 2m40s), restored post-expiry/history forged-event coverage in delivery-operations-briefs, and explicitly named Windows/macOS heavy cohorts."
---

# Change Brief: CI Wave 40 Shard Recalibration and Briefs Cohort Hardening

## Goal

Cut native CI peak latency from Wave 40 PR `#423` (`run 48247640295`, `windows-latest (5/8)` at `4m49s` driven by `protected-finish.test.mjs` `220.5s` and `macos-latest (3/4)` at `4m41s` driven by `low-touch-delivery.test.mjs` `102.7s`) using real measured 75-file timings, and close all three Wave 40-A Claude Opus 5.5 R1 low advisories (`efb831c4`):

1. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 40 PR `#423` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w40/w40-pr423-timings.json`, run `48247640295`):**
   - Close Wave 40-A Claude R1 Low #3: replace the projected `delivery-operations-briefs.test.mjs` weights (`101.8s` Win32 / `13.6s` Darwin) with measured PR `#423` timings (`92.8s` Win32, down `-49.6s` from `142.4s`, plus measured Darwin span) and update all 75 `win32` and 75 `darwin` file spans (100ms increments, citing PR `#423` run `48247640295`).
   - Separate the real Wave 40 Windows heavy tails (`protected-finish.test.mjs` `220.5s`, `item55-pr-fix-lineage-goal-first.test.mjs` `187.5s`, `operator-workflow.test.mjs` `176.9s`, `item55-pr-fix-lineage-task-guided.test.mjs` `122.0s`, `delivery-runtime.test.mjs` `112.0s`, `run-readonly-review.test.mjs` `101.2s`, `low-touch-delivery.test.mjs` `95.9s`, `delivery-operations-briefs.test.mjs` `92.8s`) and macOS heavy tails (`low-touch-delivery.test.mjs` `102.7s`, `run-readonly-review.test.mjs` `82.0s`, `review-direct-runtime.test.mjs` `72.7s`, `protected-finish.test.mjs` `72.6s`) to pull `windows-latest (5/8)` (`4m49s`) and `macos-latest (3/4)` (`4m41s`) back below `~3m45s`.

2. **Restore forged-event expiry & ledger-history coverage in `tests/delivery-operations-briefs.test.mjs`:**
   - Close Wave 40-A Claude R1 Low #1: the forged-event assertion block currently runs on a fresh `T0` seed in the race fixture instead of after expiry / lost-ack / revoke / steal / gc ledger history. Restore post-expiry / post-history forgery detection coverage (updating `tests/fixture-durations.json` and `tests/fixture-shards.json` if fixture durations shift).

3. **Explicitly name the Windows heavy cohort in `native-test-scheduling` spec & test assertions (`tests/test-shard.test.mjs`, `specs/native-test-scheduling/spec.md`):**
   - Close Wave 40-A Claude R1 Low #2: name the exact Windows heavy-tail cohort in the Wave 39/40 native tail separation scenarios rather than referring vaguely to `"the heaviest Windows suites"`, and assert the explicit Wave 40 cohort separations in `tests/test-shard.test.mjs`.

## Problem Statement

Observed in Wave 40 PR `#423` (`48247640295`) and Claude Opus 5.5 R1 review (`efb831c4`):
- Fixture-sharding `delivery-operations-briefs.test.mjs` cut its Win32 span `142.4s -> 92.8s` and relieved `low-touch-delivery.test.mjs` (`209.9s -> 95.9s`), dropping `ubuntu-latest` to `2m57s`, but `windows-latest (5/8)` rose to `4m49s` (`protected-finish.test.mjs` `220.5s`) and `macos-latest (3/4)` rose to `4m41s` (`low-touch-delivery.test.mjs` `102.7s`).
- Briefs weights in `scripts/shard-weights.json` were projections rather than measured spans, forged-event coverage ran on a fresh T0 seed, and the Wave 39 spec scenario omitted explicit cohort names.

## Scope

1. Measured Wave 40 PR `#423` (`48247640295`) `win32` & `darwin` recalibration in `scripts/shard-weights.json` and `scripts/test-shard.mjs`.
2. Restored post-expiry / ledger-history forged-event coverage in `tests/delivery-operations-briefs.test.mjs` (plus synced `tests/fixture-durations.json` / `tests/fixture-shards.json` / `tests/test-shards.mjs` as needed).
3. Explicit Windows cohort naming & separation assertions in `tests/test-shard.test.mjs` and `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 41 brief `worktree-copy-witness-cleanup-and-dangling-link-coverage-01m9ctcd2mwb8ysgq7mf32wvk8`).
- Standalone `node --test <file>` continues to run every test in every fixture-sharded suite.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `scripts/shard-weights.json` reflects measured Wave 40 PR `#423` (`48247640295`) 75-file `win32` & `darwin` timings, all three Wave 40-A Claude R1 advisories are closed with regression tests and explicit cohort wording, and all targeted + candidate gates pass.
