---
title: "Change Brief — Headroom Phase 2 — Single source of truth for caps and AGENTS.md context relief"
type: brief
project: ai-coding-agent-skills
slug: headroom-single-source-limits
change_id: headroom-single-source-limits-01mapn381r3q3khyk8mvn0ct4g
github_issue: null
lane: next
status: ready
stage: brief
prs: []
track: architecture
priority: 90
depends_on: headroom-policy-unify-caps-01mapn33g03nydp5whtp0tf388
scope_paths: AGENTS.md, scripts/check-candidate-contracts.mjs, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, skills/delivery-operations/AGENTS.md, docs/, tests/check-candidate.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-integration
next_action: "Queued behind Phase 1 (headroom-policy-unify-caps)"
updated: 2026-12-25
---

# Change Brief: Headroom Phase 2 — Single source of truth for caps and `AGENTS.md` context relief

## Goal

Reclaim permanent context-window headroom in root `AGENTS.md` (currently `30,709 / 30,720` B warn — 11 B margin) and eliminate brittle cross-file regex syncing of mutable version numbers, package file counts, and byte caps.

## Scope

- Introduce one machine-readable policy source (e.g., `scripts/limits.json` or a dedicated module imported by `check-candidate-contracts.mjs`, `archive-change.mjs`, and tests) holding script, spec, `SKILL.md`, `AGENTS.md`, and package budgets.
- Remove duplicated exact skill/bundle version numbers and cap recitals from root `AGENTS.md` and `skills/*/AGENTS.md`, replacing them with concise invariant rules and links to the canonical source (`.claude-plugin/marketplace.json` for versions, `limits.json` for caps).
- Simplify `checkAgentLimits()` in `scripts/check-candidate-contracts.mjs` so it validates directly against the canonical config instead of ~100 lines of prose regex matching.
- Update `tests/check-candidate.test.mjs` and `tests/documentation.test.mjs` accordingly.

## Hard Invariants

- Root `AGENTS.md` keeps every real behavioral and governance invariant (do not drop safety rules just to shrink bytes) while dropping redundant metadata tables and version pins that already live in `.claude-plugin/marketplace.json`.
- Target meaningful context relief (e.g., `AGENTS.md` comfortably below `24,000`–`26,000` B without sacrificing clarity).
- No quality degradation: every moved fact remains authoritative and automatically checked in its single source of truth.

## Non-Goals

- Changing runtime behavior of skill scripts or splitting specs/scripts (Phase 3: `headroom-domain-splits-01mapn3ckpmca6619f1qs95ags`).

## Done Looks Like

- One canonical machine-readable limits config drives `check-candidate-contracts.mjs`, `archive-change.mjs`, and tests.
- Patch version bumps no longer require digit-only churn inside `AGENTS.md`.
- `AGENTS.md` drops well below the `30,720` B warning line while preserving all operating invariants.
- `npm test`, `npm run build`, `openspec validate --all --strict`, and `npm run check:candidate` pass.
