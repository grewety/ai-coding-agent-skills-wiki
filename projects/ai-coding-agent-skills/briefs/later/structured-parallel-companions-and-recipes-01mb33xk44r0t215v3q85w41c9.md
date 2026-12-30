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

Represent parallel companion conflict recipes as structured `{ paths, kind, strategy, verify_argv, note }` entries validated by `wiki-check` (preserving backward-compatible scalar ingestion and rejecting conflicting legacy + structured declarations), emitted on demand by `overlap-check --json` / `wave-plan --json` only for actual colliding paths, and reconciling `companion-preflight.mjs` with `PROJECT.md` (including structured union-merge recipes for high-contention companions such as `wiki-help.mjs` and `scripts/shard-weights.json`).

## Scope

- Update `wiki-overlap.mjs`, `wiki-markdown.mjs`, `wiki-check.mjs`, `wiki-wave.mjs`, `wiki-delivery-sync/SKILL.md`, `companion-preflight.mjs`, `release-train-supervisor/SKILL.md`, `openspec/specs/delivery-wiki-planning/spec.md`, and `tests/delivery-operations-briefs.test.mjs` / `tests/delivery-operations-supervisor-evaluation.test.mjs` (plus pre-approved mechanical companions).

## Hard Invariants

- Preserve exact-path matching (directory prefixes must never silently become mechanical companions), exclusive specification ownership, companion-only rejection, and integrated-parent binding.
- Resolve verification commands strictly by trusted inventory IDs or validated literal argv arrays (never executing arbitrary shell strings from `PROJECT.md`).
- Keep deferred release/version batching outside this contract unless separately authorized via operator governance Decision Card.

## Done Looks Like

- `overlap-check --json` and `wave-plan --json` output exact deterministic merge recipes and verification gates strictly for colliding companion paths, with full tests for deterministic ordering, malformed input, missing recipes, and substantive edits to nominal companion files.
