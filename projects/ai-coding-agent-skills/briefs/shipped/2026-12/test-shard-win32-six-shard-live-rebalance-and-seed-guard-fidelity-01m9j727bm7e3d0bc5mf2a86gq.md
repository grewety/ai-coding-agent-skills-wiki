---
title: Change Brief — Rebalance win32/6 Shards 4/6 and 6/6 Against Live Wave 78 Timings and Close Seed-Guard and Steady-State Spec Advisories
type: brief
project: ai-coding-agent-skills
slug: test-shard-win32-six-shard-live-rebalance-and-seed-guard-fidelity
change_id: test-shard-win32-six-shard-live-rebalance-and-seed-guard-fidelity-01m9j727bm7e3d0bc5mf2a86gq
github_issue: 616
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
prs: "620, 622"
worktree_head: 2996a0f7307f399e354e6dc9935dff4d4c2fb1df
next_action: Merged at 2996a0f7; awaiting batched Wave 79 Archive PR
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 2996a0f7307f399e354e6dc9935dff4d4c2fb1df
receipt_sha256: none
summary: "Rebalanced win32/6 shards 4/6 and 6/6, wired separate into seed guard, added quantitative load-balance tests, and updated native-test-scheduling spec to steady-state wording (38,198 B)"
---

# Change Brief: Rebalance win32/6 Shards 4/6 and 6/6 Against Live Wave 78 Timings and Close Seed-Guard and Steady-State Spec Advisories

## Goal

Eliminate the live `+25–37 s` Blacksmith Windows (`win32/6`) tail skew on Shards `4/6` and `6/6` observed across Wave 78 PR CI runs (`48752640190` / PR `#613`: `1/6` `130 s`, `2/6` `124 s`, `3/6` `125 s`, `4/6` `160 s`, `5/6` `137 s`, `6/6` `138 s`; `48753331793` / PR `#614`: `1/6` `131 s`, `2/6` `134 s`, `3/6` `141 s`, `4/6` `164 s`, `5/6` `148 s`, `6/6` `171 s`) and close all 3 Wave 78-A (`#609`) R1 low advisory findings:

1. **Rebalance `win32/6` Shards `4/6` and `6/6` onto underloaded Shards `2/6` / `3/6` in `scripts/test-shard.mjs`:**
   - Live PR `#613`/`#614` `TEST_SHARD_TIMINGS_MS` show why `4/6` (`160–164 s`) and `6/6` (`138–171 s`) still trail `1/6–3/6` (`124–141 s`):
     - `4/6` still runs `delivery-operations-supervisor.test.mjs` (`67–69 s`) + `item55-pr-fix-lineage-task-guided.test.mjs` (`56–61 s`) + `check-candidate.test.mjs` (`16–18 s`) + `test-shard.test.mjs` (`16 s`) together.
     - `6/6` runs `item55-pr-fix-lineage-goal-first.test.mjs` (`54–66 s`) + `run-readonly-review.test.mjs` (`34–43 s`) + `worktree-lifecycle.test.mjs` (`31–38 s`) + `gate-capture.test.mjs` (`26–33 s`) together.
     - Meanwhile `3/6` has only 7 suites (`delivery-operations.test.mjs` `52–63 s`, `operator-workflow.test.mjs` `46–55 s`, `intent-driven-adr.test.mjs` `29–34 s`, plus 4 fast suites) and `2/6` finishes in `124–134 s`.
   - Adjust `win32/6` hotspot separation rules and/or `blacksmithWindowsSeedGroups` in `scripts/test-shard.mjs` so `4/6` and `6/6` shed heavy subprocess work onto lighter shards (`2/6` / `3/6` / `1/6`) while preserving all existing `win32/6` hotspot rules, `hostedWindowsSixShardCeilings`, and `blacksmithWindowsReplayCeilings`, and keeping `win32/8`, `darwin/2`, and `darwin/4` layouts 100% identical to `main`.
2. **Close Wave 78-A R1 low finding #3 (`scripts/test-shard.mjs:233`):**
   - Pass the `separate` parameter received by `partitionWindowsJobs` directly to `assertBlacksmithWindowsSeedGroups(blacksmithWindowsSeedGroups, separate)` instead of hardcoding `hotspotGroups.get("win32/6")`, so custom caller hotspot rules are honored by seed validation too.
3. **Close Wave 78-A R1 low finding #1 (`tests/test-shard.test.mjs:220`):**
   - Add quantitative load-balance assertions in `tests/test-shard.test.mjs` verifying that Shard `4/6` and Shard `6/6` median-weight sums and two-lane peaks stay bounded relative to the rest of `win32/6` (not only suite-name placement checks), plus a unit test verifying `partitionWindowsJobs` validates seeds against the passed `separate` argument.
4. **Close Wave 78-A R1 low finding #2 (`openspec/specs/native-test-scheduling/spec.md`):**
   - Replace delta-relative wording ("move from shard 4 to shard 5") with steady-state normative wording describing the resulting `win32/6` separation contract, while keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `<= 38,500 B` (currently `38,235 B`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% unchanged from `main`.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` MUST remain exported, deeply frozen, pinned via `assert.deepEqual`, and satisfied by the layout.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/installers/stage.mjs`, `tests/helpers/private-temp.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `skills/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 79).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and projected `native-test-scheduling/spec.md <= 38,500 B`.
