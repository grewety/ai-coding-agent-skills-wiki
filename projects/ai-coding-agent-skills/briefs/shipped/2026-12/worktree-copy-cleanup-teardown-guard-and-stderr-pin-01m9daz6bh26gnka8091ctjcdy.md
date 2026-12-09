---
title: Change Brief — Worktree Copy Cleanup Teardown Guard and Stderr Pin
type: brief
project: ai-coding-agent-skills
slug: worktree-copy-cleanup-teardown-guard-and-stderr-pin
change_id: worktree-copy-cleanup-teardown-guard-and-stderr-pin-01m9daz6bh26gnka8091ctjcdy
github_issue: 456
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "457, 459"
worktree_head: 29460a5fd116c83a9e911d17daa6eeceb8838c89
next_action: "Merged PR #457 (29460a5f); awaiting PR #458 for combined archive PR"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 29460a5f
receipt_sha256: none
summary: "Guarded displacedCopy cleanup in finally with force and error handling and anchored regular-file refusal stderr on is not a symlink or junction (PR #457 merged at 29460a5f, 13/13 green 0 flakes, 0-finding 41s Claude R1 approve, archived in PR #459 at d8486ee1)"
---

# Change Brief: Worktree Copy Cleanup Teardown Guard and Stderr Pin

## Goal

Close both Wave 46-B Claude Opus 5.5 R1 low advisories (`09e29adf`) in `tests/worktree-lifecycle.test.mjs`, 100% file/spec disjoint from sibling Wave 47 brief `ci-w46-shard-recalibration-and-low-touch-delivery-split-01m9daz691zazkxqthkceqjje7`:

1. **Guard `displacedCopy` cleanup in `finally` against masking `try` assertion failures (`tests/worktree-lifecycle.test.mjs:333`, Wave 46-B Low #1):**
   - Pass `{ recursive: true, force: true }` and guard cleanup errors in the `finally` block removing `displacedCopy` (while still removing `displacedCopy` cleanly on normal execution and letting `t.after` own fallback root cleanup) so a transient Windows sharing/permission error during teardown can never mask a primary assertion failure from the `try` block.

2. **Tightly anchor the regular-file refusal stderr assertion (`tests/worktree-lifecycle.test.mjs:348`, Wave 46-B Low #2):**
   - Anchor the regular-file rejection stderr pattern explicitly on `'is not a symlink or junction'` (matching `scripts/worktree-lifecycle.mjs:274` verbatim) rather than the looser `/Worktree node_modules .* for a real directory/`.

## Problem Statement

Observed in Wave 46-B Claude Opus 5.5 R1 review (`09e29adf`):
- `tests/worktree-lifecycle.test.mjs:333` calls `fs.rmSync(displacedCopy, { recursive: true })` without `force` or error guarding in `finally`, which could replace a primary `try` assertion failure if a transient Windows sharing error occurs.
- `tests/worktree-lifecycle.test.mjs:348` matches `/Worktree node_modules .* for a real directory/` instead of pinning the exact `'is not a symlink or junction'` refusal phrase from `scripts/worktree-lifecycle.mjs:274`.

## Scope

1. Focused teardown guard and exact stderr anchor updates in `tests/worktree-lifecycle.test.mjs`.
2. Minimal coherent OpenSpec change artifacts (`openspec/changes/worktree-copy-cleanup-teardown-guard-and-stderr-pin-01m9daz6bh26gnka8091ctjcdy/`) preserving all normative `SHALL` verbs and all 9 scenarios in `worktree-readonly-review` verbatim.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 47 brief `ci-w46-shard-recalibration-and-low-touch-delivery-split-01m9daz691zazkxqthkceqjje7`).
- Never weaken any normative `SHALL` verb in `worktree-readonly-review`.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard*`, `tests/fixture-*.json`, `tests/low-touch-delivery.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- Both Wave 46-B Claude R1 low advisories are closed cleanly in `tests/worktree-lifecycle.test.mjs`, `node --test tests/worktree-lifecycle.test.mjs` passes 100%, and `openspec validate --all --strict` + `check-candidate.mjs` pass with 0 headroomAlerts.
