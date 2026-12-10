---
title: Change Brief — Split Monolithic PR-Fix Lineage Fixtures and Rebalance 4-Worker Shards
type: brief
project: ai-coding-agent-skills
slug: lineage-fixture-monolith-split-and-worker-rebalance
change_id: lineage-fixture-monolith-split-and-worker-rebalance-01m9fe27j1mx5edpbyqvdxhck3
github_issue: 505
lane: shipped
status: shipped
stage: merged
prs: "507, 508"
worktree_head: 84d90e5b0cc12b4ad4b4b34faf5bca3f13f246c2
next_action: Merged to main (84d90e5b); preparing batched Wave 60 Archive PR
track: loop-improvement
priority: 90
depends_on: none
scope_paths: tests/item55-pr-fix-lineage-goal-first.test.mjs, tests/item55-pr-fix-lineage-task-guided.test.mjs, tests/item55-pr-fix-lineage-fixture.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 7c8270b1
receipt_sha256: none
summary: "Split monolithic PR-fix lineage fixtures and rebalanced 4-worker LPT shards with 75/75 assertion and V8 coverage parity (Goal-First worker peak 129.0s -> 96.3s, spread 1.57x -> 1.135x, hosted Windows suite 167.6s -> 143.6s; Task-Guided worker peak 132.7s -> 113.8s, spread 1.41x -> 1.101x); PR #507 passed first-push green CI in 4m56s with all 13 matrix jobs under 4m35s (Windows 2m54s-4m33s; Issue #505, PR #507 at 84d90e5b, Archive PR #508 at 7c8270b1)."
---

# Change Brief: Split Monolithic PR-Fix Lineage Fixtures and Rebalance 4-Worker Shards

## Goal

Cut the #1 slowest Windows test suite (`item55-pr-fix-lineage-goal-first.test.mjs` at `167.6s` on PR #502 `windows-latest (3/8)`) and eliminate the severe 4-worker imbalance across both PR-fix lineage suites (`goal-first` `1.57x` spread `[82241, 85001, 129039, 119804]` ms; `task-guided` `1.41x` spread `[121171, 94136, 132682, 122576]` ms):

1. **Split the oversized monolithic fixtures in `tests/item55-pr-fix-lineage-goal-first.test.mjs`, `tests/item55-pr-fix-lineage-task-guided.test.mjs`, and `tests/item55-pr-fix-lineage-fixture.mjs` (100% assertion/guard parity, zero dropped checks):**
   - Currently `item55-pr-fix-lineage-task-guided.test.mjs` has a `121,171 ms` single fixture (`Task-Guided PR-fix receipt preserves ordered gates and verified evidence`) plus `85,235 ms` and `79,322 ms` fixtures, and `item55-pr-fix-lineage-goal-first.test.mjs` has only 7 `fixtureTest(...)` cases whose heaviest phases create a `129,039 ms` vs. `82,241 ms` (`1.57x`) imbalance across 4 workers.
   - Decompose the largest multi-phase scenarios (e.g., separating distinct receipt/replay, readiness/control, or remediation sub-assertions using shared setup helpers inside `item55-pr-fix-lineage-fixture.mjs`) into clean, isolated `fixtureTest(...)` cases so greedy LPT packing balances all 4 workers tightly (target spread `<= 1.15` and materially reduced worker peak well under `115,000 ms` on both suites!).
   - Before renaming or splitting any test title, grep `tests/` and `docs/` to verify no other file hardcodes that exact title string.
2. **Remeasure per-test durations and recalibrate 4-worker LPT shard estimates:**
   - Measure updated per-test durations for EVERY test in both `item55-pr-fix-lineage-goal-first.test.mjs` and `item55-pr-fix-lineage-task-guided.test.mjs` on this Windows host (using an owner-private short temp directory if required by operator-records ACL checks).
   - Update ONLY the retired/added/updated test keys for those two suites in `tests/fixture-durations.json` and update the 4-worker greedy LPT totals for both suites in `tests/fixture-shards.json`.
   - Record comparable baseline vs. candidate sharded wall timings for both suites in `design.md`.
3. **Author OpenSpec change artifacts (`scope_specs: none`):**
   - Create `.openspec.yaml`, `proposal.md` (with `github_issue`), `design.md` (with before/after fixture counts, 4-worker LPT spreads, and measured sharded wall times), and `tasks.md` under `openspec/changes/<change_id>/`.

## Scope

1. Split the heaviest monolithic fixtures in `tests/item55-pr-fix-lineage-goal-first.test.mjs`, `tests/item55-pr-fix-lineage-task-guided.test.mjs`, and `tests/item55-pr-fix-lineage-fixture.mjs` with 100% behavioral and assertion parity.
2. Update per-test durations in `tests/fixture-durations.json` and 4-worker LPT loads in `tests/fixture-shards.json` for both lineage suites.
3. Author OpenSpec artifacts under `openspec/changes/<change_id>/` (no spec deltas required).

## Hard Invariants

- Preserve 100% of assertions, negative controls, tamper/forgery checks, and isolation guarantees across both `goal-first` and `task-guided` PR-fix lineage suites — zero dropped checks.
- Keep `tests/test-shard.test.mjs` passing unmodified (dynamic test-title discovery and sum checks against `tests/fixture-shards.json`, plus `< 135_000 ms` lineage peak invariant).
- Do NOT touch `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/test-shard.test.mjs`, `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, or `.github/**` (100% disjoint for parallel Wave 60 execution).

## Non-Goals

- Changing CI workflow shard counts, `scripts/shard-weights.json`, or `scripts/test-shard.mjs` (owned by sibling Wave 60 brief).
- Modifying product code under `skills/**`.

## Done Looks Like

- Both `item55-pr-fix-lineage-goal-first.test.mjs` and `item55-pr-fix-lineage-task-guided.test.mjs` achieve balanced 4-worker LPT loads (`spread <= 1.15`, peak reduced materially below the `129,039 ms` / `132,682 ms` baselines).
- Both suites pass standalone and sharded (`runTestFiles`), and `node --test tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and zero headroom alerts.
