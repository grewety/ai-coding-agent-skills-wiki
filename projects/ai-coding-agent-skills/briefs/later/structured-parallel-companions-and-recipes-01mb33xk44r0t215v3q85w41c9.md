---
title: "Change Brief — P1.8: Structured parallel companions and deterministic conflict recipes"
type: brief
project: ai-coding-agent-skills
slug: structured-parallel-companions-and-recipes
change_id: structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-markdown.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/companion-preflight.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/delivery-wiki-planning/spec.md, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs
scope_specs: delivery-wiki-planning
lane: later
status: brief
stage: brief
priority: 22
depends_on: domain-split-delivery-wiki-spec-01mb3qj84depzzksmm0jyh9r0c, authoritative-verification-gate-inventory-01mb33xjmte67yrzvtdhdheskx
prs: []
next_action: "Promote after delivery-wiki spec split and verification-gate inventory ship"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Structured Parallel Companions & Conflict Recipes (P1.8)

> Canonical owner of parallel companion policy and conflict recipes (reconciling `AGENTS.md` mechanical-companion markers vs `PROJECT.md` `parallel_companions`). Deferred companion/version-bump release batching (former Goal 1 of `rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md`) requires a separate operator governance Decision Card on `PROJECT.md` Rule 5 before any release-policy relaxation is added.

## Goal

Replace prose-driven parallel wave scheduling and companion-conflict guidance with one validated, self-explaining code/JSON planning contract under `delivery-wiki-planning`:

1. **Structured companion conflict recipes:** Represent parallel companion conflict recipes as validated `{ paths, kind, strategy, verify_argv, note }` entries checked by `wiki-check` (preserving backward-compatible scalar ingestion and rejecting conflicting legacy + structured declarations), emitted on demand by `overlap-check --json` / `wave-plan --json` only for actual colliding paths, and reconciling `companion-preflight.mjs` with `PROJECT.md` (including structured union-merge recipes for high-contention companions such as `wiki-help.mjs` and `scripts/shard-weights.json`).
2. **Executable parallel wave scheduling (`wave-plan --explain --json`):** Encode scheduling and packing rules once in `wiki-wave.mjs` (not Markdown runbooks) so `wave-plan --explain --json` emits a deterministic decision table covering:
   - **Unblocking-fanout & speed-first scoring:** rank ready briefs using explicit priority, **downstream `unblock_fanout`** (how many waiting briefs depend on it), CI-accelerator priority, and orthogonal track packing so feature/maintenance briefs run alongside CI-speed work instead of leaving parallel slots idle.
   - **Automatic post-ship unblocking & rule-bound promotion readiness:** detect every `later/` brief whose `depends_on` became satisfied after shipped briefs (`newly_unblocked`), classify each as `promotion_ready` vs. `needs_grooming` (missing dual-model review, stale `brief_review_sha256`, dedupe/overhaul needed, or headroom warning), and emit concrete promotion-gate prerequisites so newly unblocked briefs are promoted to `next/` strictly according to all prioritization, overhaul, dedupe, and review rules.
   - **Idle-CI grooming & backfill hints:** emit `backfill_queue` (next disjoint authorized candidates), `merge_order_hint` (CI-accelerator / smallest-retest first), `idle_ci_actions` (conflict-free read-only brief reviews/audits to run during long CI waits), and machine `blocked_reasons` (`unmet_dep`, `spec_overlap`, `skill_overlap`, `needs_brief_review`, `stale_brief_review`, `headroom_cap`).

## Scope

- Update `wiki-overlap.mjs`, `wiki-markdown.mjs`, `wiki-check.mjs`, `wiki-wave.mjs`, `wiki-delivery-sync/SKILL.md`, `companion-preflight.mjs`, `release-train-supervisor/SKILL.md`, `openspec/specs/delivery-wiki-planning/spec.md`, and `tests/delivery-operations-briefs.test.mjs` / `tests/delivery-operations-supervisor-evaluation.test.mjs` (plus pre-approved mechanical companions).

## Hard Invariants

- Preserve exact-path matching (directory prefixes must never silently become mechanical companions), exclusive specification ownership, companion-only rejection, and integrated-parent binding.
- Resolve verification commands strictly by trusted inventory IDs or validated literal argv arrays (never executing arbitrary shell strings from `PROJECT.md`).
- **Rule-bound promotion only:** `newly_unblocked` briefs in `later/` are surfaced for grooming/review and MUST NEVER bypass prioritization, overhaul, deduplication, or `brief_review_gate` (`brief_review_sha256` freshness) when promoted to `next/`.
- Keep deferred release/version batching outside this contract unless separately authorized via operator governance Decision Card.

## Done Looks Like

- `overlap-check --json` and `wave-plan --explain --json` output deterministic companion merge recipes, verification gates, fanout-weighted slot selection, `newly_unblocked` promotion-readiness status, `backfill_queue`, `merge_order_hint`, `idle_ci_actions`, and machine `blocked_reasons` from code/JSON without relying on runbook prose, with full unit tests for deterministic ordering, malformed input, missing recipes, unblocking promotion gates, and substantive edits to nominal companion files.
