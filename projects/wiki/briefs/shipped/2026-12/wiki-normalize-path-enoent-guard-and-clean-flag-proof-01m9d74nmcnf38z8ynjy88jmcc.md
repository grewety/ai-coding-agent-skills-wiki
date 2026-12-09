---
title: Change Brief — Wiki Normalize Path ENOENT Guard and Clean Flag Proof
type: brief
project: wiki
slug: wiki-normalize-path-enoent-guard-and-clean-flag-proof
change_id: wiki-normalize-path-enoent-guard-and-clean-flag-proof-01m9d74nmcnf38z8ynjy88jmcc
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: "Driver implementing W46-C (wiki)"
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 0b362c997096d827c33e5e7d73426709e8b2489e
receipt_sha256: none
summary: "Guarded normalizeNativePath against ENOENT with unit coverage and asserted reconcile clean-flag classification on populated active worktrees (80/80 dual-CWD tests, 60.8s wall, Claude Opus 5.5 R1 approved)."
---

# Change Brief: Wiki Normalize Path ENOENT Guard and Clean Flag Proof

## Goal

Close both Wave 45-C Claude Opus 5.5 R1 low advisories (`d50a79e4`) in `scripts/wiki.test.mjs` while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Guard `normalizeNativePath` against missing paths (`scripts/wiki.test.mjs:28`, Wave 45-C Claude R1 Low #2):**
   - Drop the redundant outer `path.resolve(...)` around `realpathSync.native(...)` and catch `ENOENT` (falling back cleanly to `path.resolve(value)`) so future tests with non-existent bound roots fail assertions cleanly rather than throwing an unhandled `ENOENT` error.
   - Add a fast unit assertion covering `normalizeNativePath` on a non-existent path alongside existing paths.

2. **Prove `observeRegisteredWorktree` / `reconcile` observes the populated active worktree as `clean` (`scripts/wiki.test.mjs:1755`, Wave 45-C Claude R1 Low #1):**
   - In the active change-worktree orphan test, assert that `reconcile` actually classifies the populated active `change/*` worktree as `clean` (not merely empty `git status --porcelain`), e.g. by checking the `actual clean <sha>` diagnostic token on a controlled `worktree_head` mismatch (or direct observation) before writing the matching `worktree_head` for the exit-0 baseline, while keeping total `scripts/wiki.test.mjs` wall time `<= 61s`.

## Problem Statement

Observed in Wave 45-C Claude Opus 5.5 R1 review (`d50a79e4`):
- `normalizeNativePath` wraps `realpathSync.native` in a redundant outer `path.resolve` and throws `ENOENT` if a bound root does not exist on disk.
- The active change-worktree test checks `git status --porcelain === ""` directly, but `reconcile ok (demo main ...; active 1)` does not print the worktree's clean/dirty flag, leaving `observeRegisteredWorktree`'s clean classification unasserted in that test.

## Scope

1. Focused `normalizeNativePath` `ENOENT` fallback + unit check and `clean`-flag proof in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings, and `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, or `AGENTS.md`.

## Done Looks Like

- Both Wave 45-C Claude R1 low advisories are closed cleanly, `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
