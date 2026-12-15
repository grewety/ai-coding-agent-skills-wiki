---
title: Change Brief — CI Shard Weight Recalibration from Waves 53-55 Telemetry
type: brief
project: ai-coding-agent-skills
slug: ci-shard-recalibration-w55-windows-macos
change_id: ci-shard-recalibration-w55-windows-macos-01m9evgzh251ppz8y255p819ck
github_issue: 484
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "486, 488"
worktree_head: 192ab4b7db70878d52ecb84418adaf11a8f5b31b
next_action: "PR #486 squash-merged; waiting for #485 merge to run batched Wave 56 archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 1908c3709e9337123c82876ca6b94f85da95669c
receipt_sha256: 10fd088cacf62bee51951cc03e18df0945322154
summary: "Recalibrated Windows/macOS CI shard weights from Waves 53-55 spans (PR #486, Archive PR #488; Windows PR CI slowest shard cut 5m24s -> 4m35s)"
---

# Change Brief: CI Shard Weight Recalibration from Waves 53-55 Telemetry

## Goal

Eliminate the `2m30s` Windows CI shard skew observed in Wave 55 PR #482 (`windows-latest (4/8)` hit `5m24s` while `(7/8)` finished in `2m55s`) by recalibrating `scripts/shard-weights.json` from hosted Waves 53, 54, and 55 `TEST_SHARD_TIMINGS_MS` spans (`win32` and `darwin`).

Wave 48 weights pinned `delivery-operations.test.mjs` at `70,600 ms` and `review-candidate.test.mjs` at `46,000 ms`, whereas Wave 55 hosted logs measured `delivery-operations.test.mjs` at `~199,000–211,000 ms` and `review-candidate.test.mjs` at `~85,000 ms`, causing the greedy bin-packer to co-locate `delivery-operations.test.mjs`, `review-candidate.test.mjs`, and `run-readonly-review.test.mjs` inside the same Windows shard `4/8`. Recalibrating both `win32` and `darwin` weights from hosted Waves 53–55 spans targets cutting Windows PR CI critical path from `5m24s` to `<= 3m45s` (`-30%+` CI wall time on every PR).

## Scope

1. Query hosted `Verify skills` `TEST_SHARD_TIMINGS_MS` logs from Wave 53 PR #476, Wave 54 PR #479, and Wave 55 PR #482 (run `48453230824`) for all 8 Windows shards and all 4 macOS shards.
2. Update `scripts/shard-weights.json` (`calibration.source`, `calibration.windowsSpansMs`, `calibration.macosSpansMs`, `win32`, and `darwin`) using the documented weighted formula, ensuring `delivery-operations.test.mjs`, `delivery-operations-supervisor.test.mjs`, `review-candidate.test.mjs`, and `run-readonly-review.test.mjs` balance cleanly across the 8 Windows shards and 4 macOS shards.
3. Update `tests/test-shard.test.mjs` assertions if any exact-weight or calibration fixture checks need synchronization, and verify `npm run check:candidate -- --base origin/main --json` passes `matrix_parity` with zero warnings.

## Hard Invariants

- Preserve full test inventory coverage across every OS shard (zero dropped test files, zero workflow edits under `.github/**`).
- Keep `scripts/shard-weights.json` strictly derived from real hosted CI spans (zero invented numbers) and reproducible via the declared formula.
- Do not touch `openspec/specs/**`, `openspec/changes/archive/**`, or `.github/**`.

## Non-Goals

- Changing `.github/workflows/**` shard counts or runner types.
- Refactoring test files outside `tests/test-shard.test.mjs`.

## Done Looks Like

- `scripts/shard-weights.json` reflects Waves 53–55 hosted Windows and macOS timings cleanly.
- `node --test tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and balanced shard weights.
- Hosted PR CI shows balanced Windows and macOS shards with critical-path reduction vs. Wave 55's `5m24s`.
