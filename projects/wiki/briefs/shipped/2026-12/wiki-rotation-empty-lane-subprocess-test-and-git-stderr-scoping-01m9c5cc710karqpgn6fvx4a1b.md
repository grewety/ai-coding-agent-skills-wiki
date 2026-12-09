---
title: Change Brief — Session-Rotation Empty-Lane Subprocess Test and Git Stderr Scoping
type: brief
project: wiki
slug: wiki-rotation-empty-lane-subprocess-test-and-git-stderr-scoping
change_id: wiki-rotation-empty-lane-subprocess-test-and-git-stderr-scoping-01m9c5cc710karqpgn6fvx4a1b
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: 02b13178f7aa8e4bf0edef9386bdc921e1c24730
next_action: Driver W36-C implementing empty-lane subprocess test and git stderr scoping
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 5d9e7628b10f8c5b1e531e39d17cf4c061eae234
receipt_sha256: none
summary: Added real-subprocess wave-plan empty-next-lane fail-closed coverage (with strict empty-lane rejection) and stderr-only git failure diagnostic scoping in session-rotation.mjs (Claude Opus 5.5 R1 approved).
---

# Change Brief: Session-Rotation Empty-Lane Subprocess Test and Git Stderr Scoping

## Goal

Close both actionable Wave 35-C Claude Opus 5.5 R1 low advisories (`fca6832`) in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Add a real-subprocess `wiki.mjs wave-plan` empty-`next/`-lane fail-closed test (`scripts/session-rotation.test.mjs`):**
   - Wave 35-C Claude R1 Low #1 noted that the real `wiki.mjs wave-plan` subprocess test only exercised an invalid `--auto-promote` option, not an empty `next/` lane or failing plan.
   - Add a deterministic test invoking real `scripts/wiki.mjs wave-plan` through `executeRotation` against an isolated temp vault whose `next/` lane is empty (and/or has no eligible parallel/single briefs), verifying `{ ok: false, safeToRetirePredecessor: false }`, zero created `handover.md` / `rotation-prompt.md` files, and zero pane commands executed (working from both worktree CWD and external CWD).

2. **Scope `git status`/`git worktree` failure diagnostics to `stderr` cleanly (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Wave 35-C Claude R1 Low #2 noted that reusing `formatRunnerDiagnostic` for `git status` and `git worktree` introduced a quiet stdout-fallback change that could leak bulky porcelain file lists from failed git commands into rotation failure reasons.
   - Support an explicit `{ fallbackToStdout: false }` option (or dedicated `stderr`-only helper) for `git status` / `git worktree` failure formatting while keeping `stderr || stdout` fallback for `wave-plan`, Orca, and Herdr failures, ensuring clean no-trailing-`: ` formatting everywhere, and update/add focused unit tests in `scripts/session-rotation.test.mjs` verifying `git status` / `git worktree` do not leak stdout into failure reasons while still handling Buffer/empty/missing stderr cleanly.

## Problem Statement

Observed in Wave 35-C Claude Opus 5.5 R1 review (`fca6832`):
- Real-subprocess `wiki.mjs wave-plan` fail-closed testing only covered invalid CLI flags (`--auto-promote`), not an empty `next/` lane.
- `git status` and `git worktree` failure formatting now falls back to porcelain `stdout`, which can include noisy file/worktree listings instead of clean `stderr` diagnostics.

## Scope

1. Explicit `stderr`-only diagnostic scoping for `git status` / `git worktree` (preserving no-trailing-`: ` formatting and Buffer/empty normalization) in `scripts/session-rotation.mjs`.
2. Real-subprocess empty-`next/`-lane fail-closed non-artifact test and `git` stderr-only unit tests in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: dirty checkouts, leftover worktrees, empty `next/` lanes, invalid `wave-plan` outputs, or pane creation failures MUST return `{ ok: false, safeToRetirePredecessor: false }`, write zero rotation artifacts on preflight/wave-plan failure, and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- Real `wiki.mjs wave-plan` empty-`next/`-lane fail-closed behavior and `git` stderr-only diagnostic scoping are implemented and covered by dual-CWD tests, and `wiki-check --strict` passes with 0 warnings.
