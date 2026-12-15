---
title: Change Brief — Aikido Change-Guard Hardening and Bounded-Worker Test Determinism
type: brief
project: ai-coding-agent-skills
slug: aikido-change-guard-and-worker-test-hardening
change_id: aikido-change-guard-and-worker-test-hardening-01m8sr03mfrck8zv5cpkehh58e
github_issue: 143
lane: shipped
status: shipped
stage: pr-checks
prs: "#154, #155"
worktree_head: be614ab
next_action: "Wait for PR #154 checks + Aikido Deep Review to settle, then squash-merge and archive"
scope_paths: skills/software-development/openspec-delivery/scripts/change-guard.mjs, tests/bounded-worker.test.mjs, tests/change-guard.test.mjs
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: ddc823a
receipt_sha256: none
summary: "Hardened change-guard cleanliness/ignored-dependency gate and inventory bounds, and fixed bounded-worker.test.mjs CI flake (closes #140, #143)"
---

# Change Brief: Aikido Change-Guard Hardening and Bounded-Worker Test Determinism

## Goal
Harden `skills/software-development/openspec-delivery/scripts/change-guard.mjs` against Aikido issues `#140` (gitignored dependency overrides bypassing cleanliness gate) and `#143` (unbounded contributor planning inventories), and eliminate the flaky CI timing window in `tests/bounded-worker.test.mjs` (`opt-in teardown grace requires natural quiescence within the worker limits`).

## Scope
- `skills/software-development/openspec-delivery/scripts/change-guard.mjs`:
  1. **Cleanliness gate vs. ignored dependency files (`#140`, Aikido `1151615165`):** Inspect `git status --ignored --porcelain` (or equivalent targeted check) in `change-guard.mjs` to reject stray gitignored executable/dependency overrides (such as local `node_modules` or unapproved ignored files inside the change worktree) that could alter shared verification.
  2. **Bounded planning inventory reads (`#143`, Aikido `1151615147`):** Enforce explicit file-count and byte-size bounds when loading contributor-controlled planning inventories in `guard-worker`, failing closed before exhausting memory/CPU.
- `tests/bounded-worker.test.mjs`: widen or make deterministic the `opt-in teardown grace requires natural quiescence within the worker limits` timing window (observed flaking on GitHub Actions PR `#147` run `46740904223`) without weakening the behavioral assertion.
- `tests/change-guard.test.mjs` (or existing guard test file): add focused regression tests for ignored-dependency rejection and planning inventory bounds.

## Hard Invariants
- Keep `openspec-delivery` within the 50-file package ceiling and `change-guard.mjs` `<= 55,000` bytes.
- Preserve cross-platform (`linux`, `darwin`, `win32`) behavior and zero-finding `opengrep` status on changed code (`addedFindings: 0` vs `main`).

## Non-Goals
- No changes to `terminal-adapters.mjs` or `.github/workflows/publish-skills.yml`.

## Done Looks Like
- `change-guard.mjs` rejects ignored dependency overrides and oversized planning inventories fail-closed, `tests/bounded-worker.test.mjs` is deterministic on shared CI runners, and all repository gates pass.
