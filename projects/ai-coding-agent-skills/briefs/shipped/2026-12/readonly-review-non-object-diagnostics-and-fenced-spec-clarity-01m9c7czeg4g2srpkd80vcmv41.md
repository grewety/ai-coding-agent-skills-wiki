---
title: Change Brief — Readonly-Review Non-Object Diagnostics and Fenced Spec Clarity
type: brief
project: ai-coding-agent-skills
slug: readonly-review-non-object-diagnostics-and-fenced-spec-clarity
change_id: readonly-review-non-object-diagnostics-and-fenced-spec-clarity-01m9c7czeg4g2srpkd80vcmv41
github_issue: "#406"
prs: "#407"
lane: shipped
status: shipped
stage: pending-archive
next_action: "Archive in combined Wave 37 OpenSpec archive PR once PR #408 merges"
worktree_head: c28fc46a7c02654b59f55f7c4d31c63e5830a402
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: c28fc46a
receipt_sha256: none
summary: "Refined --check-candidate fail-closed diagnostics in run-readonly-review.mjs to distinguish empty files, top-level non-object JSON values, and leading non-JSON banners, and clarified fenced JSON unwrapping precedence plus verify-pages-parity --concurrency -- --help in worktree-readonly-review spec (PR #407, archive PR #409)."
---

# Change Brief: Readonly-Review Non-Object Diagnostics and Fenced Spec Clarity

## Goal

Close all three remaining Wave 36-B and Archive PR `#404` Claude Opus 5.5 R1 low advisories (`b7b67c7c`, `c8bb4360`), 100% file/spec disjoint from sibling Wave 37 brief `ci-w36-shard-recalibration-fixture-expansion-and-csc-backoff-01m9c7czch6w9cdf2bez41mjwh`:

1. **Refine `--check-candidate` empty and non-object JSON diagnostics (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Close Wave 36-B Claude R1 Low #1: `scripts/run-readonly-review.mjs` currently emits `"Remove any leading output, such as an npm run banner"` even when `--check-candidate` points to an empty/whitespace-only file or a valid top-level JSON array/scalar (`[]`, `123`, `"text"`), which is misleading when no leading banner exists.
   - Update `scripts/run-readonly-review.mjs` to emit distinct, accurate fail-closed diagnostics for:
     - empty/whitespace-only `--check-candidate` files (naming the path and stating the file is empty),
     - top-level non-object JSON values such as arrays or scalars (naming the path and stating it must be a JSON object), and
     - non-JSON leading output such as an `npm run` script banner (retaining the actionable hint to run `node scripts/check-candidate.mjs --json` or `--out` / `npm run --silent`).
   - Update/add focused unit tests in `tests/run-readonly-review.test.mjs` covering all three failure modes plus strict duplicate-key rejection.

2. **Clarify fenced JSON unwrapping and `verify-pages-parity.mjs --concurrency -- --help` in `worktree-readonly-review` delta spec:**
   - Close Archive PR `#404` Claude R1 Low #1: explicitly state in `Candidate report JSON diagnostics` (`specs/worktree-readonly-review/spec.md`) that a single optional leading BOM and single fenced JSON block are unwrapped before applying the JSON object check, eliminating any apparent contradiction with the existing `Accept one leading BOM` scenario.
   - Close Wave 36-B Claude R1 Low #2: add an explicit scenario in `specs/worktree-readonly-review/spec.md` covering fail-closed rejection of `verify-pages-parity.mjs --concurrency -- --help` (already implemented and tested in `tests/pages-parity.test.mjs`).

## Problem Statement

Observed in Wave 36-B (`b7b67c7c`) and Archive PR `#404` (`c8bb4360`) Claude Opus 5.5 R1 reviews:
- Empty files and top-level JSON arrays/scalars passed to `--check-candidate` receive a misleading `"Remove any leading output, such as an npm run banner"` error.
- `openspec/specs/worktree-readonly-review/spec.md` states both that fenced JSON is accepted and that `--check-candidate` rejects input not starting with `{`, without stating that fence unwrapping happens before the object check, and lacks a normative scenario for `verify-pages-parity.mjs --concurrency -- --help`.

## Scope

1. Distinct fail-closed diagnostics for empty, non-object JSON, and banner-prefixed `--check-candidate` files in `scripts/run-readonly-review.mjs` + unit tests in `tests/run-readonly-review.test.mjs`.
2. OpenSpec change artifacts under `openspec/changes/readonly-review-non-object-diagnostics-and-fenced-spec-clarity-01m9c7czeg4g2srpkd80vcmv41/` with delta spec updates under `specs/worktree-readonly-review/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 37 brief `ci-w36-shard-recalibration-fixture-expansion-and-csc-backoff-01m9c7czch6w9cdf2bez41mjwh`).
- `run-readonly-review.mjs` MUST remain strictly fail-closed on empty, non-object, banner-prefixed, malformed, and duplicate-key `--check-candidate` files.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `run-readonly-review.mjs` gives accurate, distinct fail-closed diagnostics for empty, non-object JSON, and banner-prefixed `--check-candidate` files, `worktree-readonly-review` delta spec reconciles fenced-JSON unwrapping and documents `verify-pages-parity.mjs --concurrency -- --help`, and all targeted + candidate gates pass.
