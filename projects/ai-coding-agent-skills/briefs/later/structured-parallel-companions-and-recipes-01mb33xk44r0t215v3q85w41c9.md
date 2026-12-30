---
title: "Change Brief — P1.8: Structured parallel companions and deterministic conflict recipes"
type: brief
project: ai-coding-agent-skills
slug: structured-parallel-companions-and-recipes
change_id: structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-markdown.mjs, skills/delivery-operations/release-train-supervisor/scripts/companion-preflight.mjs, openspec/specs/delivery-wiki/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 27
depends_on: authoritative-verification-gate-inventory-01mb33xjmte67yrzvtdhdheskx
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Structured Parallel Companions & Conflict Recipes (P1.8)

> Tri-model ROI synthesis: reconciles `AGENTS.md` mechanical-companion markers vs `PROJECT.md` `parallel_companions` and emits conflict recipes only when a collision occurs.

## Goal

Represent parallel companion conflict recipes as structured `{ paths, kind, strategy, verify_argv, note }` entries validated by `wiki-check` and emitted on demand by `overlap-check --json` / `wave-plan --json` only for colliding paths—eliminating unconditional loading of Markdown playbook tables and reconciling `companion-preflight.mjs` with `PROJECT.md`.

## Hard Invariants

- Integrated-parent binding for mechanical companion markers remains intact.
- Exclusive paths and specs still sequence fail-closed.

## Done Looks Like

- `overlap-check --json` outputs exact deterministic merge recipes and verification gates for every colliding companion path.
