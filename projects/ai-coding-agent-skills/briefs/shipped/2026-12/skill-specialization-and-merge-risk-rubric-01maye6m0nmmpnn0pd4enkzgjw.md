---
title: Change Brief — Composable skill specialization contract and weighted merge-risk PR rubric
type: brief
project: ai-coding-agent-skills
slug: skill-specialization-and-merge-risk-rubric
change_id: skill-specialization-and-merge-risk-rubric-01maye6m0nmmpnn0pd4enkzgjw
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1150
scope_paths: skills/software-development/openspec-delivery/, tests/openspec-specialization.mjs, tests/openspec-delivery.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 90
depends_on: none
prs: "1154, 1155"
next_action: none
worktree_head: 3413f10937ef4c6e7be19b23be59c88c0cf556f7
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 0cdf61e113011b468e4b8bd8fdc2853f35dffffa
review_gates_required: none
receipt_sha256: none
summary: Added fail-closed composable specializes frontmatter validation and deterministic 5-dimension weighted merge-risk PR readiness rubric to openspec-delivery 1.31.0 in openspec-development 1.31.0 (PR 1154, 1155)
---

# Change Brief: Composable skill specialization contract and weighted merge-risk PR rubric

## Goal

Extend `openspec-delivery` with two high-value delivery-governance patterns from [[warp-evaluation]]:
1. **Composable skill specialization (`specializes:` + locked base invariants):** Define and validate a portable `specializes:` frontmatter contract so downstream repositories can attach thin `*-local` companion skills (for planning, delivery, or verification conventions) whose overrides are restricted strictly to explicitly declared overridable categories.
2. **Weighted `merge-risk` PR readiness rubric:** Compute an auditable, deterministic `low | medium | high` merge-risk assessment across five weighted dimensions (`Impact 2x`, `Verification 2x`, `Rollback cost / Door 1.5x`, `Error detection 1x`, `Alignment 1x`) during `finish` readiness and PR body generation, aligning with our `Danger: Door / Blast radius` governance model.

## Problem Context (Sanitized)

- Repositories adopting `openspec-delivery` need repo-specific planning and verification guidance without forking upstream skills or risking silent weakening of freeze boundaries, evidence capture, or protected finish gates.
- Current `finish` readiness checks verify gate presence but do not synthesize a structured, repeatable merge-risk rubric (one-way vs. two-way rollback cost, sensitive-area blast radius, missing verification evidence, error-detection gaps) into the PR summary and operator finish card.

## Scope

1. **Composable `specializes:` contract & validator (`skills/software-development/openspec-delivery/scripts/delivery-policy.mjs` & `delivery-preflight.mjs`):**
   - Define the portable frontmatter schema (`specializes: <base-skill>`, optional `specializes_source`, and `overridable_categories` declared on the base skill) and a deterministic validator that checks repo-local companion skills during delivery preflight.
   - Enforce fail-closed invariants: reject unknown/non-overridable category overrides, forbidden mutations of Freeze/digest/authority/safety sections, or path traversal outside the repository checkout.
2. **Weighted `merge-risk` assessment (`skills/software-development/openspec-delivery/scripts/finish-readiness.mjs` & `protected-finish.mjs`):**
   - Implement a deterministic `merge-risk` evaluator scoring five dimensions (`1 = good`, `2 = watch`, `3 = risk`):
     - `Impact` (weight `2.0`, flagging sensitive areas: auth, permissions, secrets, CI, installers, hooks, dependencies),
     - `Verification` (weight `2.0`, checking test/evidence coverage),
     - `Rollback cost` (weight `1.5`, mapping two-way vs. one-way door reversibility),
     - `Error detection` (weight `1.0`),
     - `Alignment` (weight `1.0`, checking spec/goal-contract fidelity).
   - Map the weighted score to `low (< 1.5)`, `medium (1.5 .. < 2.25)`, or `high (>= 2.25)`, emitting clean human-readable risk dimensions + overall tier (without exposing raw internal arithmetic clutter) into `finish` readiness output and PR descriptions.
3. **Documentation, tests, & packaging sync:**
   - Document both contracts concisely in `skills/software-development/openspec-delivery/SKILL.md` / `references/` while staying within headroom limits.
   - Add offline deterministic unit tests in `tests/openspec-specialization.test.mjs` and extend `tests/openspec-delivery.test.mjs`.
   - Synchronize affected skill/bundle versions and release notes.

## Hard Invariants

- Never allow a `specializes:` companion skill to weaken OpenSpec Freeze digests, `tasks.md` single task authority, `change-guard.mjs` boundaries, or protected `finish` gates.
- Keep `merge-risk` computation 100% deterministic, offline, and free of external network calls or third-party dependencies.
- Keep `openspec-delivery` `SKILL.md` and `AGENTS.md` chains within `check-candidate.mjs` limits.

## Non-Goals

- Modifying `autonomous-implementation-review` packet assembly (handled in a parallel disjoint brief).
- Modifying `wiki-delivery-sync` or `release-train-supervisor` scripts.

## Done Looks Like

- `openspec-delivery` validates `specializes:` companion skills fail-closed against declared overridable categories and emits a structured `low | medium | high` `merge-risk` assessment during `finish` readiness.
- All unit, packaging, and `check-candidate.mjs` checks pass cleanly.
