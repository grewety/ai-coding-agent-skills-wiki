---
title: Change Brief — Wiki Empty-Briefs Reconcile Regression Test and Dangling-Link Clarification
type: brief
project: wiki
slug: wiki-empty-briefs-reconcile-test-and-dangling-link-doc
change_id: wiki-empty-briefs-reconcile-test-and-dangling-link-doc-01m9ddd7v8fms4qbpntyg2p5rk
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W48-B implementing order-independent empty-briefs reconcile test and normalizeNativePath dangling-link clarification
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 10af3b07
receipt_sha256: none
summary: "Added order-independent empty-briefs reconcile drift regression test and clarified normalizeNativePath dangling-link boundary (50.1s wall / 9.9s online, 82/82 dual-CWD, Claude Opus 5.5 R1 approved)"
---

# Change Brief: Wiki Empty-Briefs Reconcile Regression Test and Dangling-Link Clarification

## Goal

Close Wave 47-C Claude Opus 5.5 R1 low advisories #1 and #2 (`2c74795a`) in `scripts/wiki.test.mjs` while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Restore an order-independent regression test for `Active Worktree present (...) but briefs/now/ is empty` (`scripts/wiki.mjs:1427-1432`, W47-C Low #1):**
   - Replacing the empty-`briefs/now` clean-flag check in Wave 47-C left the `Active Worktree present (...) but briefs/now/ is empty` reconcile branch with zero regression coverage across `scripts/*.test.mjs`.
   - Add a fast, order-independent regression test (using a single active `change/<id>` worktree and an empty `briefs/now/` directory with no competing `wip/*` worktree) asserting that `reconcile` exits non-zero and emits the exact `Active Worktree present (...) but briefs/now/ is empty` diagnostic.

2. **Clarify `normalizeNativePath` dangling-symlink `ENOENT` behavior (`scripts/wiki.test.mjs:36`, W47-C Low #2):**
   - Document (and optionally verify in the existing fast unit test where symlinks are supported) that `normalizeNativePath`'s `ENOENT` ancestor walk resolves existing parent aliases for missing paths while treating a dangling leaf symlink as an unresolved tail segment (sufficient for test-only fixture root canonicalization).

## Problem Statement

Observed in Wave 47-C Claude Opus 5.5 R1 review (`2c74795a`):
- No test in `scripts/*.test.mjs` currently covers the `Active Worktree present (...) but briefs/now/ is empty` reconcile drift branch at `scripts/wiki.mjs:1427-1432`.
- `normalizeNativePath` catches `ENOENT` from `realpathSync.native` without noting the dangling-symlink edge case.

## Scope

1. Order-independent `Active Worktree present (...) but briefs/now/ is empty` regression test and concise `normalizeNativePath` dangling-link clarification in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings, and `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, or `AGENTS.md`.

## Done Looks Like

- `Active Worktree present (...) but briefs/now/ is empty` has deterministic, order-independent regression coverage in `scripts/wiki.test.mjs`, `normalizeNativePath` documents its dangling-link boundary clearly, `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
