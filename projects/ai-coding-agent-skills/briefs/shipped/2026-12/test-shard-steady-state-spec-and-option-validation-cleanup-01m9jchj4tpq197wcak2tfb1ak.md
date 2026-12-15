---
title: Change Brief — Tighten Steady-State Native Test Scheduling Spec Wording and Validate partitionTestFiles Options
type: brief
project: ai-coding-agent-skills
slug: test-shard-steady-state-spec-and-option-validation-cleanup
change_id: test-shard-steady-state-spec-and-option-validation-cleanup-01m9jchj4tpq197wcak2tfb1ak
github_issue: 632
lane: shipped
status: shipped
stage: merged
prs: "633, 636"
worktree_head: 88f4e44ecfae0b9ec93df0261c9866d6c1fb57bd
next_action: "PR #633 squash-merged at 88f4e44e; awaiting batched Wave 81 Archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 88f4e44ecfae0b9ec93df0261c9866d6c1fb57bd
receipt_sha256: none
summary: "Replaced historical migration wording with steady-state assertions, tightened native-test-scheduling/spec.md from 38,215 B to 37,911 B (zero dropped scenarios, identical layouts), added TypeError validation + spec docs for partitionTestFiles blacksmithWindowsHotspots, and completed blacksmithWindowsSeedGroups comment (#632, PR #633 at 88f4e44e, Archive PR #636 at cf45ed26)"
---

# Change Brief: Tighten Steady-State Native Test Scheduling Spec Wording and Validate partitionTestFiles Options

## Goal

Close all 4 Wave 80-B (`#624` / PR `#628`) R1 low advisory findings and reclaim spec byte headroom in `openspec/specs/native-test-scheduling/spec.md` (currently `38,215 B`, only `285 B` below the `38,500 B` soft cap) without altering any shard layout:

1. **Steady-state test assertion & spec wording (W80-B R1 lows #1 & #2):**
   - Replace historical migration wording ("should move from shard 4/6" in `tests/test-shard.test.mjs:230` and "shards 1, 2 and 5 receive subprocess suites from shard 4" in `openspec/specs/native-test-scheduling/spec.md`) with verifiable steady-state assertions and normative wording naming the pinned suites (`evidence-retention.test.mjs` on shard `1/6`, the Task-Guided PR-fix Lineage suite and `openspec-delivery.test.mjs` on shard `2/6`, `test-shard.test.mjs` on shard `5/6`).
   - Tighten repetitive wording across the modified `native-test-scheduling` requirements so the projected spec drops cleanly below `38,000 B` (`> 500 B` headroom below `38,500 B` soft cap) with zero dropped scenarios or weakened invariants.
2. **Validate `partitionTestFiles` `blacksmithWindowsHotspots` option & document it in the spec (W80-B R1 low #3, `scripts/test-shard.mjs:411`):**
   - Validate that when `blacksmithWindowsHotspots` is provided to `partitionTestFiles`, it is an array of arrays of strings (throwing a descriptive `TypeError` on invalid shapes instead of a generic runtime failure), document the option in `specs/native-test-scheduling/spec.md`, and add unit tests in `tests/test-shard.test.mjs` covering invalid option shapes.
3. **Complete the `blacksmithWindowsSeedGroups` comment (W80-B R1 low #4, `scripts/test-shard.mjs:46`):**
   - List `openspec-delivery.test.mjs` alongside `check-candidate.test.mjs` and the Task-Guided PR-fix Lineage suite for shard 2 and note that seeds apply only when every seeded file is present in the selection (`useReplaySeeds`).
4. **Author OpenSpec change artifacts (`skip_specs` omitted / `false`):**
   - Under `openspec/changes/test-shard-steady-state-spec-and-option-validation-cleanup-01m9jchj4tpq197wcak2tfb1ak/` with `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md` delta.

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% identical to `main` (`a5644c16`) — zero layout changes, zero drops/duplicates across all 75 test files.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` MUST remain exported, deeply frozen, pinned via `assert.deepEqual`, and satisfied.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST drop `< 38,000 B` (strictly `<= 38,500 B` soft cap) with zero dropped scenarios (`spec-semantic-lint` green).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `scripts/AGENTS.md`, `tests/run-readonly-review.test.mjs`, `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/worktree-readonly-review/**` (100% file-disjoint for 3-Driver parallel Wave 81).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and projected `native-test-scheduling/spec.md < 38,000 B`.
