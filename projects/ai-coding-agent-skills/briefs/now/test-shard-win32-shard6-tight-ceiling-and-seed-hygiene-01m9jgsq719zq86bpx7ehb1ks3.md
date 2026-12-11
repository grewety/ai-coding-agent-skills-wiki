---
title: Change Brief — Tighten Win32 Shard 6/6 Ceiling, Trim Redundant Seeds, and Unify Spec Independence Wording
type: brief
project: ai-coding-agent-skills
slug: test-shard-win32-shard6-tight-ceiling-and-seed-hygiene
change_id: test-shard-win32-shard6-tight-ceiling-and-seed-hygiene-01m9jgsq719zq86bpx7ehb1ks3
github_issue: 645
lane: now
status: implementing
stage: implementation
worktree_head: 0bde4a12697ad4a0389dcb151625758108f15aea
next_action: Driver W83-B tightening Shard 6/6 ceiling, trimming redundant seeds, and unifying spec independence wording
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
---

# Change Brief: Tighten Win32 Shard 6/6 Ceiling, Trim Redundant Seeds, and Unify Spec Independence Wording

## Goal

Close all 3 Wave 82-A (`#637` / PR `#641`) R1 low advisories cleanly while locking in Wave 82-A's live Blacksmith Windows `win32/6` Shard 6/6 speedup (`160s` avg / `166s` peak in Wave 81 -> `142s–145s` on PRs `#641`/`#642`) and keeping `openspec/specs/native-test-scheduling/spec.md` strictly `< 37,800 B`:

1. **Tighten the `tests/test-shard.test.mjs` Shard `6/6` regression ceiling (W82-A R1 low #1):**
   - Currently the Shard `6/6` regression guard in `tests/test-shard.test.mjs` only asserts `sum <= 171_900` and `peak <= 85_900` (just `100 ms` below the `cf45ed26` baseline of `172_000`/`86_000`), which would let a later seed or refinement change give back nearly all of Wave 82-A's gain.
   - Measure the exact current modeled Shard `6/6` `sum` and `peak` on `0bde4a12` and tighten the regression guard (plus `blacksmithWindowsReplayCeilings` if appropriate) closely around the achieved post-rebalance values so the improvement is permanently locked in.
2. **Trim unnecessary non-heavy filenames from `blacksmithWindowsSeedGroups` (W82-A R1 low #2):**
   - Wave 82-A expanded `blacksmithWindowsSeedGroups` from ~37 to ~54 of 75 files; because `useReplaySeeds` activates only when every seeded file is present in the selection, unnecessary light files increase filename-coupling brittleness.
   - Prune redundant light files from `blacksmithWindowsSeedGroups` while verifying that the resulting `win32/6` layout preserves the improved Shard `6/6` balance (modeled Shard `6/6` sum/peak no worse than `0bde4a12`, all hotspot separations intact, and `hostedWindowsSixShardCeilings` + `blacksmithWindowsReplayCeilings` satisfied), and keeping `win32/8`, `darwin/2`, and `darwin/4` layouts 100% identical to `main` (`0bde4a12`).
3. **Unify the remaining mixed independence wording in `specs/native-test-scheduling/spec.md` (W82-A R1 low #3):**
   - Align the two remaining standalone independence clauses (`"tests name cohorts independently of scheduler hotspot groups"` and `"tests name each pair independently"`) with the requirement-level shared independence clause `"Regression tests SHALL assert the named hotspot placements independently of the scheduler"` without dropping any scenario or weakening any invariant, keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `< 37,800 B` (`spec-semantic-lint` / `archive_projection` green).
4. **Author OpenSpec change artifacts (`skip_specs` omitted / `false`):**
   - Under `openspec/changes/test-shard-win32-shard6-tight-ceiling-and-seed-hygiene-01m9jgsq719zq86bpx7ehb1ks3/` with `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md` delta (do NOT edit `openspec/specs/native-test-scheduling/spec.md` directly!).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (do NOT edit `openspec/specs/native-test-scheduling/spec.md` directly!)

## Hard Invariants

- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main` (`0bde4a12`); all 75 test files covered with zero drops or duplicates.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` remain exported, deeply frozen, pinned via `assert.deepEqual`, and satisfied, with Shard `6/6` modeled weight no higher than `0bde4a12` and guarded tightly in `tests/test-shard.test.mjs`.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay strictly `< 37,800 B` with zero dropped scenarios (`spec-semantic-lint` / `archive_projection` green).
- Do NOT edit `openspec/specs/native-test-scheduling/spec.md` directly (only the change delta under `openspec/changes/.../specs/native-test-scheduling/spec.md`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/worktree-readonly-review/**` (100% file-disjoint for 3-Driver parallel Wave 83).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and projected `native-test-scheduling/spec.md < 37,800 B`.
