---
title: Change Brief — Wiki Host Validation Parity and Test Cache Scoping
type: brief
project: wiki
slug: wiki-host-validation-parity-and-test-cache-scoping
change_id: wiki-host-validation-parity-and-test-cache-scoping-01m9cwd0svw6yspezy01h2v2wx
github_issue: null
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/scaffold.mjs, scripts/wiki.mjs, scripts/wiki-overlap.mjs, scripts/wiki.test.mjs
scope_specs: none
next_action: Driver implementing GitHub host validation parity, enterprise HTTPS remote handling, and test cache scoping
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 1e92ff5ecae5043196c4ad31c91d328ebf416b34
receipt_sha256: none
summary: "Unified GitHub host validation across scaffold/wiki/overlap, handled enterprise HTTPS userinfo/:443 remotes, and tightened wiki.test.mjs Git-read cache scoping (59.6s total, 12.8s online)"
---

# Change Brief: Wiki Host Validation Parity and Test Cache Scoping

## Goal

Close all three Wave 41-C Claude Opus 5.5 R1 low advisories (`c00cbb5e`) while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Unify binding-time and check-time GitHub host validation (`scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 41-C Claude R1 Low #1 (`scripts/wiki.mjs:995`, `scripts/scaffold.mjs:750`): currently `validHost` in `scripts/scaffold.mjs` accepts arbitrary DNS hostnames (e.g., `github.example.test`) in `repository_host`, whereas `wiki.mjs` and `wiki-overlap.mjs` only accept `github.com` or `*.ghe.com`.
   - Align binding-time validation and check-time validation on one shared helper/policy (keeping loud degradation for unsupported hosts at check time and consistent validation/rejection or documented policy at binding time with unit tests verifying both paths agree).

2. **Scope the mocked Git-read cache in `scripts/wiki.test.mjs` cleanly (`scripts/wiki.test.mjs`):**
   - Close Wave 41-C Claude R1 Low #2 (`scripts/wiki.test.mjs:598`): currently `checkOnline` shares one Git-read cache between `reconcile` and `doctor` and across multiple cases, so `doctor` never executes fresh Git reads after `reconcile` and any future Git mutation by `reconcile({ online: true })` would be masked by stale cached reads.
   - Tighten the test helper so `doctor --online` exercises real/uncached Git reads (or explicitly verifies read-only Git behavior / scopes caching strictly to repeated pure `gh` sub-cases with a clear invariant guard) without regressing the Wave 41 speed win (`wiki.test.mjs` wall time `<= 61s`).

3. **Handle or explicitly test enterprise HTTPS remote URLs with userinfo or explicit port (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 41-C Claude R1 Low #3 (`scripts/wiki.mjs:966`): accept (or explicitly validate and normalize) enterprise GitHub HTTPS remotes containing userinfo (`https://user@host/owner/repo.git`) or an explicit standard port (`https://host:443/owner/repo.git`) in `githubOriginSelector`, while continuing to reject non-GitHub hosts and non-standard/malformed remotes loudly, with focused unit tests.

## Problem Statement

Observed in Wave 41-C Claude Opus 5.5 R1 review (`c00cbb5e`):
- `scripts/scaffold.mjs` (`validHost`) accepts hosts that `scripts/wiki.mjs` and `scripts/wiki-overlap.mjs` reject.
- The `scripts/wiki.test.mjs` Git-read cache masks `doctor` Git reads and potential `reconcile` mutations.
- Enterprise HTTPS remotes with userinfo or `:443` lack explicit handling and test coverage in `githubOriginSelector`.

## Scope

1. Shared GitHub host validation alignment across `scripts/scaffold.mjs`, `scripts/wiki.mjs`, and `scripts/wiki-overlap.mjs`.
2. Enterprise HTTPS userinfo/`:443` handling in `githubOriginSelector` (`scripts/wiki.mjs`).
3. Tightened Git-read cache scoping + host-parity and enterprise-URL unit tests in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/session-rotation.mjs`, or `AGENTS.md`.

## Done Looks Like

- All three Wave 41-C Claude R1 low advisories are resolved with unit tests, `scripts/wiki.test.mjs` stays fast (`<= 61s`), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
