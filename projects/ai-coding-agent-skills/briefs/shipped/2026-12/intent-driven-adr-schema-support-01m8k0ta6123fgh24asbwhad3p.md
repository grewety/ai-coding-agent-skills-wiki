---
title: Change Brief — Downstream intent-driven ADR Schema & Design References in openspec-delivery
type: brief
project: ai-coding-agent-skills
slug: intent-driven-adr-schema-support
change_id: intent-driven-adr-schema-support-01m8k0ta6123fgh24asbwhad3p
github_issue: 159
lane: shipped
status: shipped
stage: pr-checks
prs: "162, 163"
next_action: "Waiting for PR #162 checks (verify + Aikido check code + Aikido Deep Review) to settle"
worktree_head: eb8053583aaf1595d213ee026931d86944344084
depends_on: direct-driver-autopilot-zero-cost-closure-and-headroom-01m8pnzyp4eag523gd89mnyt4n
scope_paths: skills/software-development/openspec-delivery/scripts/change-guard.mjs, skills/software-development/openspec-delivery/scripts/adr-guard.mjs, skills/software-development/openspec-delivery/scripts/planning-inventory.mjs, skills/software-development/openspec-delivery/references, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, docs/openspec-workflow.md, docs/openspec-metadata.md, docs/openspec-installation.md, docs/claude-installation.md, docs/delivery-operations.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/openspec-integration, openspec/specs/intent-driven-adr, tests/openspec-metadata.test.mjs, tests/intent-driven-adr.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: openspec-integration, intent-driven-adr
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: a958381
receipt_sha256: none
summary: "Added downstream intent-driven ADR schema custody (adr-guard.mjs, planning-inventory.mjs) and folded portable ADR/C4/state-projection references in openspec-delivery"
---

# Change Brief: Downstream `intent-driven` ADR Schema & Design References in `openspec-delivery`

## Goal

Extend `openspec-delivery` (and `docs/openspec-workflow.md`) so downstream OpenSpec repositories adopting `schema: intent-driven` (`proposal -> specs + design -> adr -> tasks`) work cleanly through `propose-to-freeze`, plan-digest verification, approach review, execution, and `finish`—while folding portable MADR-minimal/`Supersedes:`, plain-Mermaid C4, and reader-centered `statechart` projection/counterexample-replay guidance into `openspec-delivery/references/` and keeping `grewety/ai-coding-agent-skills` itself on `schema: spec-driven`. **Fail-closed alternative:** keep pre-Freeze writes strictly confined to `openspec/changes/<change_id>/` (staging any proposed ADR content inside `openspec/changes/<change_id>/adr.md` and materializing accepted `<repo>/adr/NNNN-<slug>.md` files only after Freeze/approval) if admitting pre-Freeze `<repo>/adr/` files weakens plan-only containment.

## Origin

Salvaged from `intent-driven-dev/intent-driven-template` (v2.0, MIT), `intent-driven-dev/openspec-schemas`, and `cursor-plugins` (`pstack/skills/statechart`) per [[references/ecosystem-inspiration-analysis]] and operator Decision Card selection (`2`, 2026-11-29). Paired with [[executable-specs-and-tdd-skills-01m8k0ta87hctr8bk7ehxv6byg]].

## Scope

1. **`schema: intent-driven` Lifecycle & Freeze Support in `openspec-delivery`:**
   - Teach `openspec-delivery` planning, `change-guard.mjs`, plan-digest hashing, and approach-review packet builders to recognize `openspec/changes/<change_id>/adr.md` when a target repository configures `schema: intent-driven`.
   - Enforce `<repo>/adr/` `Supersedes:` graph walking during `design` so superseded ADRs are historical context only and accepted `<repo>/adr/NNNN-<slug>.md` files are immutable once accepted.
   - Reconcile Freeze boundaries cleanly so planning never mutates code-zone files outside the explicit plan-digest contract, and warn/reject interactive-only rules (such as `Must use grill-me skill` inside `openspec/config.yaml` `rules.proposal`) when `propose-to-freeze` unattended execution is active.
2. **Folded Design & Verification References (`openspec-delivery/references/`):**
   - **ADR authoring reference (MIT-attributed from `intent-driven-dev`):** MADR-minimal / Nygard / Y-statement templates, immutable `Supersedes:` discipline, and the 3-part ADR gate—explicitly omitting self-mutating `preferences.md` inside skill directories.
   - **C4 diagramming reference (MIT-attributed from `intent-driven-dev`):** Non-blocking plain-Mermaid (`flowchart` / `sequenceDiagram` over `C4Context`) and ASCII boundary rules for `design.md` without interactive prompts that stall Drivers.
   - **State-projection & counterexample-replay guidance (method distilled from `pstack/skills/statechart`):** Reader-vocabulary state/transition projections (`breaks` vs. `mayBreak` no-merge rule), explicit `"Rules not checked"` reporting on bounded runs, and mandatory step-by-step code replay of model counterexamples—with zero Java/TLC/`mise` runtime dependencies.
3. **Tests & Synchronized Documentation:**
   - Target Test Seams: `skills/software-development/openspec-delivery/scripts/change-guard.mjs`, plan-digest/metadata validators, and synthetic `schema: intent-driven` repository fixtures in `tests/` (leaving `grewety/ai-coding-agent-skills`'s own `openspec/config.yaml` on `schema: spec-driven`).
   - Update `docs/openspec-workflow.md`, `docs/openspec-metadata.md`, and `README.md` in the same change.

## Hard Invariants

- Keep `grewety/ai-coding-agent-skills` itself on `schema: spec-driven`; downstream `schema: intent-driven` support is strictly opt-in for adopting repositories.
- Installed skills are read-only at runtime: never write `preferences.md` or user state inside a skill package directory.
- Reject `openspec-git-discipline` (never require merging unimplemented proposals to `main` before `apply`) and never bundle network-downloading `mise`/Java/TLC binaries.
- Accepted `<repo>/adr/NNNN-<slug>.md` files in downstream repositories are never edited in place; changes use a new superseding ADR.

## Adaptable Legacy Assumptions

- Existing `change-guard.mjs` artifact lists assuming only `{proposal.md, design.md, tasks.md, specs/**}` under `openspec/changes/<id>/` should expand cleanly to include `adr.md` when present.

## Non-Goals

- Migrating `grewety/ai-coding-agent-skills`'s own `openspec/config.yaml` away from `spec-driven`.
- Packaging executable Gherkin extractors or TDD skills (covered separately in [[executable-specs-and-tdd-skills-01m8k0ta87hctr8bk7ehxv6byg]]).
- Adopting `adversarial-authoring` (`*.council.md` sidecars) or `glossary` (`*-glossary-reference.md` sidecars).

## Done Looks Like

- Planning Acceptance: Frozen OpenSpec plan specifies exact `adr.md` digest/guard semantics, MIT attribution boundaries, and synthetic fixture coverage while preserving `schema: spec-driven` in `ai-coding-agent-skills`.
- Execution Acceptance: Synthetic `schema: intent-driven` fixture repositories pass `propose-to-freeze`, `change-guard.mjs`, approach-review packet generation, and post-Freeze `<repo>/adr/` supersession checks in `npm test`; `npm run build`, `npm run test:security` (`skills-guard-v16`), and independent review pass with zero findings.
