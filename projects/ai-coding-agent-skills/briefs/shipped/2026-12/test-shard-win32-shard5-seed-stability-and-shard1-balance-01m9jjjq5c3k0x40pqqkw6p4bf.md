---
title: Change Brief — Stabilize Win32 Shard 5 Seed Anchor and Audit Shard 1/6 Balance
type: brief
project: ai-coding-agent-skills
slug: test-shard-win32-shard5-seed-stability-and-shard1-balance
change_id: test-shard-win32-shard5-seed-stability-and-shard1-balance-01m9jjjq5c3k0x40pqqkw6p4bf
github_issue: 651
prs: "655, 657"
lane: shipped
status: shipped
stage: awaiting-archive
worktree_head: 46600cffe6dcc8d98c1229be6351da460df5fd9e
next_action: "Batched Wave 84 archive PR after #656 merges"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 46600cff
receipt_sha256: none
summary: "Re-anchored test-shard.test.mjs in win32/6 Shard 5/6 seed group with perturbation regression, refined Shard 4/6 seed lowering modeled max sum to 176,800 ms, and clarified modeled-vs-live Shard 6/6 comments (Issue #651, PR #655 at 46600cff, Archive PR #657 at ae29f00a)."
---

# Change Brief: Stabilize Win32 Shard 5 Seed Anchor and Audit Shard 1/6 Balance

## Goal

Close Wave 83-B (`#645` / PR `#648`) R1 low advisories #1 and #2 and keep Blacksmith Windows `win32/6` shards tightly balanced without breaking any existing ceiling or spec invariant:

1. **Re-anchor `test-shard.test.mjs` in the Shard `5/6` seed group (`scripts/test-shard.mjs` — W83-B R1 low #1):**
   - Wave 83-B pruned `test-shard.test.mjs` out of `blacksmithWindowsSeedGroups[4]`, leaving its spec-mandated Shard `5/6` placement (`tests/test-shard.test.mjs:229`) reliant on incidental `finishLayout`/`improve` behavior rather than a deterministic seed.
   - Restore `test-shard.test.mjs` to Shard 5's replay seed group (moving seed count from `46` to `47`, still well below the pre-W83-B `54`) and add a focused regression check confirming `test-shard.test.mjs` stays deterministically on Shard `5/6` even under small weight perturbations of unrelated light suites.
2. **Audit `win32/6` Shard `1/6` vs `6/6` balance and clarify modeled-vs-live guard comments (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs` — W83-B R1 low #2 + Wave 83 CI telemetry):**
   - On Wave 83 Blacksmith CI, PR `#648` Shard `1/6` peaked at `161s` (`117s` on `#647`, `124s` on `#649`) while Shard `6/6` settled at `136s–150s`.
   - Inspect current `win32/6` modeled sums/peaks across all 6 shards; if a clean, spec-preserving seed/weight refinement lowers modeled `win32/6` max shard weight without weakening any existing ceiling or hotspot separation, apply it and pin the updated Shard `6/6` ceiling; otherwise keep the proven `061bc6c4` balance intact and clarify the `tests/test-shard.test.mjs` Shard `6/6` regression comment so it distinguishes modeled static-weight pins (`171,800 ms` sum / `85,900 ms` peak) from live Blacksmith wall-time measurements.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-win32-shard5-seed-stability-and-shard1-balance-01m9jjjq5c3k0x40pqqkw6p4bf/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main` (`061bc6c4`); all 75 test files covered with zero drops or duplicates.
- All existing `openspec/specs/native-test-scheduling/spec.md` invariants, `hostedWindowsSixShardCeilings`, `blacksmithWindowsReplayCeilings`, and hotspot separations MUST remain 100% satisfied without editing `openspec/specs/native-test-scheduling/spec.md` (kept at `37,707 B`).
- `scripts/test-shard.mjs` MUST stay well below `49,500 B` (currently `26,727 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 84).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.
