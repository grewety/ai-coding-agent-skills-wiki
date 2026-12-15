---
title: Change Brief — Worktree Help Pre-Parse Guard and Review/Parity Regression Coverage
type: brief
project: ai-coding-agent-skills
slug: cli-help-guard-and-review-parity-coverage
change_id: cli-help-guard-and-review-parity-coverage-01m9c031p2bezdr4pfnr8mwpgb
github_issue: 391
prs: "#392, #394"
lane: shipped
status: shipped
stage: merged
worktree_head: null
next_action: "Merged as c48c87f (PR #392); waiting for W34-A merge for combined OpenSpec archive"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, tests/run-readonly-review.test.mjs, tests/pages-parity.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: b3a4fdd
receipt_sha256: none
summary: "Added pre-parse worktree-lifecycle --help/-h guard (stopping at --), non-ancestor baseSha post-review fail-closed test, and default 100 MiB Pages parity reader-spy test; merged PR #392 (c48c87f), combined archive PR #394 (b3a4fdd), 4-profile sync, and 181/181 live Pages parity in 3.22s"
---

# Change Brief: Worktree Help Pre-Parse Guard and Review/Parity Regression Coverage

## Goal

Close all 3 actionable Wave 33-A and Wave 33-B Claude Opus 5.5 R1 low advisories cleanly without touching any files in sibling Wave 34 brief `ci-macos-four-shards-and-delivery-ops-fixture-sharding-01m9c031kt7sm6w1t7g87ftn9x`:

1. **Check `--help`/`-h` before strict `parseArgs` in `scripts/worktree-lifecycle.mjs` (`tests/worktree-lifecycle.test.mjs`):**
   - Wave 33-A R1 (`a0d594b`) noted that action-level help runs `parseArgs` in strict mode before checking `values.help`, so commands like `retire --help --base x` or `create --help --force-branch` exit 1 with an unknown-option error instead of printing help.
   - Check for `--help` / `-h` in action arguments (stopping at `--` if present) before running strict `parseArgs` so `<create|retire> --help ...` always prints usage and exits 0 cleanly without inspecting or mutating any repo.
   - Add focused regression tests in `tests/worktree-lifecycle.test.mjs` covering `retire --help --base x` and `create --help --force-branch`.

2. **Add non-ancestor pinned `baseSha` fail-closed regression test in `tests/run-readonly-review.test.mjs` (`worktree-readonly-review` delta if needed):**
   - Wave 33-A R1 (`a0d594b`) noted that while the new test covers a moving mutable `--base` ref and a mutated `HEAD`, no test explicitly exercises the case where the pinned `baseSha` stops being an ancestor of `HEAD` during review (e.g., resetting/amending `HEAD` onto a non-descendant commit while `--head` or post-review ancestry verification runs).
   - Add a deterministic regression test in `tests/run-readonly-review.test.mjs` verifying fail-closed rejection when `baseSha` is no longer an ancestor of `HEAD` after the review completes.

3. **Add default `100 MiB` forwarding reader-spy test in `tests/pages-parity.test.mjs`:**
   - Wave 33-B R1 (`49d2b28`) noted that no end-to-end test asserts `verifyPagesParity` forwards `MAX_PAGES_FILE_BYTES` (`100 * 1024 * 1024`) to `reader` when `maxFileBytes` is omitted.
   - Add a lightweight reader-spy test in `tests/pages-parity.test.mjs` (zero temp-disk reservation) verifying that omitting `maxFileBytes` passes `100 * 1024 * 1024` as the `maxBytes` argument to `reader`.

## Problem Statement

Observed in Wave 33 Claude Opus 5.5 R1 reviews (`a0d594b` and `49d2b28`):
- `worktree-lifecycle.mjs` rejects `retire --help --base x` / `create --help --force-branch` because strict `parseArgs` runs before checking help.
- `tests/run-readonly-review.test.mjs` lacks a direct regression test for pinned `baseSha` losing ancestry during review.
- `tests/pages-parity.test.mjs` asserts `MAX_PAGES_FILE_BYTES === 100 MiB` as a constant without spying on the default `maxBytes` argument passed to `reader`.

## Scope

1. Pre-parse `--help`/`-h` guard in `scripts/worktree-lifecycle.mjs` + regression tests in `tests/worktree-lifecycle.test.mjs`.
2. Non-ancestor pinned `baseSha` fail-closed test in `tests/run-readonly-review.test.mjs`.
3. Default `100 MiB` forwarding spy test in `tests/pages-parity.test.mjs`.
4. OpenSpec change artifacts under `openspec/changes/cli-help-guard-and-review-parity-coverage-01m9c031p2bezdr4pfnr8mwpgb/`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 34 brief `ci-macos-four-shards-and-delivery-ops-fixture-sharding-01m9c031kt7sm6w1t7g87ftn9x`).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/check-candidate.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/delivery-operations-*.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `worktree-lifecycle.mjs` handles `<action> --help` even alongside other action options, `run-readonly-review.test.mjs` covers non-ancestor pinned `baseSha` fail-closed rejection, `pages-parity.test.mjs` spies on default `100 MiB` forwarding, and all targeted + candidate gates pass.
