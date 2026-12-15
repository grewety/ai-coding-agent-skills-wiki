---
title: Change Brief — CI Wave 44 Shard Recalibration and Readonly Review Tail Split
type: brief
project: ai-coding-agent-skills
slug: ci-w44-shard-recalibration-and-readonly-review-tail-split
change_id: ci-w44-shard-recalibration-and-readonly-review-tail-split-01m9d4s9z8gbe508bhvxnkapqt
github_issue: 445
lane: shipped
status: shipped
stage: pr-checks
prs: "448, 449"
worktree_head: 1c8bfc39ad291eebd1abc6fe779be987455123c6
next_action: "Watch PR #448 CI checks, extract live timings, and merge once green"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/run-readonly-review.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 7b155b30
receipt_sha256: none
summary: "Split 71.8s readonly-review case into 4 balanced cases (78s->48.6s Win32), recalibrated 75 win32+75 darwin weights from PR #443, closed all 4 W44-A R1 advisories"
---

# Change Brief: CI Wave 44 Shard Recalibration and Readonly Review Tail Split

## Goal

Cut native Windows and macOS CI peak latency further from Wave 44 PR `#443` (`run 48276910979`, where peak Windows dropped `4m45s -> 4m08s` (`-37s`), peak macOS dropped `5m20s -> 3m52s` (`-1m28s`), and `tests/run-readonly-review.test.mjs` dropped `144.9s -> 78.0s` Win32 / `109.1s -> 38.0s` macOS, while `windows-latest (1/8)` hit `4m08s` vs `(4/8)` `1m51s` and `macos-latest (2/4)` hit `3m52s` vs `(1/4)` `1m58s`), and close all four Wave 44-A Claude Opus 5.5 R1 low advisories (`e19b8d00`):

1. **Split the `71,788 ms` single case in `tests/run-readonly-review.test.mjs` (Wave 44-A Claude R1 Low #1):**
   - Split `'candidate report distinguishes empty, non-object, and invalid JSON'` (`71,788 ms`, 38.5% of the 186s suite load, pinning worker 0 at ~72s while workers 1–3 take ~38s each) into smaller independent top-level `test(...)` cases covering empty, non-object, and invalid JSON diagnostics separately while preserving 100% assertion coverage and standalone `node --test tests/run-readonly-review.test.mjs` parity.
   - Re-measure per-test durations for the split cases in `tests/fixture-durations.json` and recompute `tests/fixture-shards.json` worker loads (`run-readonly-review.test.mjs` peak expected to drop from `~72s` to `~45s`).

2. **Recalibrate `scripts/shard-weights.json` (`win32` & `darwin`) from Wave 44 PR `#443` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-09-w44/w44-pr443-timings.json`, `run 48276910979`) (Wave 44-A Claude R1 Low #2):**
   - Update all 75 `win32` and 75 `darwin` file spans (100ms ceiling increments citing PR `#443` run `48276910979`, replacing the Windows-projected macOS `run-readonly-review.test.mjs` weight with its real measured macOS span `38,027 ms` and projecting the newly split readonly-review worker peak) to tighten Windows (`1/8` `4m08s` vs `4/8` `1m51s`) and macOS (`2/4` `3m52s` vs `1/4` `1m58s`).

3. **Close Wave 44-A Claude R1 Low #3 (`tests/test-shard.test.mjs:156`) and Low #4 (`scripts/test-shard.mjs:98`):**
   - Recalibrate the historical `darwin/2` replay limit in `tests/test-shard.test.mjs` from Wave 44 macOS spans with healthy headroom (eliminating the `0.6%` margin at `347.9s / 350s`).
   - Clarify the comment above `lineageSuites[1]` in `scripts/test-shard.mjs` so it explicitly explains separating `protected-finish.test.mjs` from Task-Guided lineage (`lineageSuites[1]`), and keep `specs/native-test-scheduling/spec.md` aligned with Wave 44 calibration data and updated fixture inventory.

## Problem Statement

Observed in Wave 44 PR `#443` (`48276910979`, `w44-pr443-timings.json`) and Claude Opus 5.5 R1 review (`e19b8d00`):
- One single multi-loop test case (`'candidate report distinguishes empty, non-object, and invalid JSON'`, `71.8s`) pins `run-readonly-review.test.mjs` worker 0 at ~72s while workers 1–3 finish in ~38s.
- Wave 44 recalibrated `run-readonly-review.test.mjs` on macOS using a Windows ratio projection (`42,100 ms`), whereas PR `#443` measured `38,027 ms` on macOS and showed a `2m17s` Windows shard spread (`4m08s` vs `1m51s`) and `1m54s` macOS spread (`3m52s` vs `1m58s`).
- The historical `darwin/2` replay limit (`350s` vs `347.9s` modeled) had only 0.6% headroom, and the `scripts/test-shard.mjs:98` comment still referenced Goal-First above a `lineageSuites[1]` (Task-Guided) separation constraint.

## Scope

1. Split `'candidate report distinguishes empty, non-object, and invalid JSON'` in `tests/run-readonly-review.test.mjs` into smaller independent top-level cases and update `tests/fixture-durations.json`, `tests/fixture-shards.json`, and `tests/test-shards.mjs` as needed.
2. Recalibrate all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` from measured Wave 44 PR `#443` (`run 48276910979`) timings and update `scripts/test-shard.mjs` and `tests/test-shard.test.mjs` (closing Low #2, #3, #4).
3. Update `specs/native-test-scheduling/spec.md` coherently with the Wave 44 calibration and readonly-review case split.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 45 brief `worktree-spec-retirement-clarity-and-copy-cleanup-coverage-01m9d4sa18r8mrbdpwz1r7s9qf`).
- Standalone `node --test tests/run-readonly-review.test.mjs` continues to pass 100% of cases with zero coverage loss.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `'candidate report distinguishes empty, non-object, and invalid JSON'` is split into balanced top-level cases with updated `fixture-durations.json` and `fixture-shards.json`, all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` reflect measured PR `#443` (`48276910979`) timings, `darwin/2` replay headroom and `scripts/test-shard.mjs:98` comment clarity are fixed, and all targeted + candidate gates pass.
