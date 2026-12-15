---
title: Change Brief — Read-Only Review Overage Diagnostics, Archive CLI Defaults, and Doc-Test Guard
type: brief
project: ai-coding-agent-skills
slug: readonly-review-overage-diagnostics-and-archive-cli-defaults
change_id: readonly-review-overage-diagnostics-and-archive-cli-defaults-01m9ae6ac856nd8369dkvrftxq
github_issue: 330
lane: shipped
status: shipped
stage: merged
prs: "332, 333, 334"
next_action: "PR #332 merged at 482962d; awaiting PR #333 for combined archive"
worktree_head: 482962d
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, scripts/archive-change.mjs, scripts/check-candidate.mjs, tests/run-readonly-review.test.mjs, tests/check-candidate.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 1f1725f
receipt_sha256: none
summary: "Wave 23 shipped Claude overage diagnostics, archive --repo default & doc-test guard (#332), Windows/macOS shard rebalance, worktree long-path alignment & autonomous-implementation-review 42/50 headroom (#333), combined archive (#334), plus wiki pitfalls raw-marker dedup & scope hint (45c617a)"
---

# Change Brief: Read-Only Review Overage Diagnostics, Archive CLI Defaults, and Doc-Test Guard

## Goal

Eliminate the biggest Wave 22 review-time waste and catch two preventable review/CLI roundtrips locally in `<2s`:

1. **Accept allowed-overage Claude `rate_limit_event` & surface exact event diagnostics (`scripts/run-readonly-review.mjs`):**
   - When Claude CLI emits a `rate_limit_event` with `rate_limit_info.status === "rejected"` alongside `overageStatus === "allowed"` and `isUsingOverage === true` (with a terminal `subtype: "success"`, `is_error: false` result), treat that overage transition event as non-fatal instead of discarding a valid verdict (while still failing closed on unrecovered rejections where overage is not allowed/active).
   - Include the failing event's `type`, `subtype`, and `rate_limit_info.status` (without leaking credentials or prompt bodies) in the thrown diagnostic when `claudeVerdict` rejects a transcript event so future failures diagnose in `<1s`.
   - Add unit tests in `tests/run-readonly-review.test.mjs` covering allowed-overage pass, unrecovered `rejected` fail-closed, and diagnostic event detail reporting.
2. **Default `--repo` to `process.cwd()` in `scripts/archive-change.mjs`:**
   - Match `scripts/check-candidate.mjs` and `scripts/run-readonly-review.mjs` by defaulting `--repo` to `process.cwd()` when omitted (updating `--help` usage text cleanly) and adding unit test coverage in `tests/worktree-lifecycle.test.mjs`.
3. **Shift-left doc-test-path guard & `check-candidate.mjs` polish (`scripts/check-candidate.mjs`):**
   - Add a `<1s` static check verifying that every `tests/*.test.mjs` command path referenced in active documentation (`docs/*.md`, `README.md`, `AGENTS.md`) exists on disk (catching stale deleted/split suite paths like `docs/claude-reviewer.md:219` locally before invoking a paid reviewer!).
   - Close Wave 22-B Claude Opus 5.5 R1 low advisories in `scripts/check-candidate.mjs`: sum multi-change deltas targeting the same capability spec in `archive_projection` (so combined post-archive size is checked alongside per-change projections), accept multi-line formatted matrix assertions cleanly in `matrix_parity`, and accurately attribute `ci.yml` shard-coverage failure messages to `.github/workflows/ci.yml` rather than `tests/workflow-hardening.test.mjs`.

## Problem Statement

Observed during Wave 22:
- `run-readonly-review.mjs` discarded 4 valid Claude Opus 5.5 reviews (~6m wasted) when Claude Max 5h overage emitted `rate_limit_event` (`status: "rejected"`, `overageStatus: "allowed"`, `isUsingOverage: true`) on successful runs, and printed only `"Claude transcript reported an unsuccessful event"` with zero event details.
- `scripts/archive-change.mjs` errored `"A checkout path is required"` when `--repo` was omitted inside the archive worktree.
- W22-A burned an R1 review roundtrip because splitting `tests/review-direct.test.mjs` left a stale reference at `docs/claude-reviewer.md:219`.
- W22-B Claude Opus 5.5 R1 flagged 3 clean low advisories in `scripts/check-candidate.mjs` (per-change vs. combined `archive_projection`, single-line `matrix_parity` regexes, and misleading shard-coverage failure attribution).

## Scope

1. Update `scripts/run-readonly-review.mjs` + `tests/run-readonly-review.test.mjs` for allowed-overage `rate_limit_event` acceptance and structured transcript-rejection diagnostics.
2. Update `scripts/archive-change.mjs` + `tests/worktree-lifecycle.test.mjs` to default `--repo` to `process.cwd()`.
3. Update `scripts/check-candidate.mjs` + `tests/check-candidate.test.mjs` with active-doc `tests/*.test.mjs` existence checks, combined multi-change `archive_projection`, multi-line `matrix_parity` parsing, and accurate `.github/workflows/ci.yml` error attribution.
4. Update OpenSpec deltas in `worktree-readonly-review` and `openspec-integration` (keeping both specs `< 37,000 B` both pre- and post-archive).

## Hard Invariants

- Fail closed on genuine unrecovered `rate_limit_event` rejections (`status: "rejected"` without `overageStatus === "allowed" && isUsingOverage === true`) and never leak OAuth tokens, API keys, or prompt contents in error messages.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true` with `headroomAlerts: []` and every spec `< 37,000 B` pre- and post-archive.
- Does not touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/fixture-shards.json`, `skills/**`, `tests/review-candidate.test.mjs`, `tests/review-direct-runtime.test.mjs`, or `openspec/specs/{native-test-scheduling,contained-independent-review}` (100% disjoint from sibling Wave 23 brief `ci-tail-shard-rebalance-and-review-worktree-longpath-headroom-01m9ae6aemefkxqvgvygrggndz`).

## Non-Goals

- Changing skill packages, shard calibration weights, or `review-direct-supervisor.mjs` / `review-direct-worktree.mjs`.

## Done Looks Like

- `run-readonly-review.mjs` passes allowed-overage Claude transcripts cleanly and names exact failing event metadata on real errors.
- `archive-change.mjs --change-id <id>` runs cleanly from the checkout root without requiring `--repo`.
- `check-candidate.mjs` catches stale `tests/*.test.mjs` doc references and combined multi-change spec overflows in `<2s` locally.
