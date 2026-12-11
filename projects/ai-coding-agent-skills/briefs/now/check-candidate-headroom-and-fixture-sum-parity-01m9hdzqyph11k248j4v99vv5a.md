---
title: Change Brief — Recover check-candidate.mjs Headroom and Enforce Fixture Shard Sum Parity
type: brief
project: ai-coding-agent-skills
slug: check-candidate-headroom-and-fixture-sum-parity
change_id: check-candidate-headroom-and-fixture-sum-parity-01m9hdzqyph11k248j4v99vv5a
github_issue: 543
lane: now
status: active
stage: implementing
prs: none
next_action: "Codex Driver extracting fixture-duration-parity.mjs, adding worker-sum parity and Node <22.15 guard in linked worktree"
worktree_head: 49cc9fd274c6026b51c96a540636a5cc5cffbf02
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/fixture-duration-parity.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
---

# Change Brief: Recover `check-candidate.mjs` Headroom and Enforce Fixture Shard Sum Parity

## Goal

Eliminate the immediate byte-cap headroom pressure surfaced in Wave 67 (`scripts/check-candidate.mjs` reached `49,386 / 49,500 B` — only `114 B` left) and close all three Wave 67 PR #540 low-severity Claude Opus 5.5 review notes on `fixture_duration_parity`:

1. **Recover `> 4,000 B` headroom in `scripts/check-candidate.mjs`:**
   - Extract `checkFixtureDurationParity` (and its subprocess runner/validation logic) from `scripts/check-candidate.mjs` into a dedicated pure module `scripts/fixture-duration-parity.mjs` (and extract one additional self-contained check helper if needed so `scripts/check-candidate.mjs` drops well below `45,500 B`, leaving `> 4,000 B` headroom below the `49,500 B` threshold).
2. **Enforce `fixture-shards.json` worker-sum parity locally in `scripts/fixture-duration-parity.mjs`:**
   - Currently `fixture_duration_parity` catches duplicate registrations and missing/invalid `fixture-durations.json` entries, but does not verify that `fixtureShards[file]` worker estimates sum to the recorded `fixtureDurations` sum for the 9 suites enforced by `tests/test-shard.test.mjs:409` (`operator-workflow.test.mjs`, `review-incremental.test.mjs`, `delivery-operations-briefs.test.mjs`, `delivery-operations.test.mjs`, `protected-finish.test.mjs`, `item55-pr-fix-lineage-goal-first.test.mjs`, `item55-pr-fix-lineage-task-guided.test.mjs`, `run-readonly-review.test.mjs`, `low-touch-delivery.test.mjs`, plus any custom synthetic suite whose `fixture-shards.json` sum mismatches its durations in tests).
   - Add that exact sum check in `scripts/fixture-duration-parity.mjs` so adding a fixture duration without updating `tests/fixture-shards.json` fails locally in `< 1s` with an actionable message instead of failing `tests/test-shard.test.mjs` in hosted CI.
3. **Guard `registerHooks` compatibility cleanly on Node `22.0–22.14`:**
   - `package.json` declares `engines.node: ">=22"`, whereas `node:module` `registerHooks` was added in Node `22.15+`. Guard the dynamic/feature check cleanly so older Node 22.x environments emit a clear, actionable version diagnostic (or fallback/skip cleanly) instead of a raw `SyntaxError`.
4. **Add unit coverage in `tests/check-candidate.test.mjs` and author OpenSpec artifacts (`skip_specs: true`):**
   - Cover worker-sum mismatch failure, passing sum parity, legacy uncalibrated suite handling (duplicate still fails while missing duration skips only legacy suites), and the `registerHooks` version guard.
   - Author OpenSpec artifacts (`scope_specs: none`, `skip_specs: true`).

## Scope

1. Update `scripts/check-candidate.mjs`, create `scripts/fixture-duration-parity.mjs`, and update `tests/check-candidate.test.mjs`.
2. Author OpenSpec artifacts (`scope_specs: none`, `skip_specs: true`).

## Hard Invariants

- `scripts/check-candidate.mjs` MUST drop below `45,500 B` (`> 4,000 B` headroom below `49,500 B`), and `scripts/fixture-duration-parity.mjs` MUST stay well below `49,500 B` with zero external npm dependencies.
- `fixture_duration_parity` MUST stay `< 2s` on Windows without mutating the repository or worktree.
- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file inventory) and do NOT touch `.github/workflows/**`, `tests/workflow-hardening.test.mjs`, or `tests/ci-supply-chain.test.mjs` (100% file-disjoint from `managed-ci-runners-avrea-vs-blacksmith-benchmark-01m9hcs0ymkk3bapqb7wbtbcz9` for a 2-Driver parallel Wave 68).

## Done Looks Like

- `scripts/check-candidate.mjs` is `< 45,500 B` with zero `byte_caps` warnings.
- `fixture_duration_parity` catches duplicate fixtures, missing/invalid durations, AND `fixture-shards.json` worker-sum mismatches in `< 2s` locally, and handles Node `< 22.15` cleanly without raw `SyntaxError`.
- `node --test tests/check-candidate.test.mjs tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
