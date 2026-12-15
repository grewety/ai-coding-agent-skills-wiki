---
title: Change Brief — Pages Parity Lightweight Oversized Test and Spec Polish
type: brief
project: ai-coding-agent-skills
slug: pages-parity-lightweight-oversized-test-and-spec-polish
change_id: pages-parity-lightweight-oversized-test-and-spec-polish-01m9bxsa5dg3nxyd1pf5k4xydx
github_issue: 386
lane: shipped
status: shipped
stage: merged
prs: "387, 388, 389"
worktree_head: d21a8c4f1b884dd0b620d68c8f10fb0cd5cee658
next_action: "Merged to main (d21a8c4); awaiting PR #388 merge for combined OpenSpec archive"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/verify-pages-parity.mjs, tests/pages-parity.test.mjs, openspec/specs/ci-supply-chain, openspec/specs/delivery-wiki, openspec/specs/openspec-integration
scope_specs: ci-supply-chain, delivery-wiki, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 77ca978cff1a0d606e2e3f1badb8d932f13ada63
receipt_sha256: none
summary: "Wave 33 shipped Windows 8-shard rebalance (-1m10s max shard, 5m27s->4m17s) + pinned baseSha in run-readonly-review + worktree-lifecycle --help (#385, PR #388, e54bee5), lightweight pages-parity oversized fixture + Archive R1 spec wording polish (#386, PR #387, d21a8c4), combined OpenSpec archive (PR #389, 77ca978, 0 findings), and wiki session-rotation preflight return contract + edge tests (710d1eb)"
---

# Change Brief: Pages Parity Lightweight Oversized Test and Spec Polish

## Goal

Close Wave 32's remaining actionable low advisories cleanly without touching any files in sibling brief `ci-windows-shard-rebalance-and-review-cli-hardening-01m9bxsa3f00ce9pqfx0xjyepp`:

1. **Eliminate 100 MiB temp-disk reservation in `tests/pages-parity.test.mjs` (`scripts/verify-pages-parity.mjs`, `tests/pages-parity.test.mjs`, `ci-supply-chain` delta if needed):**
   - Wave 32-A Claude R1 noted that `tests/pages-parity.test.mjs` truncates a temp file to `100 MiB + 1`, which reserves ~100 MiB of temp disk on filesystems without sparse-file support (or NTFS without sparse flag) on every CI run.
   - Expose a clean optional validated `maxFileBytes` parameter (defaulting to `MAX_PAGES_FILE_BYTES = 100 * 1024 * 1024`, validating safe positive integer `<= MAX_PAGES_FILE_BYTES`) on `verifyPagesParity` (keeping the CLI default strictly at `100 MiB`), and update the default-reader oversized-file test in `tests/pages-parity.test.mjs` to exercise `readClosed` oversized rejection with a tiny fixture (e.g., `maxFileBytes: 16` with a 17-byte file) PLUS assert that `MAX_PAGES_FILE_BYTES === 100 * 1024 * 1024` and invalid `maxFileBytes` fails closed. Keep `script_sast_sinks: passed`.
2. **Close the 2 Wave 32 Archive R1 low wording/style advisories (`openspec-integration` and `delivery-wiki` deltas):**
   - `openspec-integration` (`Issue content and approval`, line 64): lowercase `"Record"` -> `"record"` after `- **THEN**` to match all sibling scenarios in the spec (`<= 32,400 B` projected).
   - `delivery-wiki` (`Initialize provenance`, line 271): align `"track skill version"` -> `"record skill version"` so the scenario verb matches the parent requirement's `SHALL record` and sibling upgrade scenario (`<= 31,600 B` projected).

## Problem Statement

Observed in Wave 32 Claude Opus 5.5 reviews:
- `tests/pages-parity.test.mjs` writes/truncates a `100 MiB + 1` temp file per test run, risking unnecessary disk I/O across Windows/macOS/Linux CI shards.
- Wave 32 Archive R1 (`044bae5`) flagged 2 tiny style/verb inconsistencies in `openspec-integration` and `delivery-wiki`.

## Scope

1. Optional validated `maxFileBytes` option (default `100 MiB`) in `scripts/verify-pages-parity.mjs` + lightweight oversized-file unit tests in `tests/pages-parity.test.mjs`.
2. OpenSpec deltas under `openspec/changes/pages-parity-lightweight-oversized-test-and-spec-polish-01m9bxsa5dg3nxyd1pf5k4xydx/specs/` for `delivery-wiki`, `openspec-integration`, and `ci-supply-chain` (if normative).

## Hard Invariants

- Strictly preserve EVERY requirement title, EVERY requirement-level `SHALL` clause and qualifier verbatim, EVERY scenario title, and EVERY `- **WHEN**`/`- **THEN**`/`- **AND**` leading Markdown list bullet.
- Default CLI Pages per-file limit remains strictly `100 * 1024 * 1024` (100 MiB) and `verify-pages-parity.mjs` passes `script_sast_sinks` with zero warnings.
- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 33 brief `ci-windows-shard-rebalance-and-review-cli-hardening-01m9bxsa3f00ce9pqfx0xjyepp`).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `scripts/run-readonly-review.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/test-shard.test.mjs`, `tests/run-readonly-review.test.mjs`, `tests/worktree-lifecycle.test.mjs`, `openspec/specs/native-test-scheduling`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `tests/pages-parity.test.mjs` verifies default-reader oversized rejection without reserving 100 MiB of disk, `MAX_PAGES_FILE_BYTES` stays 100 MiB by default with fail-closed validation, both Archive R1 style/verb deltas are clean, and all targeted + candidate gates pass.
