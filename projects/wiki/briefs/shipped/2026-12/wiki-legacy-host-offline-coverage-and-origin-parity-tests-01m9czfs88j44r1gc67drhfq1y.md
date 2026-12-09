---
title: Change Brief — Wiki Legacy Host Offline Coverage and Origin Parity Tests
type: brief
project: wiki
slug: wiki-legacy-host-offline-coverage-and-origin-parity-tests
change_id: wiki-legacy-host-offline-coverage-and-origin-parity-tests-01m9czfs88j44r1gc67drhfq1y
github_issue: null
lane: shipped
status: shipped
stage: implementing
prs: none
next_action: Implement tests and cache guard in worktree, verify dual-CWD and wiki-check, then Claude review
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 3e2c8f7
receipt_sha256: none
summary: "Closed Wave 42-C R1 advisories: offline legacy-host doctor/reconcile tests, pending-parity & HTTPS/scp/ssh main_ci integration assertions, and non-Git cache fingerprint guard in scripts/wiki.test.mjs (59.88s wall, 13.59s online)."
---

# Change Brief: Wiki Legacy Host Offline Coverage and Origin Parity Tests

## Goal

Close all three Wave 42-C Claude Opus 5.5 R1 low advisories (`1e92ff5e`) in `scripts/wiki.test.mjs` while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Add offline `doctor` and `reconcile` tests for legacy unsupported-host bindings (Wave 42-C Claude R1 Low #1):**
   - Explicitly test offline `doctor` (`local:<project>:repo` fail) and offline `reconcile` (`checkout unavailable` drift + skipped project worktree inventory) when a legacy binding carries a DNS host outside `github.com` / `*.ghe.com`.

2. **Restore full `reconcile`/`doctor` pending-parity and origin-form integration assertions (Wave 42-C Claude R1 Low #2):**
   - Restore integration coverage verifying that adding `origin` without `refs/remotes/origin/main` triggers pending-parity reporting and that `github.com` HTTPS, scp, and ssh wiki origin forms flow end-to-end through `reconcile` and `doctor` into `main_ci` (not solely unit-testing `githubOriginSelector`).

3. **Strengthen the mocked Git-read cache invariant guard (`scripts/wiki.test.mjs`, Wave 42-C Claude R1 Low #3):**
   - Guard against non-Git working-tree/ref mutations in `checkOnline`'s pure `gh` sub-case cache (for example by snapshotting a lightweight repo/ref fingerprint or resetting caches per repo state transition) without regressing `scripts/wiki.test.mjs` speed (`<= 61s` wall time, `< 20s` online test).

## Problem Statement

Observed in Wave 42-C Claude Opus 5.5 R1 review (`1e92ff5e`):
- Offline `doctor` and `reconcile` behavior for legacy unsupported-host bindings was not asserted directly.
- Integration coverage for pending-parity (`origin` without `refs/remotes/origin/main`) and end-to-end HTTPS/scp/ssh `main_ci` routing was trimmed during Wave 42-C refactoring.
- The `checkOnline` cache guard checked Git command verbs only, not direct filesystem/ref changes between sub-cases.

## Scope

1. Focused unit and integration tests plus strengthened cache invariant guard in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings, and `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, or `AGENTS.md`.

## Done Looks Like

- All three Wave 42-C Claude R1 low advisories are closed with explicit tests, `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
