---
title: Change Brief — Rebalance Blacksmith Windows Shard 6/6 and Restore Native Test Scheduling Spec Precision
type: brief
project: ai-coding-agent-skills
slug: test-shard-win32-shard6-rebalance-and-spec-wording-precision
change_id: test-shard-win32-shard6-rebalance-and-spec-wording-precision-01m9jegfh2fq3q0aad7e3k84af
github_issue: 637
prs: "641, 643"
lane: shipped
status: shipped
stage: merged
worktree_head: 58f0dbd4dd3821e2f5e5f2fc5afbfe79d2c2b067
next_action: "PR #641 squash-merged at 58f0dbd4; awaiting Wave 82 batched archive PR"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 58f0dbd4dd3821e2f5e5f2fc5afbfe79d2c2b067
receipt_sha256: none
summary: "Rebalanced Blacksmith Windows win32/6 Shard 6/6 (dropping live Shard 6/6 from 160s avg / 166s peak to 142s-145s across PR #641/#642), closed all 3 W81-C R1 lows, and reduced native-test-scheduling spec to 37,823 B (Issue #637, PR #641 at 58f0dbd4, Archive PR #643 at 0bde4a12)."
---

# Change Brief: Rebalance Blacksmith Windows Shard 6/6 and Restore Native Test Scheduling Spec Precision

## Goal

Shave ~25–35s off every PR CI critical path on Blacksmith Windows `win32/6` (where live Wave 81 PRs `#633`/`#634`/`#635` averaged `160s` on Shard `6/6` — peaking at `166s` on PR `#635` — vs. `122s` on Shard `4/6` and `124s` on Shard `1/6`) and close all 3 Wave 81-C (`#632` / PR `#633`) R1 low advisories while keeping `openspec/specs/native-test-scheduling/spec.md` strictly `< 38,000 B`:

1. **Rebalance Blacksmith Windows `win32/6` Shard `6/6` (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Inspect current Shard `6/6` test inventory and weights in `scripts/test-shard.mjs` and shift one heavy test suite (or adjust `blacksmithWindowsSeedGroups` / hotspot separation) off Shard `6/6` onto the lightest shard (`4/6` at `122s` avg or `1/6` at `124s` avg) without regressing any hotspot separation or exceeding `hostedWindowsSixShardCeilings` or `blacksmithWindowsReplayCeilings`.
   - Update `blacksmithWindowsReplayCeilings` / pinned placement assertions in `tests/test-shard.test.mjs` to lock the improved `win32/6` balance (lowering Shard `6/6`'s modeled weight & peak span cleanly), while preserving `win32/8`, `darwin/2`, and `darwin/4` layouts 100% identical to `main` (`cf45ed26`).
2. **Close Wave 81-C R1 low #1 (`specs/native-test-scheduling/spec.md` independence wording):**
   - Restore the explicit `"independently of the scheduler"` wording (in a shared normative clause or across the affected Wave 25/26/38/41/42/43 scenarios) so the test-design invariant is stated with full precision without weakening it.
3. **Close Wave 81-C R1 low #2 (`specs/native-test-scheduling/spec.md` `Reject conflicting seeds` trigger):**
   - Restore the exact trigger wording `"a caller rule separates two files in a seed group"` in the `Reject conflicting seeds` scenario so it matches the exact code and unit-test check (`check-candidate.test.mjs` and `openspec-delivery.test.mjs`).
4. **Close Wave 81-C R1 low #3 (`scripts/test-shard.mjs` `blacksmithWindowsSeedGroups` comment):**
   - Restore the clarifying note in the `blacksmithWindowsSeedGroups` comment explaining that remaining seeds provide replay refinement's starting layout (while `improve()` / `scoreBlacksmith` enforce hotspot separation and may move seeded files during refinement, and tests verify final placements).
5. **Author OpenSpec change artifacts (`skip_specs` omitted / `false`):**
   - Under `openspec/changes/test-shard-win32-shard6-rebalance-and-spec-wording-precision-01m9jegfh2fq3q0aad7e3k84af/` with `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md` delta keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `< 38,000 B`.

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (do NOT edit `openspec/specs/native-test-scheduling/spec.md` directly!)

## Hard Invariants

- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main` (`cf45ed26`); all 75 test files covered with zero drops or duplicates.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` remain exported, deeply frozen, pinned via `assert.deepEqual`, and satisfied, with Shard `6/6` modeled weight strictly lower than `main` (`cf45ed26`).
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay strictly `< 38,000 B` (below `38,500 B` soft cap) with zero dropped scenarios (`spec-semantic-lint` green).
- Do NOT edit `openspec/specs/native-test-scheduling/spec.md` directly (only the change delta under `openspec/changes/.../specs/native-test-scheduling/spec.md`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/worktree-readonly-review/**` (100% file-disjoint for 3-Driver parallel Wave 82).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and projected `native-test-scheduling/spec.md < 38,000 B`.
