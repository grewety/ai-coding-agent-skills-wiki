---
title: "Change Brief — CI speedup checklist, zero-touch PR thread resolution, and mid-wave retrospective capture"
type: brief
project: ai-coding-agent-skills
slug: ci-speedup-pr-resolution-and-retro-capture
change_id: ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/, skills/delivery-operations/wiki-delivery-sync/, tests/test-shards.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, tests/wiki-wave-recap.test.mjs
scope_specs: none
lane: next
status: brief
stage: brief
track: loop-improvement
priority: 10
depends_on: none
prs: ""
next_action: Confirm planning authority
worktree_head: null
updated: 2026-12-27
---

# Change Brief: CI speedup checklist, zero-touch PR thread resolution, and mid-wave retrospective capture

## Goal

Eliminate three operational friction points surfaced during Wave-31:
1. Tighten `skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md` **Q1 (Speed & Critical Path)** so end-of-wave retrospectives explicitly inspect GitHub Actions job, shard, and step durations (`gh run view --json jobs`, `gh api .../actions/jobs/<id>`) and turn repeatable CI bottlenecks (slow OS shards, setup/cache gaps, redundant test work) into speedup briefs.
2. Make **zero-touch PR review comment replies and thread resolution** explicit in `skills/delivery-operations/release-train-supervisor/references/wave-train.md` (and `SKILL.md` if needed) so active `finish` / Zero-Touch Wave-Train grants unequivocally authorize replying to PR review comments and resolving threads for verified fixes or documented non-blocking/baseline/archived-artifact dispositions until `unresolvedThreads: 0`.
3. Rebalance the Windows CI shard `3/6` critical-path bottleneck observed on PR `#1115` (`19m52s` on `Verify skills (windows-2025 (3/6))` vs `2m18s–5m16s` across the other 5 Windows shards) in `tests/test-shards.mjs` / shard timing weights.
4. Rescue mid-wave retrospective telemetry across session rotations via an append-only `$WAVE_DIR/retrospective-notes.jsonl` ledger written at phase milestones and read/flushed during mid-wave rotation handovers and end-of-wave `wave-recap` (`--retrospective` / `--write-recap`).

## Scope

1. **Skill Runbook & Checklist Updates (`release-train-supervisor`):**
   - Update `references/self-improvement-loop.md` **Q1 (Speed & Critical Path)** to require auditing hosted GitHub Actions run/job/shard/step timings (e.g., Windows vs Linux/macOS shard skew, dependency install/cache steps, redundant test invocations) and raising actionable CI-speedup briefs when an outlier recurs or dominates end-to-end latency.
   - Update `references/wave-train.md` (and `SKILL.md` summary line if needed) so active `finish` and bounded `wave-train` grants explicitly include posting PR review disposition replies and resolving PR review threads (`unresolvedThreads: 0`, `mergeStateStatus: CLEAN`) for verified fixes, unchanged baseline items, style-only nits, and archived-artifact findings without requesting an extra confirmation turn.
2. **Windows CI Shard `3/6` Speedup (`tests/test-shards.mjs` / test timing balance):**
   - Profile which test files in Windows shard `3/6` caused the `19m25s` step duration on Blacksmith (`blacksmith-4vcpu-windows-2025`) vs `2m18s–5m16s` on shards `1,2,4,5,6`, update shard weights/timing estimates (or eliminate unnecessary subprocess wait bottlenecks inside the offending test suite without weakening assertions), and verify balanced Windows shard durations and `matrix_parity` / `shard_inventory` checks.
3. **Incremental Mid-Wave Retrospective Ledger (`retrospective-notes.jsonl`):**
   - Append structured milestone observations (`ts`, `wave_id`, `change_id`, `phase`, `category` mapped to Q1–Q7, `summary`, `metrics`) to `$WAVE_DIR/retrospective-notes.jsonl` during Wave-Train runner execution and expose a clean helper in `wave-train-runner` / `wiki-wave-recap.mjs` so mid-wave rotations carry accumulated retrospective evidence into `handover.md` and end-of-wave `wave-recap` merges all rotated-session notes automatically.
4. **Tests & Mechanical Companions:**
   - Add unit/integration tests covering `retrospective-notes.jsonl` append/merge across simulated mid-wave rotation and balanced Windows shard weight selection.
   - Include all `AGENTS.md` `openspec-mechanical-companions` version/inventory bumps for any modified skill packages (`release-train-supervisor`, `wiki-delivery-sync`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`, `docs/`, `tests/`).

## Hard Invariants

- Never skip tests, relax assertions, or suppress genuine CI/security findings to shorten CI runtime.
- Zero-touch PR thread resolution applies only to verified fixes, documented style-only/out-of-scope nits, unchanged baseline findings, or archived-artifact notes—genuine unfixed blockers, goal/scope/invariant drift, or ambiguous security false-positive judgment still escalate via Decision Card.
- `retrospective-notes.jsonl` must remain append-only, sanitized (zero secrets or machine-local user paths in promoted briefs/recaps), and never mutate tracked wiki files mid-wave before wave closeout.

## Non-Goals

- Changing GitHub branch protection rules remotely or disabling Windows/macOS CI matrix legs.
- Replacing the full end-of-wave 7-question retrospective (mid-wave notes feed into and enrich it).

## Done Looks Like

- `self-improvement-loop.md` Q1 explicitly covers hosted CI job/shard/step duration analysis and CI-speedup briefs.
- `wave-train.md` explicitly covers zero-touch PR comment replies and review-thread resolution under active `finish` / `wave-train` grants.
- Windows CI shard `3/6` skew is diagnosed and rebalanced so all Windows shards finish in balanced wall time with `shard_inventory` green.
- `$WAVE_DIR/retrospective-notes.jsonl` preserves mid-wave observations across simulated rotation and merges into end-of-wave `wave-recap` cleanly, with all tests passing.
