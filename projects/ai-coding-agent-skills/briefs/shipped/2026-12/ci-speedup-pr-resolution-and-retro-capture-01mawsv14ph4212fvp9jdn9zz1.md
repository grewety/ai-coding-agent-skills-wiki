---
title: "Change Brief — CI speedup checklist, zero-touch PR thread resolution, and Windows shard balance"
type: brief
project: ai-coding-agent-skills
slug: ci-speedup-pr-resolution-and-retro-capture
change_id: ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1
github_issue: "1118"
scope_paths: skills/delivery-operations/release-train-supervisor/, tests/test-shards.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/fixture-durations.json, tests/fixture-shards.json, scripts/shard-weights.json
scope_specs: none
lane: shipped
status: shipped
stage: finish
track: loop-improvement
priority: 10
depends_on: none
prs: "1119, 1121"
next_action: "Watch PR #1119 CI and Aikido checks then merge"
worktree_head: 9f13f117
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 9ecefa6bd157ed741f961d18101cd10dea6e4527
review_gates_required: none
receipt_sha256: none
summary: "Rebalanced Windows CI shard 3/6 (-45% to -50% peak), added hosted CI timing audit to Q1 retrospective, and made grant-bound PR thread resolution explicit (release-train-supervisor 1.31.13)"
---

# Change Brief: CI speedup checklist, zero-touch PR thread resolution, and Windows shard balance

## Goal

Eliminate two operational friction points and one CI bottleneck surfaced during Wave-31:
1. Tighten `skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md` **Q1 (Speed & Critical Path)** so end-of-wave retrospectives explicitly inspect GitHub Actions job, shard, and step durations (`gh run view --json jobs`, `gh api .../actions/jobs/<id>`) and turn repeatable CI bottlenecks (slow OS shards, setup/cache gaps, redundant test work) into speedup briefs.
2. Make **zero-touch PR review comment replies and thread resolution** explicit in `skills/delivery-operations/release-train-supervisor/references/wave-train.md` (and `SKILL.md` if needed) so active `finish` / Zero-Touch Wave-Train grants unequivocally authorize replying to PR review comments and resolving threads for verified fixes or documented non-blocking/baseline/archived-artifact dispositions until `unresolvedThreads: 0`.
3. Rebalance the Windows CI shard `3/6` critical-path bottleneck observed on PR `#1115` (`19m52s` on `Verify skills (windows-2025 (3/6))` vs `2m18s–5m16s` across the other 5 Windows shards) in `tests/test-shards.mjs` / shard timing weights.

## Scope

1. **Skill Runbook & Checklist Updates (`release-train-supervisor`):**
   - Update `references/self-improvement-loop.md` **Q1 (Speed & Critical Path)** to require auditing hosted GitHub Actions run/job/shard/step timings (e.g., Windows vs Linux/macOS shard skew, dependency install/cache steps, redundant test invocations) and raising actionable CI-speedup briefs when an outlier recurs or dominates end-to-end latency.
   - Update `references/wave-train.md` (and `SKILL.md` summary line if needed) so active `finish` and bounded `wave-train` grants explicitly include posting PR review disposition replies and resolving PR review threads (`unresolvedThreads: 0`, `mergeStateStatus: CLEAN`) for verified fixes, unchanged baseline items, style-only nits, and archived-artifact findings without requesting an extra confirmation turn.
2. **Windows CI Shard `3/6` Speedup (`tests/test-shards.mjs` / test timing balance):**
   - Profile which test files in Windows shard `3/6` caused the `19m25s` step duration on Blacksmith (`blacksmith-4vcpu-windows-2025`) vs `2m18s–5m16s` on shards `1,2,4,5,6`, update shard weights/timing estimates (or eliminate unnecessary subprocess wait bottlenecks inside the offending test suite without weakening assertions), and verify balanced Windows shard durations and `matrix_parity` / `shard_inventory` checks.
3. **Tests & Mechanical Companions:**
   - Add targeted assertions in `tests/delivery-operations-supervisor.test.mjs` / shard tests covering balanced Windows shard weight selection and the updated Q1 / PR-thread-resolution policy prose.
   - Include all `AGENTS.md` `openspec-mechanical-companions` version/inventory bumps for `release-train-supervisor` (`.claude-plugin/marketplace.json`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`, `docs/`, `tests/`).

## Hard Invariants

- Never skip tests, relax assertions, or suppress genuine CI/security findings to shorten CI runtime.
- Zero-touch PR thread resolution applies only to verified fixes, documented style-only/out-of-scope nits, unchanged baseline findings, or archived-artifact notes—genuine unfixed blockers, goal/scope/invariant drift, or ambiguous security false-positive judgment still escalate via Decision Card.
- Mid-wave retrospective rescue across rotations (`wiki-delivery-sync`) lives in sibling brief `rescue-retrospective-across-mid-wave-rotations-01mawt3jh98q80vs8aexwaq9km` (`scope_paths` remain disjoint for parallel execution).

## Non-Goals

- Modifying `skills/delivery-operations/wiki-delivery-sync/` (owned by `rescue-retrospective-across-mid-wave-rotations-01mawt3jh98q80vs8aexwaq9km`).
- Changing GitHub branch protection rules remotely or disabling Windows/macOS CI matrix legs.

## Done Looks Like

- `self-improvement-loop.md` Q1 explicitly covers hosted CI job/shard/step duration analysis and CI-speedup briefs.
- `wave-train.md` explicitly covers zero-touch PR comment replies and review-thread resolution under active `finish` / `wave-train` grants.
- Windows CI shard `3/6` skew is diagnosed and rebalanced so all Windows shards finish in balanced wall time with `shard_inventory` green.
- All updated supervisor, packaging, and shard balance tests pass.
