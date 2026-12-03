---
title: Change Brief — Short-Invocation Wave-Train Skill Entrypoint
type: brief
project: ai-coding-agent-skills
slug: wave-train-skill-entrypoint
change_id: wave-train-skill-entrypoint-01m8trhcvsywfpsx5cv3hbr9x7
github_issue: 174
lane: shipped
status: shipped
stage: pr-checks
prs: "175, 176"
worktree_head: 41c42e1f48b74cd0349b22e705b629307dc0cd11
next_action: "Settle PR #175 checks and reviewThreads, then squash-merge and archive"
track: loop-improvement
priority: 10
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-operations, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-operations
depends_on: none
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: b296de0
receipt_sha256: none
summary: "Added short-invocation wave-train skill entrypoint (/release-train-supervisor wave-train, $release-train-supervisor wave-train, plugin-namespaced form), fail-closed override validation and reciprocal association checks, wave-train.pause support, minimal TRAIN.md starter pointers, and synchronized docs/specs/tests (PRs #175, #176)"
---

# Change Brief: Short-Invocation Wave-Train Skill Entrypoint

## Goal

Replace long, hand-maintained Wave-Train launch prompts with a short, memorable skill invocation in `release-train-supervisor` (for example `/release-train-supervisor wave-train [<project>]` / `$release-train-supervisor wave-train [<project>]`, with optional explicit overrides such as `max-waves=<n>`, `max-wall-hours=<h>`, or `no-auto-promote`) so the skill itself owns the bounded Wave-Train defaults, kill-switch pause-file convention, `wave-plan --emit-handover` startup, operational observation promotion, end-of-wave `wave-recap` Friction Mining, and 0%-context rotation—eliminating prompt drift across user vaults and documentation whenever the Wave-Train workflow evolves. **Fail-closed alternative:** require explicit operator invocation of the `wave-train` subcommand (never auto-enable bounded Wave-Train on plain `/release-train-supervisor` resume) and fail closed to a manual Decision Card if the target project, pause-file root, or vault cannot be resolved unambiguously.

## Scope

1. **Short-Invocation `wave-train` Entrypoint in `release-train-supervisor` (`skills/delivery-operations/release-train-supervisor/SKILL.md`, `references/wave-train.md`):**
   - Define the canonical short-invocation syntax (`/release-train-supervisor wave-train [<project>]` / `$release-train-supervisor wave-train [<project>]`) and optional override tokens (`max-waves=<n>`, `max-wall-hours=<h>`, `auto-promote=true|false`).
   - Specify standing defaults owned by the skill (`max_waves: 3`, `max_wall_hours: 6`, `auto_promote_loop_improvements: true`, pause file `$RECORDS_ROOT/wave-train.pause`) while keeping plain `/release-train-supervisor` strictly manual/single-decision.
   - Clarify project auto-resolution when a vault has a single non-wiki project vs. fail-closed disambiguation when multiple projects exist.
2. **Templates & Wiki Starter Alignment (`skills/delivery-operations/wiki-delivery-sync/templates/release-train.md`, `skills/delivery-operations/release-train-supervisor/templates/`):**
   - Keep `TRAIN.md` static resume guidance minimal by referencing the short skill invocation rather than duplicating multi-sentence Wave-Train rules across every adopter's vault files.
3. **Specs, Docs, Packaging & Tests (`openspec/specs/delivery-operations`, `docs/delivery-operations.md`, `README.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `.claude-plugin/marketplace.json`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, plus version-pin companions `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`):**
   - Document the short-invocation `wave-train` entrypoint and its fail-closed authority boundary.
   - Add focused tests verifying the documented short-invocation contract, standing defaults, fail-closed manual-resume separation, and package version/inventory parity.

## Hard Invariants

- Plain `/release-train-supervisor` (without `wave-train`) MUST never imply a bounded Wave-Train grant.
- Explicit operator invocation of `wave-train` MUST still enforce all bounded stop conditions (pause file, `max_waves`, `max_wall_hours`, goal/scope/invariant drift, CI/security failures, and separate human-required governance observations).
- Keep `openspec/specs/delivery-operations/spec.md <= 45,000` bytes and every skill package `<= 50` files.
- Synchronize all affected documentation, skill versions, and packaging tests in the same change.

## Non-Goals

- Removing explicit long-form parameter overrides for power users or CI/automation harnesses.
- Auto-modifying existing adopter vaults outside explicitly authorized `wiki.mjs` commands.

## Done Looks Like

- A user can start a bounded Zero-Touch Wave-Train from scratch with a single short skill invocation (`/release-train-supervisor wave-train [<project>]` / `$release-train-supervisor wave-train [<project>]`) without remembering or maintaining prompt text in vault docs.
- All specs, docs, skill versions, and packaging/wave-train tests are synchronized and passing (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`).
