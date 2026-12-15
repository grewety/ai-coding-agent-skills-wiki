---
title: Change Brief — PR-Watch Snapshot Lazy Outage Checks and Supervisor Spec Headroom
type: brief
project: ai-coding-agent-skills
slug: pr-watch-snapshot-lazy-outage-checks-and-supervisor-spec-headroom
change_id: pr-watch-snapshot-lazy-outage-checks-and-supervisor-spec-headroom-01m9b6m0rqnspv1k8t2vph9v6k
github_issue: 366
prs: "368, 369"
lane: shipped
status: shipped
stage: shipped
worktree_head: 8669498e049a11b4fcb976ca6bcd7c58a4206235
next_action: "Shipped via PR #368 (8669498) and archived via PR #369 (e364188)"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor, tests/pr-watch-snapshot.test.mjs
scope_specs: pr-watch-snapshot, release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 8669498e049a11b4fcb976ca6bcd7c58a4206235
receipt_sha256: none
summary: "Defer pr-watch-snapshot runnerOutage annotation API calls until after AIKIDO_THREAD and RUNNING checks, add precedence and duplicate-verify regression tests, compact release-train-supervision spec to 33,575 B, and bump release-train-supervisor 1.11.4 / delivery-operations 1.16.6; archived in PR #369 (e364188)"
---

# Change Brief: PR-Watch Snapshot Lazy Outage Checks and Supervisor Spec Headroom

## Goal

Close all 4 W28-B Claude Opus 5.5 R1 low advisories in `pr-watch-snapshot.mjs` / `tests/pr-watch-snapshot.test.mjs` (eliminating unnecessary GitHub API annotation calls during active CI polls) and restore `>= 1,200 B` byte headroom in `openspec/specs/release-train-supervision/spec.md` (currently sitting at `33,976 B`, only 24 B below the 34,000 B alert threshold):

1. **Defer `runnerOutage` / annotation API calls until after `AIKIDO_THREAD` & `RUNNING` checks + expand precedence tests (`skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs`, `tests/pr-watch-snapshot.test.mjs`, `pr-watch-snapshot` delta):**
   - Currently `pr-watch-snapshot.mjs` evaluates `runnerOutage` (triggering `runnerAcquisitionFailed` GitHub annotation API calls) before returning early on `AIKIDO_THREAD` or `RUNNING` states, wasting API requests whenever threads or active checks take precedence.
   - Refactor `classify` so `runnerOutage` (and its annotation API queries) only executes AFTER `AIKIDO_THREAD` and `RUNNING` have been ruled out.
   - Add concise comments and `pr-watch-snapshot` spec clarification documenting (a) the exact case-sensitive `verify` aggregate job-name matching contract, and (b) that `ACTIVE.has(check.status)` acceptance in the outage gate relies on `RUNNING` returning earlier in `classify`.
   - Add regression tests in `tests/pr-watch-snapshot.test.mjs` verifying (a) unresolved review threads preempt aggregate runner outage without making annotation API calls, (b) active/in-progress checks preempt aggregate runner outage without making annotation API calls, and (c) two failed `verify` jobs in the same workflow run stay `REAL_CI_FAILURE`.
   - Keep every `.mjs` script in `release-train-supervisor` `<= 42,000 B` (`<= 21/50` files) with `script_sast_sinks: passed`.
2. **Restore `openspec/specs/release-train-supervision/spec.md` headroom (`<= 32,800 B`, `release-train-supervision` delta):**
   - `openspec/specs/release-train-supervision/spec.md` sits at `33,976 B` (only **24 B** below the 34,000 B soft alert ceiling).
   - Compact verbose prose via `release-train-supervision` delta spec down to **`<= 32,800 B`** (`>= 1,200 B` headroom) while strictly preserving every requirement title, every scenario title, every `- WHEN`/`- THEN` list bullet, and all fail-closed normative clauses verbatim (no bare `WHEN`/`THEN` lines and no mechanical qualifier drops).
3. **Patch version bumps & synchronized companions:**
   - Bump `release-train-supervisor` (`1.11.3 -> 1.11.4`) and `delivery-operations` (`1.16.5 -> 1.16.6`) across all synchronized companions (`SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `skills/delivery-operations/AGENTS.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`).

## Problem Statement

Observed in Wave 28:
- W28-B Claude Opus 5.5 R1 identified avoidable GitHub annotation API calls when `AIKIDO_THREAD`/`RUNNING` already govern the PR state, plus missing precedence and duplicate-`verify` tests.
- `openspec/specs/release-train-supervision/spec.md` is at `33,976 B` (only 24 B free before hitting a `headroomAlert`).

## Scope

1. Defer `runnerOutage` API calls in `pr-watch-snapshot.mjs`, document ordering/matching contracts, add 3 precedence/duplicate-`verify` tests, and update `pr-watch-snapshot` delta spec.
2. Compact `release-train-supervision` via delta spec to `<= 32,800 B` projected post-archive while keeping all `- WHEN`/`- THEN` bullets and normative semantics intact.
3. Patch bumps (`release-train-supervisor` `1.11.4`, `delivery-operations` `1.16.6`) and synchronized companions.

## Hard Invariants

- Fail-closed preserved: `AIKIDO_THREAD` and `RUNNING` always preempt `RUNNER_OUTAGE_RERUNNABLE` with zero annotation API calls; duplicate failed `verify` jobs or real step failures stay `REAL_CI_FAILURE`.
- Every scenario line in `release-train-supervision` and `pr-watch-snapshot` deltas preserves `- WHEN`/`- THEN` Markdown bullets.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, every `release-train-supervisor` script `<= 42,000 B`, and projected `release-train-supervision/spec.md <= 32,800 B`.
- 100% disjoint from sibling Wave 29 brief `ci-2-shard-macos-contention-relief-and-openspec-bullet-format-lint-01m9b6m0peyj0bjrfvykwv2627`.

## Non-Goals

- Modifying `.github/workflows/ci.yml`, `scripts/test-shard.mjs`, `scripts/validate-openspec-metadata.mjs`, `tests/test-shard.test.mjs`, `openspec/specs/native-test-scheduling`, or `openspec/specs/openspec-integration`.

## Done Looks Like

- `pr-watch-snapshot.mjs` skips outage annotation API calls whenever `AIKIDO_THREAD` or `RUNNING` applies, all 3 new precedence/fail-closed regression tests pass, projected `release-train-supervision/spec.md` is `<= 32,800 B` with intact `- WHEN`/`- THEN` bullets, `release-train-supervisor` `1.11.4` / `delivery-operations` `1.16.6` are synchronized, and all gates pass.
