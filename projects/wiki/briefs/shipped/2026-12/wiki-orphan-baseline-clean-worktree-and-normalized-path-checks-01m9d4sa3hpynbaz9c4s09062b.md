---
title: Change Brief — Wiki Orphan Baseline, Clean Worktree, and Normalized Path Checks
type: brief
project: wiki
slug: wiki-orphan-baseline-clean-worktree-and-normalized-path-checks
change_id: wiki-orphan-baseline-clean-worktree-and-normalized-path-checks-01m9d4sa3hpynbaz9c4s09062b
github_issue: null
lane: shipped
status: shipped
stage: review
prs: []
next_action: Independent Claude Opus 5.5 R1 review on d50a79e
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: d50a79e4
receipt_sha256: none
summary: "Verify clean orphan baseline, clean active worktree checkout, and normalized native path checks in wiki.test.mjs"
---

# Change Brief: Wiki Orphan Baseline, Clean Worktree, and Normalized Path Checks

## Goal

Close all three Wave 44-C Claude Opus 5.5 R1 low advisories (`ed5513a`) in `scripts/wiki.test.mjs` while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Prove clean exit-0 baseline before each orphan worktree check (`scripts/wiki.test.mjs:1764`, Wave 44-C Claude R1 Low #1):**
   - Assert `reconcile` exits `0` with zero drift lines after rewriting the brief and removing `wipWt` (before adding `orphanWt`) so exit `1` across every orphan branch form (`archive/*`, `feature/*`, `wip/<change_id>`, and extra `change/*`) is strictly and causally tied to the added orphan worktree alone.

2. **Restore realistic clean checkout coverage for active change worktrees (`scripts/wiki.test.mjs:1747`, Wave 44-C Claude R1 Low #2):**
   - Keep a populated clean checkout on the active change worktree (avoiding `--no-checkout` dirtiness on the active change worktree fixture) so `observeRegisteredWorktree` exercises the realistic clean worktree path while keeping total `scripts/wiki.test.mjs` wall time `<= 61s`.

3. **Normalize paths in the offline `worktree list` skip assertion (`scripts/wiki.test.mjs:853`, Wave 44-C Claude R1 Low #3):**
   - Compare realpath- and case-normalized native paths (e.g., `sameNativePath`-style key using `realpathSync.native` + Windows lowercase/separator normalization) when checking `!worktreeInventories.includes(enterpriseProduct)` so the negative assertion cannot pass trivially on Windows drive-letter case, separator, or trailing-slash differences.

## Problem Statement

Observed in Wave 44-C Claude Opus 5.5 R1 review (`ed5513a`):
- The orphan-worktree branch loop does not re-check that `reconcile` exits `0` right before adding `orphanWt`, leaving baseline cleanliness implied rather than proven.
- Using `git worktree add --no-checkout` for the active change worktree leaves it unpopulated (`dirty` in `status --porcelain`), no longer exercising the realistic clean change-worktree path.
- The offline `worktree list` skip assertion compares raw path strings rather than normalized native paths.

## Scope

1. Focused baseline exit-0 check, clean active-change worktree checkout, and normalized native path comparison in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings, and `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, or `AGENTS.md`.

## Done Looks Like

- All three Wave 44-C Claude R1 low advisories are closed cleanly, `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
