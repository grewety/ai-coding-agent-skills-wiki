---
title: Change Brief — Reduce Fixture Subprocess Spawns on Native Runners
type: brief
project: ai-coding-agent-skills
slug: native-fixture-subprocess-reduction
change_id: native-fixture-subprocess-reduction-01m95cdb6t8ttsp441r0rb5cpm
github_issue: 237
lane: now
status: in-progress
stage: proposing
worktree_head: fad6d97
next_action: Wave 6A Phase 1 proposing in Codex Driver (Orca)
priority: 10
depends_on: none
scope_paths: tests/item55-pr-fix-lineage.test.mjs, tests/protected-finish.test.mjs, tests/delivery-runtime.test.mjs, tests/delivery-runtime-fixtures.mjs, tests/delivery-runtime-setup.mjs, tests/review-direct.test.mjs, tests/review-direct-fixture.mjs, tests/git-fixture-template.mjs
scope_specs: native-delivery-portability
updated: 2026-12-06
---

# Change Brief: Reduce Fixture Subprocess Spawns on Native Runners

## Goal

Reduce per-fixture subprocess spawns on the native runners by calling
already-exported functions in process, while keeping real-process CLI smoke
coverage for every packaged entrypoint.

## Scope

- Fixture setup and the heaviest native suites (`item55-pr-fix-lineage`, `protected-finish`, `delivery-runtime`, `review-direct`) plus their tests.
- Retained positive and negative real-process CLI assertions for each packaged entrypoint.
- Baseline and candidate macOS and Windows timings on the same runner class.

## Hard Invariants

- Equivalent behavioural and security assertions, including custody, isolation and exact-head verification.
- Aggregate line, branch and function coverage not below the pre-change baseline.
- The serial path keeps passing on every platform.

## Non-Goals

- Raising native fixture concurrency (measured: not creditable on the hosted runners).
- Windows Defender exclusions, scratch-volume changes and runner-provider selection.
- Splitting the heaviest indivisible fixtures (measured: +51 % work, worse makespan).

## Done Looks Like

- Fewer spawned processes per fixture, measured before and after.
- Materially lower macOS and Windows wall time on the same runner class, with the five slowest suites retained.
- Coverage, gates and the serial path green on the exact candidate.

## Evidence

- Per-test cost is 4.4× on Windows and 2.4× on macOS against Linux for identical fixtures.
- The shipped in-process speedup change delivered 2.4× on Linux by removing cold CLI spawns from fixtures that test already-exported pure functions.
- Raising concurrency was measured and rejected; the remaining per-spawn cost is the untested lever.

## Next action

Inventory the remaining cold CLI spawns in the heaviest native fixtures, then convert the pure-function paths first and re-measure.
