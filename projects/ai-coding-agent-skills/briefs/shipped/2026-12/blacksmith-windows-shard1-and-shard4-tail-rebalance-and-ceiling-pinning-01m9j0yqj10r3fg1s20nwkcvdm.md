---
title: Change Brief — Rebalance Blacksmith Windows Shards 1/6 and 4/6 Against 5/6 and Pin Replay Ceilings
type: brief
project: ai-coding-agent-skills
slug: blacksmith-windows-shard1-and-shard4-tail-rebalance-and-ceiling-pinning
change_id: blacksmith-windows-shard1-and-shard4-tail-rebalance-and-ceiling-pinning-01m9j0yqj10r3fg1s20nwkcvdm
github_issue: "#595"
prs: "#599"
lane: shipped
status: shipped
stage: merged
worktree_head: 48b0b4f7cc2188e536fe6d462b0e027b5a05a7d5
next_action: "PR #599 merged; awaiting batched Wave 76 archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: e42ecc004b9ffec29d6dcf2d0b5b7acb81c87948
receipt_sha256: none
summary: Rebalance Blacksmith Windows Shards 1/6 and 4/6 Against 5/6 and Pin Replay Ceilings
---

# Change Brief: Rebalance Blacksmith Windows Shards 1/6 and 4/6 Against 5/6 and Pin Replay Ceilings

## Goal

Eliminate the new `+50–53 s` Blacksmith Windows (`win32/6`) shard skew exposed across 5 back-to-back live Wave 75 runs (`48736097437`, `48736637290`, `48736671974`, `48737242998`, `48737281511`) after Wave 75-A (`#588`) cut Shard `6/6` by `-50 s` (`163–169 s` -> `117 s` median):
- 5-run live Blacksmith Windows medians: `1/6` **`152 s`** (`130–162 s`; `129 s` test step on `48736671974`), `4/6` **`149 s`** (`136–167 s`; `112 s` test step), `3/6` `139 s`, `2/6` `122 s`, `6/6` `117 s`, `5/6` **`99 s`** (`98–111 s`; `74 s` test step).
- Root cause: Shard `1/6` (14 files) packs `protected-finish.test.mjs`, `item55-pr-fix-lineage-task-guided.test.mjs`, `item55-finish-credits.test.mjs`, `gate-capture.test.mjs`, `implementer-runtime.test.mjs`, and `run-implementer.test.mjs`; Shard `4/6` (12 files) packs `low-touch-delivery.test.mjs`, `delivery-operations.test.mjs`, `openspec-orchestration-core.test.mjs`, `openspec-worker-continuation.test.mjs`, and `review-incremental.test.mjs`; while Shard `5/6` (11 files) carries mostly lighter suites alongside `review-direct-receipts.test.mjs` and `delivery-preflight.test.mjs`.

1. **Rebalance `win32/6` tail cohorts and export/guard `blacksmithWindowsReplayCeilings` in `scripts/test-shard.mjs`:**
   - Add targeted `win32/6` hotspot separation / balancing rules so `protected-finish.test.mjs` does not stack with heavy Shard `1/6` subprocess suites (`item55-pr-fix-lineage-task-guided.test.mjs`, `implementer-runtime.test.mjs`, `gate-capture.test.mjs`) and `low-touch-delivery.test.mjs` does not stack with heavy Shard `4/6` suites (`delivery-operations.test.mjs`, `openspec-orchestration-core.test.mjs`), shedding heavy work onto underloaded shards (such as `5/6` and `6/6`) while keeping all existing `win32/6` hotspot rules, `hostedWindowsSixShardCeilings`, and `blacksmithWindowsReplayCeilings` satisfied and keeping `win32/8`, `darwin/2`, and `darwin/4` layouts 100% unchanged.
   - **Close Wave 75-A R1 low finding #2:** Export `blacksmithWindowsReplayCeilings` as a frozen constant from `scripts/test-shard.mjs`, validate `blacksmithWindows.runs.length === blacksmithWindowsReplayCeilings.length` cleanly (no unchecked index destructuring `TypeError`), and keep modeled Blacksmith `win32/6` sums tightly balanced (`<= 177 s`, max/min ratio `<= 1.03`, peak `<= 90 s`).
2. **Pin `blacksmithWindowsReplayCeilings` and assert new `win32/6` separations in `tests/test-shard.test.mjs`:**
   - Import and pin `blacksmithWindowsReplayCeilings` via `assert.deepEqual` in `tests/test-shard.test.mjs` (eliminating duplicated literals) alongside existing `assert.deepEqual(hostedWindowsSixShardCeilings, ...)`.
   - Independently assert the new `win32/6` tail-separation constraints and verify `win32/8`, `darwin/2`, and `darwin/4` remain unchanged.
3. **Author concise OpenSpec spec delta for `openspec/specs/native-test-scheduling/spec.md` (`skip_specs` omitted / `false`):**
   - **Close Wave 75-A R1 low finding #1:** Name the `win32/6` hotspot separations and Wave 71 Blacksmith replay ceilings explicitly in `specs/native-test-scheduling/spec.md` while keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `<= 38,500 B` (currently `37,877 B` — tighten redundant wording inside the modified requirement if needed so projected size stays `<= 38,500 B`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `win32/8`, `darwin/2`, and `darwin/4` assignments and ceilings MUST remain 100% unchanged.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` MUST be exported from `scripts/test-shard.mjs`, pinned via `assert.deepEqual` in `tests/test-shard.test.mjs`, and satisfied by the layout.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `skills/**`, `tests/delivery-preflight.test.mjs`, or any other test suite outside `tests/test-shard.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 76).

## Done Looks Like

- `node --test tests/test-shard.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, projected `native-test-scheduling/spec.md` `<= 38,500 B`, and live Blacksmith Windows `win32/6` tail drops toward `<= ~135 s`.
