---
title: "Change Brief — Decouple feature PRs from parallel_companions churn and enable rolling slot backfill"
type: brief
project: ai-coding-agent-skills
slug: rolling-slot-backfill-and-companion-batching
change_id: rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/release-train-pipeline/spec.md, tests/wave-train-runner-tick.mjs, tests/delivery-operations-wave-train.mjs
scope_specs: release-train-pipeline
lane: later
status: brief
stage: brief
priority: 12
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
prs: []
next_action: Groom and promote for Wave 58/59 speedup
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Decouple feature PRs from parallel_companions churn and enable rolling slot backfill

> Eliminates sequential Refinery rebase + 15–20 min Windows CI serialization across parallel PRs (`>= 6` slots).

## Goal

1. Allow parallel feature PRs to modify only their exclusive implementation, unit tests, and delta specs without bumping shared release companions (`.claude-plugin/marketplace.json`, `CHANGELOG.md`, root `README.md`, package version headers) on every single PR—deferring shared companion/version bumps to one batched wave-closeout release step (or merge-train commit) under explicit release validation.
2. Enable rolling slot backfill in `wave-train-runner.mjs` / `runner-tick.mjs` so retired Driver execution slots backfill immediately with the next verified disjoint, dependency-ready brief while opened PRs wait asynchronously in hosted CI rather than stalling the entire local slot pool on wave-wide CI barriers.

## Scope

- Update `companion-preflight`, `check:candidate`, `wave-train-runner.mjs`, `runner-tick.mjs`, `runner-integration.mjs`, `wave-train.md`, `SKILL.md`, and `openspec/specs/release-train-pipeline/spec.md` + `tests/wave-train-runner-tick.mjs` / `tests/delivery-operations-wave-train.mjs`.

## Hard Invariants

- Never weaken Refinery sequential squash-merge custody, exact `HEAD` matching, green integrated `main` CI checks before shipment/archive, or version/packaging consistency before release publication.
- Never backfill a conflicting brief (must pass strict `overlap-check` against both in-flight PRs and active worktrees).

## Non-Goals

- Bypassing PR checks, SAST scans, or independent Stage 2 / second-opinion reviews.

## Done Looks Like

- Parallel feature PRs merge sequentially without colliding on shared release/version metadata or repeating full Windows CI rebases for every slot, and retiring a published Driver slot refills local concurrency immediately when disjoint work is ready.
