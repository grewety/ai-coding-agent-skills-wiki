---
title: Change Brief — Worktree Copy Normative Spec and Cleanup Failure Coverage
type: brief
project: ai-coding-agent-skills
slug: worktree-copy-normative-spec-and-cleanup-failure-coverage
change_id: worktree-copy-normative-spec-and-cleanup-failure-coverage-01m9cwd0w8tx1dpm8bk97y3jw1
github_issue: 431
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
next_action: Driver implementing worktree copy normative SHALL spec and cleanup/target-survival coverage (#431)
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: c2fd37d8c404d01be2b7ac413a427d71479c5702
receipt_sha256: none
prs: "432, 434"
summary: "Restored explicit normative SHALL wording for copied links and dangling/escaping source links in worktree-readonly-review, added staging cleanup-failure regression test, and directly verified linked-worktree witness survival (PR #432, archive PR #434)"
---

# Change Brief: Worktree Copy Normative Spec and Cleanup Failure Coverage

## Goal

Close all three Wave 41-B Claude Opus 5.5 R1 low advisories (`19c4c08f`) on `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, and `worktree-readonly-review`, 100% file/spec disjoint from sibling Wave 42 brief `ci-w41-shard-recalibration-and-lineage-fixture-sharding-01m9cwd0qkcawew81qbacvdqxt`:

1. **Restore explicit normative `SHALL` wording for dangling/escaping source links (`specs/worktree-readonly-review/spec.md`):**
   - Close Wave 41-B Claude R1 Low #1 (`specs/worktree-readonly-review/spec.md:5`): Wave 41 replaced `"Links in the copied tree SHALL resolve within the copy, and a dangling or escaping source link SHALL prevent the copy"` with the softer `"rebase eligible links within the copy"`. Restore explicit normative `SHALL` statements in the `Isolated worktree dependencies` requirement body guaranteeing that links in the copied tree resolve within the copy and that any dangling or escaping source link prevents the copy, keeping all existing scenarios intact.

2. **Add regression test coverage for staging cleanup failure (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`):**
   - Close Wave 41-B Claude R1 Low #2 (`scripts/worktree-lifecycle.mjs:180`): add focused deterministic unit coverage exercising the staging cleanup-failure branch (where `.node-modules-*` staging is not a directory or cleanup fails), asserting that the error reports the staging path, the cleanup error, the preserved original `cause`, and the created worktree/branch context.

3. **Directly verify linked-worktree target survival during copied `node_modules` retirement (`tests/worktree-lifecycle.test.mjs`):**
   - Close Wave 41-B Claude R1 Low #3 (`tests/worktree-lifecycle.test.mjs:262`): strengthen the intra-worktree link retirement test to verify directly that the worktree's own link target (`tracked/witness` inside the linked worktree) survives the copied `node_modules` removal step before `git worktree remove` executes (not only checking the primary checkout's copy).

## Problem Statement

Observed in Wave 41-B Claude Opus 5.5 R1 review (`19c4c08f`):
- The `Isolated worktree dependencies` requirement body lost explicit `SHALL` wording for rejecting dangling/escaping source links.
- The staging cleanup-failure error branch had no direct regression test.
- The intra-worktree link retirement test checked primary `tracked/witness` rather than directly proving the linked worktree's own target survived copied `node_modules` removal.

## Scope

1. Deterministic cleanup-failure seam/guard if needed in `scripts/worktree-lifecycle.mjs`.
2. Direct cleanup-failure and worktree-target survival regression tests in `tests/worktree-lifecycle.test.mjs`.
3. Coherent `worktree-readonly-review` OpenSpec delta spec restoring explicit normative `SHALL` wording.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 42 brief `ci-w41-shard-recalibration-and-lineage-fixture-sharding-01m9cwd0qkcawew81qbacvdqxt`).
- Existing `--link-node-modules`, `--copy-node-modules`, primary witness integrity, and symlink/junction containment invariants remain fail-closed with zero regressions.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-*.json`, `tests/item55-*.test.mjs`, `tests/delivery-operations-briefs.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- All three Wave 41-B Claude R1 low advisories are closed with cross-platform regression tests and explicit normative `SHALL` spec wording, and all targeted + candidate gates pass.
