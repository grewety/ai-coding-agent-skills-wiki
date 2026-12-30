---
title: "Change Brief — Enable rolling slot backfill in Wave-Train runner"
type: brief
project: ai-coding-agent-skills
slug: rolling-slot-backfill-and-companion-batching
change_id: rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-custody.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-derivation.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/release-train-pipeline/spec.md, tests/wave-train-runner-tick.mjs, tests/wave-train-runner-derivation.mjs, tests/delivery-operations-wave-train.mjs
scope_specs: release-train-pipeline
lane: later
status: brief
stage: brief
priority: 18
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
prs: []
next_action: "Re-verify post-PR #1247 spec/line headroom and dual-model review for Wave 59"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Enable rolling slot backfill in Wave-Train runner

> Narrowed per dual-model review: deferred companion/version batching (former Goal 1) moved to `structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9` (which requires explicit governance approval for `PROJECT.md` Rule 5). This brief focuses cleanly on rolling slot backfill inside the Wave-Train runner.

## Goal

Enable rolling slot backfill, two-pool concurrency, smart Refinery merge ordering, and post-ship unblocking notifications in `wave-train-runner.mjs` / `runner-tick.mjs` / `runner-integration.mjs`:

1. **Two-pool capacity (`active_drivers` vs. `in_ci_prs`):** When an authorized wave member's local Driver slot retires into asynchronous hosted PR CI wait, free the local execution slot immediately so the runner can backfill with the next verified disjoint, already-authorized member without stalling the local slot pool on wave-wide CI barriers.
2. **Deterministic Refinery merge ordering:** When multiple independent PRs are `CLEAN` concurrently, order Refinery squash merges deterministically using structured policy hints (CI-accelerating and smallest-rebase-blast-radius PRs first) rather than naive FIFO.
3. **Post-ship unblocking handoff:** Immediately after each member ships and archives, surface newly unblocked `later/` briefs (via `wiki.mjs wave-plan --explain --json`) into the rule-bound grooming/review/promotion pipeline so newly unblocked work is prioritized, deduplicated, overhauled, dual-model reviewed, and promoted to `next/` without waiting for a manual wave reset.

## Scope

- Update `wave-train-runner.mjs`, `runner-tick.mjs`, `runner-integration.mjs`, `runner-custody.mjs`, `runner-derivation.mjs`, `references/wave-train.md`, `release-train-supervisor/SKILL.md`, `openspec/specs/release-train-pipeline/spec.md`, and `tests/wave-train-runner-tick.mjs` / `tests/wave-train-runner-derivation.mjs` / `tests/delivery-operations-wave-train.mjs` (plus pre-approved mechanical companions).
- Track `active_drivers <= max_drivers` separately from `in_ci_prs <= max_open_prs`, counting published PR diffs, active worktrees, claims, and unmerged spec deltas against `overlap-check` even after a local execution slot retires.
- Consume structured `merge_order_hint` and `newly_unblocked` outputs from `delivery-wiki-planning` without duplicating scheduling prose in runner docs.

## Hard Invariants

- Never weaken P3's exact-SHA verification, sequential Refinery squash-merge custody, pause handling, budget/grant expiry accounting, recovery idempotence, or green integrated `main` verification before settlement.
- Never backfill a conflicting brief (must pass strict `overlap-check` against in-flight PR diffs, active worktrees, and unmerged spec deltas), enroll unauthorized members outside the verified grant, or auto-promote an unreviewed/un-groomed brief past `brief_review_gate`.
- Respect `runner-tick.mjs <= 900` lines and `release-train-supervisor <= 50` files (extract/consolidate cleanly without exceeding package file caps).

## Non-Goals

- Changing `PROJECT.md` Rule 5 synchronized companion/version publication rules (owned by `structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9`) or bypassing PR checks / independent reviews.

## Done Looks Like

- Retiring a published Driver slot refills local concurrency immediately among verified disjoint authorized members while preserving exact-SHA Refinery custody, pause/budget bounds, and crash-recovery idempotence across Linux, macOS, and Windows.
