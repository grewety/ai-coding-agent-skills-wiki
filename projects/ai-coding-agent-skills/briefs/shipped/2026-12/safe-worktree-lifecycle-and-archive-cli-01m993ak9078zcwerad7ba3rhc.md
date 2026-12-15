---
title: Change Brief — Safe Cross-Platform Worktree Lifecycle and Frontmatter-Safe Archive CLI
type: brief
project: ai-coding-agent-skills
slug: safe-worktree-lifecycle-and-archive-cli
change_id: safe-worktree-lifecycle-and-archive-cli-01m993ak9078zcwerad7ba3rhc
github_issue: 292
prs: "294, 295, 296, 297"
lane: shipped
status: shipped
stage: merged
worktree_head: 33b7a877
next_action: "PR #295 squash-merged at 33b7a877 (live-dogfooded worktree-lifecycle retire ok); awaiting combined Wave 16 archive PR (Closes #292)"
track: loop-improvement
priority: 70
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, skills/software-development/openspec-delivery/scripts/archive-change.mjs
scope_specs: openspec-protected-finish
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 777ebe1af52b99ac67df9854730f9abc01881e83
receipt_sha256: none
summary: "Wave 16 shipped CI concurrency + contract self-gates + review runner hardening (#294), safe worktree-lifecycle & archive-change CLIs (#295), direct node --test isolation (#296), and combined archive (#297)"
---

# Change Brief: Safe Cross-Platform Worktree Lifecycle and Frontmatter-Safe Archive CLI

## Goal

Ship one safe cross-platform worktree create/retire helper (`scripts/worktree-lifecycle.mjs`) and harden `archive-change.mjs` so Windows `node_modules` junctions can never accidentally empty the primary checkout and newly promoted OpenSpec specs always get valid YAML frontmatter automatically before archive PR creation.

## Problem Statement

Observed across Waves 11–13:
- During Wave 12 cleanup on Windows, a failed `rmdir` on a linked worktree's `node_modules` junction followed by recursive directory removal traversed the junction and emptied primary `ai-coding-agent-skills/node_modules`, breaking `validate:openspec` until `npm ci` restored it.
- During Wave 11 archive closeout, `openspec archive --yes` promoted two new specs (`worktree-readonly-review` and `wiki-checkout-hygiene`) without required YAML frontmatter, requiring a manual patch to pass `validate:openspec`.
- Every wave repeated ~20 lines of ad-hoc PowerShell for worktree creation, `mklink /J`, unlinking, branch pruning, `ff-only`, and `openspec/`-only diff verification.

## Scope

1. Implement `scripts/worktree-lifecycle.mjs` with `create` and `retire` subcommands:
   - `create`: verifies primary checkout is clean and fast-forwarded, creates linked worktree + safe `node_modules` junction/symlink.
   - `retire`: verifies whether `<worktree>/node_modules` is a symlink/junction reparse point, unlinks it non-recursively, **explicitly verifies `!(existsSync(<worktree>/node_modules))` (fail-closed — refuses recursive deletion if still present!)**, removes worktree, prunes branch, fast-forwards primary `main`, and verifies primary `node_modules` integrity (`yaml` resolvable).
2. Enhance archive automation (`skills/software-development/openspec-delivery/scripts/archive-change.mjs` or sibling helper without exceeding `50` package files) so after `openspec archive --yes` it automatically checks newly created `openspec/specs/<cap>/spec.md` files for required YAML frontmatter, injects valid metadata if missing, validates `openspec validate --all --strict` + `validate:openspec --require-issue`, and enforces `openspec/`-only diff for fast-path archive PRs.
3. Add deterministic unit tests in `tests/worktree-lifecycle.test.mjs` covering junction/symlink unlink safety (asserting target `node_modules` is never touched!) and promoted-spec frontmatter validation.

## Hard Invariants

- Never follows symlinks or Windows directory junctions during deletion under any failure mode.
- Preserves `openspec-delivery <= 50` files and byte-identical shared scripts.
- Keeps archive PRs strictly record-only under `openspec/` (`Closes #<issue>` only on archive PRs).

## Non-Goals

- Auto-merging PRs without green CI / Aikido checks.

## Done Looks Like

- `worktree-lifecycle.mjs create` / `retire` safely manages linked worktrees across Windows/macOS/Linux with zero junction hazards.
- Archive closeout guarantees valid YAML frontmatter on newly promoted specs in one command.
- Full 3-OS CI, `verify`, and Aikido pass cleanly.
