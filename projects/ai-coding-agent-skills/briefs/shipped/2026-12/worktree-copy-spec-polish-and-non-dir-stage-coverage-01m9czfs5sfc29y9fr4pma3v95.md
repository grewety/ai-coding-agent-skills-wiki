---
title: Change Brief — Worktree Copy Spec Polish and Non-Directory Staging Coverage
type: brief
project: ai-coding-agent-skills
slug: worktree-copy-spec-polish-and-non-dir-stage-coverage
change_id: worktree-copy-spec-polish-and-non-dir-stage-coverage-01m9czfs5sfc29y9fr4pma3v95
github_issue: "#436"
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "#437, #439"
next_action: Waiting for W43-A merge for combined Wave 43 OpenSpec archive PR
worktree_head: null
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 305ce1a
receipt_sha256: none
summary: "Closed all 3 Wave 42-B R1 advisories: polished worktree-readonly-review wording, added non-directory staging cleanup guard regression test, and removed fixture-depth staging path coupling (PR #437, archive PR #439)."
---

# Change Brief: Worktree Copy Spec Polish and Non-Directory Staging Coverage

## Goal

Close all three Wave 42-B Claude Opus 5.5 R1 low advisories (`dfafb479`) on `tests/worktree-lifecycle.test.mjs` and `worktree-readonly-review`, 100% file/spec disjoint from sibling Wave 43 brief `ci-w42-shard-recalibration-and-lineage-decomposition-01m9czfs3p49r85twp79pf78qe`:

1. **Polish requirement wording in `specs/worktree-readonly-review/spec.md` (Wave 42-B Claude R1 Low #1):**
   - Restore the clearer mutual-exclusion and subject phrasing (`as a mode mutually exclusive with either explicit dependency link option`, `lifecycle CLI`, `YAML package witness`) in `### Requirement: Isolated worktree dependencies` while keeping the explicit normative `SHALL` statements (`Copied links SHALL resolve within the copy` and `Dangling or escaping source links SHALL prevent copying before worktree or branch creation`) and all eight scenarios intact.

2. **Cover the non-directory staging cleanup guard (`tests/worktree-lifecycle.test.mjs`, Wave 42-B Claude R1 Low #2):**
   - Add a focused deterministic regression test exercising the `Expected a staging directory` branch (`scripts/worktree-lifecycle.mjs:177`) where `checkedPath` encounters a non-directory staging entry during failed-copy cleanup, asserting the staging path, guard error, preserved original `cause`, and worktree/branch context.

3. **Remove fixture-depth coupling when deriving the staging path (`tests/worktree-lifecycle.test.mjs`, Wave 42-B Claude R1 Low #3):**
   - Replace the hardcoded two-level `path.dirname(path.dirname(destination))` assumption in the staging cleanup-failure test with direct capture from `mkdtempSync` or `.node-modules-*` entry discovery in the worktree so fixture layout changes cannot silently break the test helper.

## Problem Statement

Observed in Wave 42-B Claude Opus 5.5 R1 review (`dfafb479`):
- Three phrases in `worktree-readonly-review` (`exclusively of explicit link options`, `CLI`, `YAML witness`) became slightly less clear than the prior base wording.
- The non-directory staging cleanup branch (`Expected a staging directory`) has no regression test.
- The `rmSync` failure test derives the staging directory via two `path.dirname` calls tied to `node_modules/yaml/package.json`.

## Scope

1. Deterministic non-directory staging regression test and `mkdtempSync`/directory-discovery staging path derivation in `tests/worktree-lifecycle.test.mjs` (plus minimal guard/export touch in `scripts/worktree-lifecycle.mjs` only if needed).
2. Coherent `worktree-readonly-review` OpenSpec delta spec polishing wording while preserving normative `SHALL` guarantees.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 43 brief `ci-w42-shard-recalibration-and-lineage-decomposition-01m9czfs3p49r85twp79pf78qe`).
- Existing `--link-node-modules`, `--copy-node-modules`, primary witness integrity, and symlink/junction containment invariants remain fail-closed with zero regressions.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard*`, `tests/fixture-*.json`, `tests/item55-*.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- All three Wave 42-B Claude R1 low advisories are closed with cross-platform regression tests and polished `worktree-readonly-review` wording, and all targeted + candidate gates pass.
