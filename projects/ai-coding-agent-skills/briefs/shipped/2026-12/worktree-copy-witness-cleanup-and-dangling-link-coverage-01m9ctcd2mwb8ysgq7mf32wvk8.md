---
title: Change Brief — Worktree Copy Witness Cleanup and Dangling Link Coverage
type: brief
project: ai-coding-agent-skills
slug: worktree-copy-witness-cleanup-and-dangling-link-coverage
change_id: worktree-copy-witness-cleanup-and-dangling-link-coverage-01m9ctcd2mwb8ysgq7mf32wvk8
github_issue: 426
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
next_action: Driver implementing copy-mode witness check, failure cleanup, and dangling-link coverage (#426)
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: d451b403a13782d2996a3bac76a26d57f650f035
receipt_sha256: none
prs: "427, 429"
summary: "Captured primary node_modules integrity witness in copy-removal retire mode, added staging cleanup and worktree-created diagnostics on copy failure, and added dangling-link and intra-worktree-link regression tests."
---

# Change Brief: Worktree Copy Witness Cleanup and Dangling Link Coverage

## Goal

Close all three Wave 40-B Claude Opus 5.5 R1 low advisories (`c298d9f8`) on `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, and `worktree-readonly-review`, 100% file/spec disjoint from sibling Wave 41 brief `ci-w40-shard-recalibration-and-briefs-cohort-hardening-01m9ctcd00436cwr7w0zeetmbz`:

1. **Record and verify the primary `node_modules` integrity witness in copy-removal retire mode (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`):**
   - Close Wave 40-B Claude R1 Low #1 (`scripts/worktree-lifecycle.mjs:294`): currently when `retire --remove-copied-node-modules` removes a copied local `node_modules` directory, the primary `yaml` package witness is never captured (`target = null` at line 261) and the post-retire integrity comparison is skipped.
   - Capture the primary `node_modules` witness whenever primary `node_modules` exists — in both link mode and `--remove-copied-node-modules` mode — and verify it remains untouched after retirement completes.

2. **Make `copyDependencies` failures report created worktree/branch and clean up partial staging dirs (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`):**
   - Close Wave 40-B Claude R1 Low #2 (`scripts/worktree-lifecycle.mjs:206`): when `copyDependencies` fails after `git worktree add`, clean up any `.node-modules-*` staging directory inside the worktree root cleanly and include a clear operator diagnostic noting that the worktree and branch were already created (matching the link path).

3. **Add dangling-link and intra-worktree-link regression tests (`tests/worktree-lifecycle.test.mjs`, `specs/worktree-readonly-review/spec.md`):**
   - Close Wave 40-B Claude R1 Low #3 (`tests/worktree-lifecycle.test.mjs:179`): add focused regression tests covering:
     - dangling (unresolved) links in the primary copy source during `create --copy-node-modules` (must refuse),
     - dangling (unresolved) links inside the local `node_modules` directory during `retire --remove-copied-node-modules` (must refuse),
     - an intra-worktree link inside copied `node_modules` targeting another path inside the worktree outside `node_modules` (pinning the exact containment contract in `specs/worktree-readonly-review/spec.md`).

## Problem Statement

Observed in Wave 40-B Claude Opus 5.5 R1 review (`c298d9f8`):
- Copy-removal retirement skipped the primary `yaml` witness integrity check.
- `copyDependencies` failures omitted the `"worktree was created"` operator note and could leave `.node-modules-*` staging remnants.
- Dangling links (source & retire) and intra-worktree links outside `node_modules` lacked direct regression test coverage.

## Scope

1. Primary `node_modules` witness verification in copy-removal retirement and failure cleanup/diagnostics in `scripts/worktree-lifecycle.mjs`.
2. Focused regression tests in `tests/worktree-lifecycle.test.mjs` and coherent `worktree-readonly-review` OpenSpec delta spec.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 41 brief `ci-w40-shard-recalibration-and-briefs-cohort-hardening-01m9ctcd00436cwr7w0zeetmbz`).
- Existing `--link-node-modules`, `--copy-node-modules`, and symlink/junction containment invariants remain fail-closed with zero regressions.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-*.json`, `tests/delivery-operations-briefs.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- All three Wave 40-B Claude R1 low advisories are resolved with regression tests in `tests/worktree-lifecycle.test.mjs`, `worktree-readonly-review` spec matches 100%, and all targeted + candidate gates pass.
