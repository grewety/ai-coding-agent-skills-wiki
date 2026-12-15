---
title: Change Brief — Rebalance Remaining win32/6 Shard 4/6 Tail and Close Wave 79-A Comment, Export, and Bound Advisories
type: brief
project: ai-coding-agent-skills
slug: test-shard-win32-shard4-final-rebalance-and-comment-surface-cleanup
change_id: test-shard-win32-shard4-final-rebalance-and-comment-surface-cleanup-01m9j9emy9wknc3j2rtj1bdc0j
github_issue: 624
prs: "628, 629"
lane: shipped
status: shipped
stage: merged-pending-archive
worktree_head: d6bf31d73cc0bbca31a3d4a6427519f702e56785
next_action: "PR #628 merged at d6bf31d7; watching batched Wave 80 Archive PR #629"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: d6bf31d73cc0bbca31a3d4a6427519f702e56785
receipt_sha256: none
summary: "Rebalance win32/6 Shard 4/6 (150-162s -> 119s live, PR CI 2m42s), strengthen Shard 4/6 & 6/6 assertions, clean seed comment, keep partitionWindowsJobs private"
---

# Change Brief: Rebalance Remaining win32/6 Shard 4/6 Tail and Close Wave 79-A Comment, Export, and Bound Advisories

## Goal

Eliminate the remaining Blacksmith Windows (`win32/6`) Shard `4/6` tail observed after Wave 79-A (`#616` / PR `#620`) and close all 3 Wave 79-A R1 low advisory findings:

1. **Rebalance remaining `win32/6` Shard `4/6` tail onto underloaded Shards `1/6` / `2/6` in `scripts/test-shard.mjs`:**
   - Live Wave 79 PR CI runs after W79-A (`48759609412` / PR `#620`: `3/6` `117 s`, `6/6` `132 s`, `5/6` `144 s`, `4/6` `146 s`, `2/6` `148 s`, `1/6` `182 s` [VM spike]; `48760357693` / PR `#621`: `1/6` `105 s`, `2/6` `109 s`, `5/6` `124 s`, `3/6` `140 s`, `6/6` `140 s`, `4/6` `162 s`) confirmed Shard `6/6` dropped `-31 s` (`171 s -> 132–140 s`), while Shard `4/6` (`146–162 s`) still ran `+53–57 s` slower than `1/6` (`105 s`) and `2/6` (`109 s`) on PR `#621`.
   - Shed remaining heavy subprocess work from Shard `4/6` onto underloaded `1/6` / `2/6` / `5/6` while preserving all existing `win32/6` hotspot rules, `hostedWindowsSixShardCeilings`, and `blacksmithWindowsReplayCeilings`, and keeping `win32/8`, `darwin/2`, and `darwin/4` layouts 100% identical to `main`.
2. **Close Wave 79-A R1 low finding #1 (`scripts/test-shard.mjs:46`):**
   - Update the stale comment above `blacksmithWindowsSeedGroups` that claimed seeds "leave room for Candidate Check on shard 2 and Gate Capture on 3" so it accurately describes the actual seeded groups and notes that refinement preserves the final layout contract verified by tests.
3. **Close Wave 79-A R1 low finding #2 (`tests/test-shard.test.mjs:237`):**
   - Strengthen the quantitative Shard `4/6` and `6/6` load-balance assertions in `tests/test-shard.test.mjs` to assert explicit bounds against the `win32/6` mean/median (and absolute sum/peak bounds) in addition to the relative `1.01x` check against other shards.
4. **Close Wave 79-A R1 low finding #3 (`scripts/test-shard.mjs:245`):**
   - Remove the unnecessary public export of internal `partitionWindowsJobs` if the custom-`separate` seed-guard test can validate through the existing public `partitionTestFiles` API (or an explicitly documented test hook if required by the spec), keeping the module's public export surface minimal and clean.
5. **Update `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`):**
   - Keep steady-state normative wording aligned with the updated `win32/6` seed/balance contract and strictly `<= 38,500 B` (currently `38,198 B`, `302 B` headroom below soft cap).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% unchanged from `main`.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` MUST remain exported, deeply frozen, pinned via `assert.deepEqual`, and satisfied by the layout.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B` (currently `25,337 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `scripts/AGENTS.md`, `tests/check-candidate.test.mjs`, `skills/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 80).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and projected `native-test-scheduling/spec.md <= 38,500 B`.
