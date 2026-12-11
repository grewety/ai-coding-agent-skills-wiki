---
title: Change Brief — Extract checkMatrixParity for Headroom and Add Primitive Manifest Shape Tests
type: brief
project: ai-coding-agent-skills
slug: check-candidate-matrix-parity-extraction-and-primitive-shape-tests
change_id: check-candidate-matrix-parity-extraction-and-primitive-shape-tests-01m9hraw9x297n4qqtg3v0y5gj
github_issue: 568
lane: shipped
status: shipped
stage: merged
prs: "570, 573"
next_action: "Merged at b6b551f2 (PR #570); awaiting batched Wave 72 archive"
worktree_head: b6b551f2bfb8c6bce30ad1bcb96222ded62691e6
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/matrix-parity.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b6b551f2bfb8c6bce30ad1bcb96222ded62691e6
receipt_sha256: none
summary: "Extracted checkMatrixParity into scripts/matrix-parity.mjs (5,943 B), reducing scripts/check-candidate.mjs from 45,366 B to 39,852 B (-5,514 B), and added primitive JSON manifest shape-guard tests"
---

# Change Brief: Extract checkMatrixParity for Headroom and Add Primitive Manifest Shape Tests

## Goal

Reclaim generous byte headroom in `scripts/check-candidate.mjs` (currently `45,366 B`, only `134 B` below the `45,500 B` soft target and `4,134 B` below the `49,500 B` warning threshold) and close PR #565 Claude Opus 5.5 R1 low finding #2:

1. **Extract `checkMatrixParity` (and closely coupled matrix-parity helpers) from `scripts/check-candidate.mjs` into `scripts/matrix-parity.mjs`:**
   - Re-export `checkMatrixParity` from `scripts/check-candidate.mjs` so existing callers and tests (`tests/check-candidate.test.mjs`) keep 100% identical import and runtime behavior.
   - Reduce `scripts/check-candidate.mjs` strictly below `40,500 B` (`>= 5,000 B` headroom reclaimed below `45,500 B` and `>= 9,000 B` below `49,500 B`), while keeping `scripts/matrix-parity.mjs` compact and zero-dependency.
2. **Add primitive top-level JSON coverage to `tests/check-candidate.test.mjs`:**
   - Close PR #565 Claude Opus 5.5 R1 low finding #2 by adding assertions covering primitive top-level JSON inputs (`42`, `"text"`, `true`) for `tests/fixture-shards.json` and `tests/fixture-durations.json`, verifying each fails with `<file>: expected a JSON object` and cleans up via `subtest.after(...)`.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/check-candidate-matrix-parity-extraction-and-primitive-shape-tests-01m9hraw9x297n4qqtg3v0y5gj/` (`skip_specs: true`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/matrix-parity.mjs` (new helper module)
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `scripts/check-candidate.mjs` MUST drop strictly below `40,500 B` with zero behavior regressions and zero external npm dependencies.
- `checkMatrixParity` MUST remain exported from `scripts/check-candidate.mjs` with identical signature and failure diagnostics.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `scripts/fixture-duration-parity.mjs`, `tests/test-shard.test.mjs`, or `tests/workflow-hardening.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 72).

## Done Looks Like

- `node --test tests/check-candidate.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings, and `scripts/check-candidate.mjs` is strictly `< 40,500 B`.
