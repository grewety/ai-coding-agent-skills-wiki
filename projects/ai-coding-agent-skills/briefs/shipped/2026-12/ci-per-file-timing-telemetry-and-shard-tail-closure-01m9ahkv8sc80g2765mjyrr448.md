---
title: Change Brief — CI Per-File Timing Telemetry, Shard Tail Closure, and Preflight/OAuth Polish
type: brief
project: ai-coding-agent-skills
slug: ci-per-file-timing-telemetry-and-shard-tail-closure
change_id: ci-per-file-timing-telemetry-and-shard-tail-closure-01m9ahkv8sc80g2765mjyrr448
github_issue: 335
lane: shipped
status: shipped
stage: merged-awaiting-archive
prs: "337, 338, 339"
worktree_head: e543c8a
next_action: Merged at e543c8a; awaiting combined Wave 24 archive after W24-B merges
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/fixture-shards.json, tests/test-shards.mjs, tests/test-shard.test.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs, scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: native-test-scheduling, worktree-readonly-review, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 69fbd7e
receipt_sha256: none
summary: "Wave 24 shipped live TEST_SHARD_TIMINGS_MS + shard-weights.json + check-candidate/OAuth fixes (#337, e543c8a), reviewer script byte headroom <=41.3KB + terminal-adapters outline + contained-independent-review spec trim <=34.4KB (#338, 58ce2bf), combined archive (#339, 69fbd7e), and wiki explicit shippedIds dedup + scripts/AGENTS.md companion (58d23ae)."
---

# Change Brief: CI Per-File Timing Telemetry, Shard Tail Closure, and Preflight/OAuth Polish

## Goal

Eliminate guesswork in native CI shard tuning, tighten the remaining Wave 23 CI tails below `~4m30s`, and close the Wave 23 Claude low advisories in `check-candidate.mjs`, `run-readonly-review.mjs`, and `worktree-readonly-review`:

1. **Per-file timing summary & dedicated shard-weight registry (`tests/test-shards.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/fixture-shards.json`, `tests/test-shard.test.mjs`):**
   - Emit a single deterministic summary line at the end of `tests/test-shards.mjs` (when running in sharded mode or via an opt-in env flag enabled in CI) reporting exact per-file wall duration in milliseconds for the files executed in that shard, so future calibrations read exact live per-file timings directly from CI logs without manual approximation.
   - Move the `win32` and `darwin` platform job-weight maps out of `tests/fixture-shards.json` into dedicated `scripts/shard-weights.json` (restoring `tests/fixture-shards.json` to a pure test-filename map; closes W23-B R1 Claude Low #5).
   - Recalibrate `win32` and `darwin` weights from Wave 23 PR `#333` (`run 48033461598`) where `windows (2/6, 3/6, 5/6, 6/6)` finished in `3m08s–3m51s` while `windows (1/6)` (`5m44s`) and `windows (4/6)` (`6m30s`) trailed, and `macos (1/3)` finished in `4m00s` while `macos (2/3, 3/3)` ran `6m01s–6m07s`. Update `scripts/test-shard.mjs` header comment accurately (closes W23-B R2 Claude Low #2).
2. **Close Wave 23-A R1 Claude low advisories in `scripts/check-candidate.mjs` (+ `tests/check-candidate.test.mjs`):**
   - Skip individually failed deltas when building the combined `archive_projection` group so a single broken delta does not emit duplicate failure noise.
   - Resolve relative `./` and `../` doc links in `checkDocTestPaths` against the referencing Markdown file's parent directory rather than stripping prefixes to the repository root.
   - Extend `matrix_parity`'s `staticSource` normalizer to respect single-quoted strings, template literals, and comments so quotes inside non-double-quoted tokens cannot shift string scanning.
3. **Actionable expired Claude OAuth hint & spec threshold alignment (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `openspec/specs/worktree-readonly-review/spec.md`):**
   - When `scripts/run-readonly-review.mjs --host-auth` fails closed on expired host Claude OAuth credentials, include a concise remediation hint (`claude -p "ok" --max-turns 1` to refresh host OAuth credentials) without leaking credential values.
   - Align `openspec/specs/worktree-readonly-review/spec.md:163-165` with `contained-independent-review/spec.md:456`: scope the `240`-character threshold to Python supervisor script paths while keeping Windows working directories plain below `259` characters (closes Archive R1 Claude Low #1).

## Problem Statement

Observed during Wave 23:
- PR `#333` (`run 48033461598`) pulled `windows (2/6)` to `3m08s` and `macos (2/3)` down from `8m02s` to `6m01s`, but `windows (4/6)` (`6m30s`), `windows (1/6)` (`5m44s`), and `macos (2/3, 3/3)` (`6m01s–6m07s`) remained above target because CI logs lack per-file duration summaries.
- `run-readonly-review.mjs` stopped on expired host Claude OAuth mid-wave with no refresh hint (manual `claude -p "ok" --max-turns 1` refreshed OAuth for +8h in 16s).
- W23-A R1, W23-B R1/R2, and Archive R1 Claude reviews identified 6 clean low advisories across `check-candidate.mjs`, `fixture-shards.json`, `test-shard.mjs`, and `worktree-readonly-review/spec.md`.

## Scope

1. Update `tests/test-shards.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/fixture-shards.json`, and `tests/test-shard.test.mjs`.
2. Update `scripts/check-candidate.mjs` and `tests/check-candidate.test.mjs`.
3. Update `scripts/run-readonly-review.mjs` and `tests/run-readonly-review.test.mjs`.
4. Update OpenSpec deltas in `native-test-scheduling`, `worktree-readonly-review`, and `openspec-integration` (keeping all specs `< 37,000 B` pre- and post-archive).

## Hard Invariants

- Never skips or drops any test file across Linux, macOS, or Windows (`union === allTestFiles`, pairwise disjoint, deterministic).
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, every script `< 46,000 B`, and every spec `< 37,000 B` pre- and post-archive.
- Does not touch `skills/**`, `tests/review-candidate.test.mjs`, `tests/review-direct-runtime.test.mjs`, `tests/implementer-runtime.test.mjs`, or `openspec/specs/contained-independent-review` (100% disjoint from sibling Wave 24 brief `reviewer-script-byte-headroom-and-spec-trim-01m9ahkvaxbpqrrk59arnszfrh`).

## Non-Goals

- Modifying skill packages under `skills/**` or `openspec/specs/contained-independent-review/spec.md`.

## Done Looks Like

- Every sharded CI run prints deterministic per-file duration telemetry, `tests/fixture-shards.json` holds only test-filename entries, and Windows/macOS shards balance tightly.
- `check-candidate.mjs` and `run-readonly-review.mjs` close all listed Wave 23 low advisories with unit tests, and `worktree-readonly-review/spec.md` matches the `< 259` Windows `cwd` rule.
