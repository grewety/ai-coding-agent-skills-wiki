---
title: Change Brief — Session-Rotation Herdr Diagnostic Fallback and Bound-Repo Coverage
type: brief
project: wiki
slug: wiki-rotation-herdr-diagnostic-and-bound-repo-tests
change_id: wiki-rotation-herdr-diagnostic-and-bound-repo-tests-01m9c031r63tk5j5h30989rpx5
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: a5d970998eae578e579cdd23c6889a81d71251cc
next_action: Driver implementing Herdr split diagnostic fallback and bound-repo rotation tests
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 3cab21a
receipt_sha256: none
summary: "Unified Herdr split stderr/stdout diagnostic fallback without empty trailing colon and added wave-plan non-artifact & checkBoundProductRepos unit tests (67/67 dual-CWD tests, Claude Opus 5.5 R1 approve)"
---

# Change Brief: Session-Rotation Herdr Diagnostic Fallback and Bound-Repo Coverage

## Goal

Close all 3 actionable Wave 33-C Claude Opus 5.5 R1 low advisories (`e1dcc9e`) in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Unify Herdr `split` failure diagnostic (`scripts/session-rotation.mjs`, line ~464):**
   - Currently, when Herdr `split` fails, the failure reason reads only `stderr` and never falls back to `stdout` (unlike Orca `create`/`split` and `wave-plan`), producing `'Failed to open new visible Herdr pane: '` with a trailing space and no diagnostic when `stderr` is empty/undefined.
   - Fall back from `stderr` to `stdout` (using the same normalized helper as Orca/wave-plan) and omit the trailing `: ` / trailing space when both `stderr` and `stdout` are empty.
2. **Assert zero rotation artifacts written on invalid `wave-plan` failures (`scripts/session-rotation.test.mjs`):**
   - Extend the `wave-plan` edge-case failure tests (invalid JSON, `[]`, `null`, empty `--pointer`) to explicitly assert that no `handover.md` or `rotation-prompt.md` file was written under `recordsRoot/waves/<wave>`.
3. **Add explicit unit tests for `checkBoundProductRepos` (`project: "all"`, no explicit `repoRoot`) (`scripts/session-rotation.test.mjs`):**
   - Add direct unit tests exercising `executeRotation` with `project: "all"` and `_meta/local.md` product-repo bindings (dirty bound product checkout and leftover linked worktree on a bound product repo) verifying `{ ok: false, safeToRetirePredecessor: false, reason }` and explicitly asserting zero pane commands ran.

## Problem Statement

Observed in Wave 33-C Claude Opus 5.5 R1 review (`e1dcc9e`):
- Herdr `split` error formatting lacked `stdout` fallback and emitted a trailing space when `stderr` was empty.
- Invalid `wave-plan` failure tests did not assert that zero handover/rotation files were created on disk.
- `checkBoundProductRepos` (`project: "all"` via `_meta/local.md`) lacked direct unit-test coverage asserting zero pane mutations.

## Scope

1. Herdr `split` diagnostic fallback & clean empty-output formatting in `scripts/session-rotation.mjs`.
2. Artifact non-creation assertions and `checkBoundProductRepos` unit tests in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: dirty checkouts, leftover worktrees, invalid `wave-plan` outputs, or pane creation failures MUST return `{ ok: false, safeToRetirePredecessor: false }`, write zero rotation artifacts on preflight/wave-plan failure, and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- Herdr `split` diagnostics match Orca/`wave-plan` fallback semantics cleanly, `wave-plan` failure tests verify zero written handover files, `checkBoundProductRepos` has direct unit coverage asserting zero pane commands, and dual-CWD tests plus `wiki-check --strict` pass.
