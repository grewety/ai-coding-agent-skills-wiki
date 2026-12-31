---
title: "Change Brief — Enable rolling slot backfill in Wave-Train runner"
type: brief
project: ai-coding-agent-skills
slug: rolling-slot-backfill-and-companion-batching
change_id: rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-custody.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-derivation.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/release-train-pipeline/spec.md, openspec/specs/release-train-supervision/spec.md, tests/wave-train-runner-tick.test.mjs, tests/wave-train-runner-tick-guards.test.mjs, tests/wave-train-runner-tick-settlement.test.mjs, tests/wave-train-runner-tick-custody.test.mjs, tests/wave-train-runner-tick-closeout.test.mjs, tests/wave-train-runner-tick-recovery.test.mjs, tests/wave-train-runner-tick-helpers.mjs, tests/wave-train-runner-derivation.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, docs/delivery-operations.md, .claude-plugin/marketplace.json, README.md, CHANGELOG.md
scope_specs: release-train-pipeline, release-train-supervision
lane: later
status: brief
stage: brief
priority: 18
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f, supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2
prs: []
next_action: "Re-review overhauled brief after #1288 alignment and headroom fixes"
worktree_head: null
updated: 2026-12-31
---

# Change Brief — Enable rolling slot backfill in Wave-Train runner

> Narrowed per dual-model review: deferred companion/version batching (former Goal 1) moved to `structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9` (which requires explicit governance approval for `PROJECT.md` Rule 5). This brief focuses cleanly on rolling slot backfill inside the Wave-Train runner.

## Goal

Enable rolling slot backfill, two-pool concurrency, deterministic Refinery merge ordering, and post-ship unblocking handoff in the Wave-Train runner:

1. **Two-pool capacity (`active_drivers` vs. `in_ci_prs`) over a grant-authorized roster:** Track local execution slots (`active_drivers <= max_drivers`) separately from asynchronous open PR custody (`in_ci_prs <= max_open_prs`, where `max_open_prs >= max_drivers` is a validated positive integer on the grant/run config, defaulting fail-closed to `max_drivers`). Any open PR—including `CLEAN` PRs awaiting Refinery—counts toward `in_ci_prs`, and reaching `in_ci_prs == max_open_prs` still permits authorized integration, archive, and settlement. Only after verified Driver exit and durable exact-PR custody does a local execution slot free so the runner can activate the next standby grant-authorized member that passes full `overlap-check` across active worktrees, claims, live PR diffs, and unmerged spec deltas (holding immediately on missing, stale, or ambiguous evidence). If an `in_ci_prs` PR needs `review-fix`, `update-branch`, or re-gating while local slots are full, its repair turn queues ahead of new standby activations without exceeding `max_drivers`. Per-member `archive` and `brief-ship` may complete once integrated `main` verifies green while wave-level `wave-recap` and `closeWave` remain gated on full roster settlement, with crash recovery replaying each standby activation and settlement transition idempotently without duplicating wave counts.
2. **Deterministic Refinery merge ordering:** When multiple independent PRs are `CLEAN` concurrently, order Refinery squash merges deterministically using optional advisory `merge_order_hint` metadata from `wiki.mjs wave-plan --json` when present, falling back deterministically without it (by smallest touched/declared path-and-spec blast radius, then canonical `change_id`). Always revalidate under the Refinery lock, and never reorder an already-started merge attempt across retries or crash restarts.
3. **Post-ship unblocking handoff:** Immediately after each verified member `archive` + `brief-ship`, surface eligible post-ship candidates via existing `wiki.mjs wave-plan --json` (`concurrent` default per `#1287`, consuming optional `newly_unblocked` only if present) into the rule-bound grooming/review/promotion pipeline without auto-promoting unreviewed briefs or bypassing `brief_review_gate`.

## Scope

- Update `wave-train-runner.mjs`, `runner-integration.mjs`, `runner-custody.mjs`, `runner-derivation.mjs`, `runner-tick.mjs` (keeping extraction/helpers in the smaller sibling modules `runner-integration.mjs`, `runner-custody.mjs`, `runner-derivation.mjs`, `wave-train-runner.mjs` so `runner-tick.mjs` stays below `900` lines and `release-train-supervisor` stays at `<= 50` files without adding net-new files), `references/wave-train.md`, `SKILL.md` (with `PROJECT.md` Rule 5 synchronized version/companion updates across `docs/delivery-operations.md`, `.claude-plugin/marketplace.json`, `README.md`, `CHANGELOG.md`, and packaging/docs tests), and `tests/wave-train-runner-{tick,tick-guards,tick-settlement,tick-custody,tick-closeout,tick-recovery}.test.mjs`, `tests/wave-train-runner-tick-helpers.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/delivery-operations-wave-train.mjs`.
- Update both `openspec/specs/release-train-pipeline/spec.md` and `openspec/specs/release-train-supervision/spec.md` to formalize grant-authorized standby rosters, exact-once recovery replay across standby activation, two-pool PR-repair priority, per-member ship vs. wave-level recap/closeout, and deterministic Refinery ordering—amending/consolidating superseded frozen-membership prose rather than appending unchecked text, remeasuring after `#1288` integrates so projected spec sizes stay strictly `< 45,000 B`.

## Hard Invariants

- Never weaken P3's exact-SHA verification, sequential Refinery squash-merge custody, pause handling, budget/grant expiry accounting, recovery idempotence, or green integrated `main` verification before settlement.
- Never backfill a conflicting brief (must pass full `overlap-check` against in-flight PR diffs, live claims, active worktrees, and unmerged spec deltas), enroll unauthorized members outside the verified grant, or bypass `brief_review_gate`.
- Preserve `runner-tick.mjs <= 900` lines (extracting logic into `runner-integration.mjs` / `runner-custody.mjs` / `runner-derivation.mjs`), `release-train-supervisor <= 50` files, and projected `release-train-pipeline` + `release-train-supervision` specs `< 45,000 B` (remeasured against post-`#1288` `main` before freeze).

## Non-Goals

- Changing `PROJECT.md` Rule 5 synchronized companion/version publication rules (owned by `structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9`), inventing `--explain` planner flags inside runner, or bypassing PR checks / independent reviews.

## Done Looks Like

- Retiring a published Driver slot refills local concurrency from verified disjoint standby grant members up to `max_open_prs` while reserving repair priority on `active_drivers`, allowing settlement even at `in_ci_prs == max_open_prs`, handling pause/expiry/full-pool/conflict/interrupted-transition edge cases idempotently across Linux, macOS, and Windows.
- Concurrent `CLEAN` PRs merge deterministically under Refinery lock (testing advisory `merge_order_hint` use, self-contained fallback tie-breaking, lock revalidation, and restart without reordering an in-progress merge), and verified per-member shipment emits deduplicated post-ship handoff signals gated strictly by dependencies, `PROJECT.md` policy, and current `brief_review_sha256` evidence.
