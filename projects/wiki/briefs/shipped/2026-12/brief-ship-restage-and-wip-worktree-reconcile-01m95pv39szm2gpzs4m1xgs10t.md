---
title: Change Brief — Restage Moved Briefs in brief-ship/brief-move and Clarify WIP Worktree Drift
type: brief
project: wiki
slug: brief-ship-restage-and-wip-worktree-reconcile
change_id: brief-ship-restage-and-wip-worktree-reconcile-01m95pv39szm2gpzs4m1xgs10t
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: 1586ac4
next_action: Wave 9C-1 implementing brief-ship/brief-move restage + wip/* reconcile classification in linked wiki worktree
priority: 6
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki-check.mjs, tests/
scope_specs: delivery-wiki
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: b86ac21
receipt_sha256: none
summary: "Fix brief-ship/brief-move restage (lib.mjs moveFile + wiki.mjs updateAndMove) and classify non-brief wip/* worktrees cleanly in reconcile (22/22 wiki tests pass, claude-opus-5-5 PASS 0 findings)"
---

# Change Brief: Restage Moved Briefs in brief-ship/brief-move and Clarify WIP Worktree Drift

## Goal

Fix two wiki control-plane reliability bugs encountered during PR #231/#236
closeout:
1. `node scripts/wiki.mjs brief-ship` (and `brief-move`) executes `git mv` and
   then rewrites the moved file's frontmatter without running `git add` on the
   destination, leaving a `RM` (renamed + unstaged modification) state that
   causes subsequent commits to drop the updated shipped metadata.
2. `node scripts/wiki.mjs reconcile` reports non-brief `wip/*` experimental
   linked worktrees (such as `wip/ci-runner-pilot`) as `worktree drift` errors
   even when `briefs/now/` is intentionally empty, obscuring genuine drift.

## Scope

- `scripts/wiki.mjs` — after rewriting frontmatter in `brief-ship` and
  `brief-move`, stage the destination path (`git add -- <dest>`) so the index
  always matches the updated moved brief; classify `wip/*` linked worktrees
  distinctly from `change/*` / `archive/*` brief-tracked worktrees in
  `reconcile` (reporting them as informational non-brief worktrees rather than
  failing drift checks).
- Unit tests verifying `brief-ship` / `brief-move` leave zero `RM` unstaged
  modifications and `reconcile` distinguishes `wip/*` from orphaned `change/*`
  worktrees.

## Hard Invariants

- Never auto-commit without explicit intent; only keep the Git index consistent
  with `git mv` + frontmatter updates performed by the command itself.
- Genuine orphaned `change/*` or missing-worktree drift for active `briefs/now/`
  entries MUST continue to fail `reconcile`.

## Non-Goals

- Auto-deleting or modifying linked worktrees in product repositories.

## Done Looks Like

- `brief-ship` and `brief-move` leave cleanly staged `R ` entries with zero
  unstaged frontmatter diffs.
- `reconcile` passes cleanly when only non-brief `wip/*` worktrees exist and
  still catches all genuine `change/*` worktree drift.
