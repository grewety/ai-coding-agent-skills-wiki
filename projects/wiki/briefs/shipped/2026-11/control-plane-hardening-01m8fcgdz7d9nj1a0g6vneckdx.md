---
title: Change Brief — Control-plane hardening
type: brief
project: wiki
slug: control-plane-hardening
change_id: control-plane-hardening-01m8fcgdz7d9nj1a0g6vneckdx
github_issue: null
prs: null
lane: shipped
status: shipped
shipped_date: 2026-11-27
updated: 2026-11-27
shipped_commit: wiki-initial
receipt_sha256: none
summary: Fail-closed checks, one live narrative, and the corrections inbox
---

# Change Brief: Control-plane hardening

## Goal
Make this vault fail closed before its first public commit, and give later process changes a project of their own.

## Scope
1. Ignore `.obsidian/` and keep `_meta/local.md` gitignored.
2. Add `scripts/wiki-check.mjs`, a pre-commit hook, and a GitHub Action.
3. Add `scripts/wiki.mjs` for `brief-new`, `brief-move`, `brief-ship`, and `reconcile`.
4. Keep the live narrative in each `STATE.md`. Reduce `hot.md` to an index. Put the one-line resume prompt and a `STATE` embed on each `TRAIN.md`.
5. Move harness command flags to `runbooks/adapters/` and promoted rules to `runbooks/pitfalls.md`.
6. Open `projects/wiki/` with `projects/wiki/corrections.md` as the inbox (later unified into `briefs/later/` in [[decisions/004-dataview-directory-lanes]]).

## Hard Invariants
- OpenSpec `tasks.md` in a target repository stays the only mutable product task list.
- Tracked files stay free of machine-local paths, hosts, and secrets.
- An inbox row does not change a runbook until an operator promotes it.
- This brief does not edit the frozen `#77` plan.

## Non-Goals
- Publishing this vault.
- Implementing issue `#77`.
- Replacing the copy-paste resume line with a skill trigger before `release-train-supervisor` ships.

## Done Looks Like
- `node scripts/wiki-check.mjs` passes.
- `node scripts/wiki.mjs reconcile` matches `main`, the open issue, and the dirty `#77` worktree.
- `projects/wiki/corrections.md` holds the promoted duplication fix and the still-open `#77` hot-cache mismatch.
