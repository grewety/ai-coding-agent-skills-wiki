---
title: Change Brief — CLI Help Dash Edge Cases and Readonly-Review JSON Diagnostic
type: brief
project: ai-coding-agent-skills
slug: cli-help-dash-edge-cases-and-readonly-review-json-diagnostic
change_id: cli-help-dash-edge-cases-and-readonly-review-json-diagnostic-01m9c5cc51yqp404g0n646b0fx
github_issue: 401
prs: "402, 404"
lane: shipped
status: shipped
stage: merged
worktree_head: 0d15a546fc9b2166cc7759afbec184b2ea9f10f3
next_action: "Merged PR #402 (0d15a546); awaiting W36-A PR #403 merge for combined OpenSpec archive PR"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, scripts/verify-pages-parity.mjs, tests/pages-parity.test.mjs, scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 0d15a546fc9b2166cc7759afbec184b2ea9f10f3
receipt_sha256: none
summary: "Added fail-closed --check-candidate non-JSON diagnostic in run-readonly-review.mjs and <string-option> -- --help comments/regression tests in worktree-lifecycle.mjs and verify-pages-parity.mjs (PR #402, archive PR #404)."
---

# Change Brief: CLI Help Dash Edge Cases and Readonly-Review JSON Diagnostic

## Goal

Eliminate two concrete CLI ergonomics and review-pipeline friction points observed during Wave 35 execution and W35-B Claude Opus 5.5 R1 review (`b50007f`), 100% file/spec disjoint from sibling Wave 36 brief `ci-w35-shard-recalibration-fixture-expansion-and-csc-retry-01m9c5cc33capxsnstcs6j91qr`:

1. **Actionable `--check-candidate` JSON diagnostic in `scripts/run-readonly-review.mjs` (`tests/run-readonly-review.test.mjs`):**
   - During Wave 35, piping `npm run check:candidate -- --base <sha> --json` to a file included npm's leading `> ...` script banner, causing `scripts/run-readonly-review.mjs --check-candidate <file>` to fail with the opaque error `Invalid or duplicate JSON fields` instead of explaining that the file contains non-JSON leading output (such as an `npm run` banner) and hinting to run `node scripts/check-candidate.mjs --json` directly (or `npm run --silent`).
   - Update `scripts/run-readonly-review.mjs` so that when `--check-candidate <path>` fails JSON parsing because of non-JSON leading/non-object text (e.g., npm banner lines), it fails closed with an explicit, actionable diagnostic naming the `--check-candidate` path and suggesting `node scripts/check-candidate.mjs --json` (never silently stripping arbitrary non-JSON text).
   - Add focused unit tests in `tests/run-readonly-review.test.mjs` verifying fail-closed behavior and the actionable diagnostic on an `npm run`-banner-prefixed `--check-candidate` file while keeping strict JSON validation intact.

2. **Explicit regression coverage & comments for option-value `--` edge cases in `scripts/worktree-lifecycle.mjs` and `scripts/verify-pages-parity.mjs` (`tests/worktree-lifecycle.test.mjs`, `tests/pages-parity.test.mjs`, `worktree-readonly-review` delta if needed):**
   - Close Wave 35-B Claude R1 Low #1: `hasActionHelp` (`scripts/worktree-lifecycle.mjs`) and `hasHelp` (`scripts/verify-pages-parity.mjs`) stop scanning at the first literal `--`, whereas `node:util` `parseArgs` treats a `--` immediately following a string-valued option (`create --branch -- --help` or `--concurrency -- --help`) as that option's value (and then rejects the ambiguous dash-prefixed value with exit 1).
   - Add explicit concise comments in `scripts/worktree-lifecycle.mjs` and `scripts/verify-pages-parity.mjs` documenting the intentional fail-closed handling when `--` follows a string-valued option, and add focused regression tests in `tests/worktree-lifecycle.test.mjs` (`create --branch -- --help` exits non-zero and does NOT print help) and `tests/pages-parity.test.mjs` (`--concurrency -- --help` exits non-zero and does NOT print help).

## Problem Statement

Observed in Wave 35 execution and Claude Opus 5.5 R1 review (`b50007f`):
- Passing npm-banner-prefixed `check:candidate` output to `run-readonly-review.mjs --check-candidate` failed with an opaque `Invalid or duplicate JSON fields` message, wasting a review launch roundtrip.
- Neither `worktree-lifecycle.test.mjs` nor `pages-parity.test.mjs` tests the `parseArgs` vs pre-scanner edge case where `--` immediately follows a string-valued option before `--help`.

## Scope

1. Actionable fail-closed `--check-candidate` non-JSON diagnostic in `scripts/run-readonly-review.mjs` + regression tests in `tests/run-readonly-review.test.mjs`.
2. Explicit comments + regression tests for `<string-option> -- --help` in `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/verify-pages-parity.mjs`, and `tests/pages-parity.test.mjs`.
3. OpenSpec change artifacts under `openspec/changes/cli-help-dash-edge-cases-and-readonly-review-json-diagnostic-01m9c5cc51yqp404g0n646b0fx/`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 36 brief `ci-w35-shard-recalibration-fixture-expansion-and-csc-retry-01m9c5cc33capxsnstcs6j91qr`).
- `run-readonly-review.mjs` MUST stay strictly fail-closed on malformed `--check-candidate` JSON (no silent stripping of untrusted text).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `tests/review-direct-fixture.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `run-readonly-review.mjs` emits a clear fail-closed diagnostic pointing to `node scripts/check-candidate.mjs --json` on banner-prefixed `--check-candidate` files, both CLI `--help` scanners have explicit comments and regression tests for `<string-option> -- --help`, and all targeted + candidate gates pass.
