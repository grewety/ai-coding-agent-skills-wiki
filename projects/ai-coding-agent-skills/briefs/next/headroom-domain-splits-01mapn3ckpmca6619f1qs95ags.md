---
title: "Change Brief — Headroom Phase 3 — Domain-driven splits and structural quality metrics"
type: brief
project: ai-coding-agent-skills
slug: headroom-domain-splits
change_id: headroom-domain-splits-01mapn3ckpmca6619f1qs95ags
github_issue: null
lane: next
status: ready
stage: brief
prs: []
track: architecture
priority: 80
depends_on: headroom-single-source-limits-01mapn381r3q3khyk8mvn0ct4g
scope_paths: openspec/specs/release-train-supervision/spec.md, openspec/specs/openspec-integration/spec.md, openspec/specs/delivery-wiki/spec.md, skills/delivery-operations/wiki-delivery-sync/scripts/, scripts/check-candidate-contracts.mjs, tests/
scope_specs: release-train-supervision, openspec-integration, delivery-wiki
next_action: "Queued behind Phase 2 (headroom-single-source-limits)"
updated: 2026-12-25
---

# Change Brief: Headroom Phase 3 — Domain-driven splits and structural quality metrics

## Goal

Split overgrown specs and scripts cleanly along cohesive domain boundaries (now unblocked by Phases 1–2) and evaluate/introduce structural code metrics so the framework stops rewarding terse bytes over clear, maintainable design.

## Scope

- Decompose the largest specs only where natural domain boundaries exist (preserving every requirement and scenario verbatim via strict semantic checks):
  - `release-train-supervision` (`34,000` B)
  - `openspec-integration` (`34,495` B)
  - `delivery-wiki` (`35,932` B)
  - (Also check `external-contribution-intake` at `38,045` B.)
- Extract cohesive helper modules from the 3 near-46 KB `wiki-delivery-sync` scripts:
  - `wiki-env-probe.mjs` (`45,871` B)
  - `wiki-check.mjs` (`45,719` B)
  - `wiki-contribution-intake.mjs` (`45,698` B)
- Replace or supplement raw byte warnings on scripts with structural signals (e.g., max function length / nesting / growth-delta alerts) while keeping `check-candidate-sinks.mjs`'s safety cap bounded.

## Hard Invariants

- Behavior-preserving splits: zero dropped normative requirements, scenarios, or regression coverage.
- Zero quality degradation: clear naming, explicit error messages, comments, and clean module boundaries take priority over byte minimization.
- Keep `wiki-delivery-sync` package tests, `npm run build`, `openspec validate --all --strict`, and `npm run check:candidate` green.

## Non-Goals

- Changing CLI surface or breaking existing installed skills/wiki contracts.

## Done Looks Like

- Split specs and scripts sit comfortably within structural cohesion targets with zero lost invariants.
- Script warnings measure real complexity/growth rather than punishing descriptive names or comments.
- All CI suites pass across Linux, macOS, and Windows.
