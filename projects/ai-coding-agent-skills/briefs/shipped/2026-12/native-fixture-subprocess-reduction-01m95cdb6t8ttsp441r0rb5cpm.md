---
title: Change Brief — Reduce Fixture Subprocess Spawns on Native Runners
type: brief
project: ai-coding-agent-skills
slug: native-fixture-subprocess-reduction
change_id: native-fixture-subprocess-reduction-01m95cdb6t8ttsp441r0rb5cpm
github_issue: 237
lane: shipped
status: shipped
stage: proposing
worktree_head: fad6d97
next_action: Wave 6A Phase 1 revision under operator E1 scope expansion (adding production Git-inspection batching in openspec-delivery/scripts/)
priority: 10
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/, skills/software-development/openspec-delivery/SKILL.md, .claude-plugin/marketplace.json, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/item55-pr-fix-lineage.test.mjs, tests/protected-finish.test.mjs, tests/delivery-runtime.test.mjs, tests/delivery-runtime-fixtures.mjs, tests/delivery-runtime-setup.mjs, tests/review-direct.test.mjs, tests/review-direct-fixture.mjs, tests/git-fixture-template.mjs
scope_specs: native-delivery-portability
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: ef45fb3
receipt_sha256: 36574e5
prs: "240, 241"
summary: "Shipped portable cat-file --batch and invocation-local immutable Git snapshot in openspec-delivery/scripts/ plus fixture spawn reductions (PR #240 36574e5, archive PR #241 ef45fb3, openspec-delivery 1.23.4): local Windows heaviest test dropped 9,342 -> 6,684 Git launches (-28.45%) and 332.1s -> 233.6s (-29.66%), hosted windows-latest dropped to 17m47s (new record low, -31.3% vs median)."
---

# Change Brief: Reduce Fixture Subprocess Spawns on Native Runners

## Goal

Reduce per-fixture and verification subprocess spawns on the native runners —
both by eliminating redundant per-file/per-commit `git` subprocess loops in
production verification scripts under
`skills/software-development/openspec-delivery/scripts/` (9,277 of 9,342
observed Git launches in the heaviest Windows fixture — operator Decision Card
**E1**, 2026-12-06) and by calling already-exported functions in process in the
heaviest native test suites — while keeping real-process CLI smoke coverage for
every packaged entrypoint and identical cryptographic/custody verification.

## Scope

- `skills/software-development/openspec-delivery/scripts/` — batch redundant per-file/per-commit `git` subprocess launches (e.g., via `git ls-tree`, `git cat-file --batch`, `git rev-list`, single-pass status/diff queries) with zero weakening of custody, exact-head, symlink, or forged-gate verification.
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
