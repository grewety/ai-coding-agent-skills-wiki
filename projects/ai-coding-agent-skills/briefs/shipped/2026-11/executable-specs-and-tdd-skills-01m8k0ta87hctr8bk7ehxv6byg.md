---
title: Change Brief — Package Opt-In openspec-spec-as-source & test-driven-development Skills
type: brief
project: ai-coding-agent-skills
slug: executable-specs-and-tdd-skills
change_id: executable-specs-and-tdd-skills-01m8k0ta87hctr8bk7ehxv6byg
github_issue: 119
lane: shipped
status: shipped
stage: finishing
scope_paths: skills/software-development/openspec-spec-as-source, skills/software-development/test-driven-development, scripts, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/delivery-operations.md, openspec/specs/executable-specs-and-tdd, tests/executable-specs-and-tdd.test.mjs, tests/skills.test.mjs, tests/native-installation.test.mjs, tests/local-profile-installation.test.mjs, tests/well-known-skills.test.mjs, tests/fixture-durations.json, tests/publishing.test.mjs, tests/documentation.test.mjs, tests/claude-packaging.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md, skills/software-development/AGENTS.md
scope_specs: executable-specs-and-tdd
worktree_head: 0d7d7c9c26f310fa445e0c3bcfea761a7894c300
next_action: "Implementation PR #124 merged onto main; sealing Fixes #119 Archive Closure PR and verifying 9-package Pages parity"
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 27035a688cd92f81a5965ae2c42b9f712f4a5d97
receipt_sha256: 38a169d6b5335ca7acffa778e3e6f96793134fefb9118c70ba4903fc8ba8bf28
prs: "124, 125"
summary: "Packaged opt-in openspec-spec-as-source (JS/Python 1:1 line-fidelity Gherkin extraction & effective-spec composition) and test-driven-development skills in intent-driven-testing 1.0.0 bundle (9 total packages, 154/154 Pages parity, 6.53 USD settled)"
---

# Change Brief: Package Opt-In `openspec-spec-as-source` & `test-driven-development` Skills

## Goal

Salvage, adapt, and publish two opt-in downstream engineering skills under `skills/software-development/`—`openspec-spec-as-source` (executable fenced-Gherkin extraction and delta-aware effective-spec composition across JavaScript `cucumber-js` and Python `behave`, folding in `gherkin-authoring`) and `test-driven-development` (vertical red-green-refactor, anti-self-fulfilling assertions, boundary-only mocking, and model-counterexample replay)—distributed via the static `.well-known/skills/` endpoint and Claude marketplace packages while keeping `grewety/ai-coding-agent-skills`'s own specs and `npm test` suite unchanged. **Fail-closed alternative:** if adding both skills to the existing `openspec-development` Claude marketplace plugin exceeds bundle-size or scope preferences, publish them as a dedicated opt-in marketplace bundle (for example, `intent-driven-testing`) without altering existing bundle selections.

## Origin

Salvaged from `intent-driven-dev/intent-driven-template` (`.agents/skills/{spec-as-source,acceptance-test-authoring,gherkin-authoring,test-driven-development}`, MIT) and counterexample-replay guidance from `pstack/skills/statechart` per [[references/ecosystem-inspiration-analysis]] and operator Decision Card selection (`2`, 2026-11-29). Paired with [[intent-driven-adr-schema-support-01m8k0ta6123fgh24asbwhad3p]].

## Scope

1. **`skills/software-development/openspec-spec-as-source/` (MIT Provenance Preserved):**
   - Consolidate `spec-as-source`, `acceptance-test-authoring`, and `gherkin-authoring` into one cohesive, opt-in skill package with complete MIT license/provenance notices.
   - Preserve the normative `EXTRACTION.md` (1:1 line-fidelity `spec.md` -> `.extracted/.../spec.feature` synthesis so `line N` in `.feature` equals `line N` in `spec.md`) and `COMPOSITION.md` (effective-spec composition masking `MODIFIED`/`REMOVED` source-of-truth rules from active deltas while double-excluding `openspec/changes/archive/`) contracts, `.gherkin-lintrc`, and JavaScript (`cucumber-js`) / Python (`behave`) bindings.
   - **Strip conflicting git-zone rules:** Remove `spec-as-source`'s separate uncommitted "BDD Zone" git-stash/commit rules so it composes cleanly with `openspec-delivery`'s plan-only Freeze boundary and single-writer orchestrator commits.
2. **`skills/software-development/test-driven-development/` (MIT Provenance Preserved):**
   - Package focused vertical red-green-refactor workflow (`SKILL.md`), observable-interface vs. self-fulfilling/implementation-coupled test patterns (`references/best-practices.md`), system-boundary-only collaborator mocking (`references/collaborators.md`), and step-by-step code replay guidance when reproducing formal model counterexamples.
   - Ensure seamless operation inside both Goal-First and Task-Guided `openspec-delivery` implementer sessions.
3. **Distribution, Packaging, & Synchronized Documentation:**
   - Target Test Seams: `scripts/` endpoint/ZIP builder, `.claude-plugin/marketplace.json` inventory assertions, cross-stack JS/Python extractor & effective-spec parity tests on disposable synthetic `openspec/` trees in `tests/`, and `npm run test:security` (`skills-guard-v16`).
   - Update package counts, installation tables, plugin versions, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, and `docs/openspec-workflow.md` in the same change.

## Hard Invariants

- Preserve 1:1 line-number fidelity in `spec.md` -> `.feature` extraction and double `openspec/changes/archive/` exclusion in effective-spec composition.
- Preserve upstream MIT copyright and license notices for adapted `intent-driven-dev` files.
- Every packaged `.cjs`, `.mjs`, and `.py` helper must pass unmodified Hermes `skills-guard-v16` (`npm run test:security`) with zero community-install refusals.
- Installing or publishing these packages never activates `spec-as-source` automatically or modifies `grewety/ai-coding-agent-skills`'s own `openspec/` specs.

## Adaptable Legacy Assumptions

- Hardcoded "seven complete packages" counts and inventory lists across `AGENTS.md`, `README.md`, `docs/`, and `tests/` should update to the new canonical package count (9 packages) and bumped marketplace plugin versions.

## Non-Goals

- Retrofitting `cucumber-js` or `behave` onto `grewety/ai-coding-agent-skills`'s own repository tests.
- Importing `openspec-git-discipline`, `adversarial-authoring`, `glossary`, `grill-me`, or `.agents/agents/*` role shims.

## Done Looks Like

- Planning Acceptance: Frozen plan defines exact package layout, MIT license placement, marketplace bundle assignment, and synchronized doc/count updates across the distribution.
- Execution Acceptance: Cross-stack JS & Python extraction/composition parity tests pass on synthetic `ADDED`/`MODIFIED`/`REMOVED`/`archive/` fixtures in `npm test`; `npm run build` emits complete `.well-known/skills/` and ZIP artifacts; `npm run test:security` passes cleanly on all 9 packages; independent review passes with zero findings.
