---
title: "Change Brief — Split Goal-First stale-evidence/archive fixture and reconcile native-test-scheduling drift"
type: brief
project: ai-coding-agent-skills
slug: split-goal-first-lineage-and-reconcile-spec-drift
change_id: split-goal-first-lineage-and-reconcile-spec-drift-01mb16nytbc4x25nv9nbd7x876
github_issue: "1215"
scope_paths: openspec/specs/native-test-scheduling/spec.md, tests/item55-pr-fix-lineage-goal-first.test.mjs, tests/item55-pr-fix-lineage-fixture.mjs, tests/test-shard.test.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/test-shards.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: native-test-scheduling
lane: shipped
status: shipped
stage: pr-open
priority: 10
depends_on: none
prs: "1218, 1220"
next_action: "Watch PR #1218 CI and settle checks (#1215)"
worktree_head: c8d253d610de569c36dad45f278f16dc1fef9c20
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 31521611c714ba31aea05f28c0d8e3725a6af785
review_gates_required: none
receipt_sha256: none
summary: "Split Goal-First stale-evidence/archive-replay fixture, cut peak Windows shard latency, and reconciled native-test-scheduling spec drift (PR #1218, #1220; #1215)"
---

# Change Brief: Split Goal-First stale-evidence/archive fixture and reconcile native-test-scheduling drift

## Goal

1. Resolve confirmed Wave-51 spec contradiction `goal-first-stale-evidence-archive-replay-combined` (`openspec/specs/native-test-scheduling/spec.md:472` vs `tests/item55-pr-fix-lineage-goal-first.test.mjs:152-155`, `tests/item55-pr-fix-lineage-fixture.mjs:313,317,570`, `tests/fixture-durations.json:898`) AND reduce Windows shard critical-path tail latency by splitting the combined `95,298ms` Goal-First stale-evidence + archive-replay `"receipt"` fixture into independent stale-evidence control and archive-replay fixtures (updating `tests/fixture-durations.json`, pinned fixture inventory counts in `tests/test-shard.test.mjs`, and shard placement if needed so peak Windows shards drop from `596s` / `9m56s` in run `52547993217`).
2. Resolve confirmed Wave-51 spec contradiction `fixture-discovery-output-unframed` (`openspec/specs/native-test-scheduling/spec.md:449,461` vs `tests/test-shard.test.mjs:479,482,1041,1042,1136`) by emitting `FIXTURE_NAMES_JSON ` framing consistently in `assertFixtureInventory` and historical runner replay or clarifying the spec to match intentional bare-JSON discovery vs framed suite checks.

## Scope

- `openspec/specs/native-test-scheduling/spec.md`
- `tests/item55-pr-fix-lineage-goal-first.test.mjs`
- `tests/item55-pr-fix-lineage-fixture.mjs`
- `tests/test-shard.test.mjs`
- `tests/fixture-durations.json`
- `tests/test-shards.mjs`

## Hard Invariants

- Preserve all Goal-First stale-lineage rejection assertions, waiver control assertions, committed archive replay checks, and un-sharded `node tests/item55-pr-fix-lineage-goal-first.test.mjs` direct execution semantics.
- Keep `npm test`, `npm run check:candidate`, shard-inventory parity checks, and `openspec validate --all --strict` 100% green.

## Non-Goals

- Do not alter `openspec/specs/contained-independent-review/spec.md`, `openspec/specs/openspec-integration/spec.md`, or `README.md` (covered separately by `[[reduce-spec-and-readme-headroom-alerts-01mb0rhavrwvkj3kc0fc782ydz]]`).

## Done Looks Like

- `goal-first-stale-evidence-archive-replay-combined` and `fixture-discovery-output-unframed` are resolved cleanly with zero remaining contradictions on `native-test-scheduling`.
- Goal-First stale-evidence controls and archive replay execute as independent fixtures calibrated in `tests/fixture-durations.json` and green across full cross-OS CI.
