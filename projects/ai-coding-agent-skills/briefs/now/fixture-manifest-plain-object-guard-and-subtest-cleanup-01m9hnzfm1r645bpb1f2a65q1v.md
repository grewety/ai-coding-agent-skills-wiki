---
title: Change Brief — Guard Fixture Manifest Plain-Object Shape and Subtest Cleanup
type: brief
project: ai-coding-agent-skills
slug: fixture-manifest-plain-object-guard-and-subtest-cleanup
change_id: fixture-manifest-plain-object-guard-and-subtest-cleanup-01m9hnzfm1r645bpb1f2a65q1v
github_issue: 562
lane: now
status: active
stage: implementing
prs: none
next_action: "Wave 71-C Driver implementing in isolated worktree"
worktree_head: 8c07dcfbf1db60c56392610d8c0ade2758d02f87
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/fixture-duration-parity.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
---

# Change Brief: Guard Fixture Manifest Plain-Object Shape and Subtest Cleanup

## Goal

Close both PR #558 Claude Opus 5.5 R1 low-severity review notes cleanly:

1. **Validate plain-object JSON shape before the completeness loop in `scripts/fixture-duration-parity.mjs`:**
   - Before checking `expectedWorkerCounts` keys in `tests/fixture-shards.json` (and before iterating `tests/fixture-durations.json`), verify the parsed JSON value is a non-null plain object (`!value || typeof value !== "object" || Array.isArray(value)`), throwing an actionable error (`<file>: expected a JSON object`) rather than a generic `TypeError` on `null` or misleading missing-suite errors on a JSON array.
2. **Harden subtest manifest cleanup and add shape-guard coverage in `tests/check-candidate.test.mjs`:**
   - Register `subtest.after(() => putShards())` on the two `"rejects 3 registered fixtures"` subtests (`tests/check-candidate.test.mjs:258`) so an assertion failure cannot leave a modified manifest for subsequent subtests.
   - Add unit tests verifying that `null` and JSON array `tests/fixture-shards.json` manifests fail with the clear plain-object diagnostic.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/fixture-manifest-plain-object-guard-and-subtest-cleanup-01m9hnzfm1r645bpb1f2a65q1v/` (`skip_specs: true`).

## Scope

1. `scripts/fixture-duration-parity.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `fixture_duration_parity` MUST remain `< 2s` on Windows with zero external npm dependencies and without mutating the worktree.
- Do NOT touch `scripts/check-candidate.mjs` (keep `< 45,500 B`), `.github/workflows/**`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/test-shard.test.mjs`, `tests/ci-supply-chain.test.mjs`, or `tests/publishing.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 71).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).

## Done Looks Like

- `node --test tests/check-candidate.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.
