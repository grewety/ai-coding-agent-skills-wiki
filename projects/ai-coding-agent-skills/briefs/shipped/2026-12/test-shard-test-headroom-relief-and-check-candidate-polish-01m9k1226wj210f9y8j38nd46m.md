---
title: Change Brief — Reclaim test-shard.test.mjs Byte Headroom and Polish check-candidate
type: brief
project: ai-coding-agent-skills
slug: test-shard-test-headroom-relief-and-check-candidate-polish
change_id: test-shard-test-headroom-relief-and-check-candidate-polish-01m9k1226wj210f9y8j38nd46m
github_issue: 694
prs: "#698, #699"
lane: shipped
status: shipped
stage: shipped-pending-closeout
track: loop-improvement
priority: 85
depends_on: none
worktree_head: ace3887e
next_action: Post-merge Verify/Publish CI and live Pages parity check before wave-close
scope_paths: tests/test-shard.test.mjs, scripts/check-candidate.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: ace3887e
receipt_sha256: none
summary: "Shipped Wave 90 3-way parallel loop-improvement changes (#693 PR #697 at 342adc72, #694 PR #698 at ace3887e, #695 PR #696 at b44dca67) + batched Archive PR #699 (9f228bc0) with 189/189 live Pages parity and 4-profile local sync"
---

# Change Brief: Reclaim `test-shard.test.mjs` Byte Headroom and Polish `check-candidate`

## Goal

Relieve acute headroom pressure on `tests/test-shard.test.mjs` (currently `44,492 B` — only `8 B` below the `44,500 B` ceiling after Wave 89-B!) and close Wave 89-A R1 low advisory #1:

1. **Reclaim `>= 2,500 B` in `tests/test-shard.test.mjs` without weakening any assertion:**
   - Consolidate repetitive CLI invocation boilerplate, repeated fixture-setup blocks, or duplicated assertion loops into crisp local helpers / data-driven tables so `tests/test-shard.test.mjs` drops cleanly `< 42,000 B` (`>= 2,500 B` headroom below `44,500 B`).
   - Preserve 100% of existing test cases, exact stderr diagnostic regexes, shard layout fingerprints, and `fixture_duration_parity` invariants (never weaken any regex or drop any test row).
2. **Remove leftover double blank line in `scripts/check-candidate.mjs` (W89-A R1 low #1):**
   - Clean up the extra blank line before `export async function checkCandidate` (around line 485 of `scripts/check-candidate.mjs`), keeping zero behavior change.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-test-headroom-relief-and-check-candidate-polish-01m9k1226wj210f9y8j38nd46m/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/test-shard.test.mjs`
2. `scripts/check-candidate.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `tests/test-shard.test.mjs` MUST drop `< 42,000 B` with zero weakened assertions, zero dropped test cases, and identical `fixture_duration_parity` pass.
- Do NOT modify `scripts/test-shard.mjs`, `scripts/check-candidate-contracts.mjs`, `scripts/run-readonly-review.mjs`, `scripts/AGENTS.md`, `tests/run-readonly-review.test.mjs`, `tests/check-candidate.test.mjs`, `tests/pr-watch.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 90).
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `tests/test-shard.test.mjs < 42,000 B`.
