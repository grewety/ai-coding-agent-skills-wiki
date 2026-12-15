---
title: Change Brief — Worktree Spec Retirement Clarity and Copy Cleanup Coverage
type: brief
project: ai-coding-agent-skills
slug: worktree-spec-retirement-clarity-and-copy-cleanup-coverage
change_id: worktree-spec-retirement-clarity-and-copy-cleanup-coverage-01m9d4sa18r8mrbdpwz1r7s9qf
github_issue: 446
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "447, 449"
worktree_head: null
next_action: "Archive together with W45-A after PR #448 merges"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 64be6a34
receipt_sha256: none
summary: Clarified mode-qualified retirement spec wording within 499 chars and added symlink/junction substitution fail-closed regression test for --remove-copied-node-modules
---

# Change Brief: Worktree Spec Retirement Clarity and Copy Cleanup Coverage

## Goal

Close Wave 44-B Claude Opus 5.5 R1 low advisory #1 (`ca0728f5`) on `worktree-readonly-review` and harden copy-removal retirement safety coverage in `tests/worktree-lifecycle.test.mjs`, 100% file/spec disjoint from sibling Wave 45 brief `ci-w44-shard-recalibration-and-readonly-review-tail-split-01m9d4s9z8gbe508bhvxnkapqt`:

1. **Clarify link/copy-removal retirement mode wording in `specs/worktree-readonly-review/spec.md` (Wave 44-B Claude R1 Low #1):**
   - Replace the compressed `'Link and copy-removal retirement SHALL verify the primary YAML package witness'` wording (which could be misread as retiring a link rather than retiring in link mode) with clear mode-qualified wording (e.g., `'Retirement in link or copy-removal mode SHALL verify the primary YAML package witness'`, staying strictly within the OpenSpec 500-character requirement limit) while preserving `'Existing link and skip modes SHALL retain their behavior'`, all restored phrases (`as a mode mutually exclusive with either explicit dependency link option`, `lifecycle CLI`, `YAML package witness`), both normative `SHALL` statements on copied-link containment and dangling/escaping links, and all eight scenarios verbatim.

2. **Add symlink/junction-substitution rejection coverage for `--remove-copied-node-modules` retirement (`tests/worktree-lifecycle.test.mjs`):**
   - Add a focused regression test verifying that retiring a copied worktree with `--remove-copied-node-modules` fails closed (refusing recursive deletion and preserving the link target) if the worktree's `node_modules` directory was replaced by a symlink/junction pointing outside the worktree (touching `scripts/worktree-lifecycle.mjs` only if needed).

## Problem Statement

Observed in Wave 44-B Claude Opus 5.5 R1 review (`ca0728f5`):
- Shortening `'In link and copy-removal modes, retirement SHALL verify the primary YAML package witness'` to `'Link and copy-removal retirement SHALL verify the primary YAML package witness'` stayed under the 500-character limit, but `'Link ... retirement'` reads less clearly than explicitly qualifying the mode (`'Retirement in link or copy-removal mode...'`).
- Copy-removal retirement safety against a substituted symlink/junction at `node_modules` benefits from an explicit deterministic regression test.

## Scope

1. Coherent `worktree-readonly-review` OpenSpec delta spec clarifying mode-qualified retirement wording while staying `<= 500` characters and keeping all normative `SHALL` guarantees and eight scenarios verbatim.
2. Focused regression test in `tests/worktree-lifecycle.test.mjs` verifying fail-closed rejection when `node_modules` is a symlink/junction during `--remove-copied-node-modules` retirement (plus minimal fix in `scripts/worktree-lifecycle.mjs` only if needed).

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 45 brief `ci-w44-shard-recalibration-and-readonly-review-tail-split-01m9d4s9z8gbe508bhvxnkapqt`).
- Existing `--link-node-modules`, `--copy-node-modules`, primary witness integrity, and symlink/junction containment invariants remain fail-closed with zero regressions.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard*`, `tests/fixture-*.json`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- Wave 44-B Claude R1 Low #1 is closed with unambiguous mode-qualified retirement wording inside the 500-character validator limit, `--remove-copied-node-modules` rejects a substituted symlink/junction fail-closed with deterministic test coverage, and all targeted + candidate gates pass.
