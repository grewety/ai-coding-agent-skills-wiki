---
title: Change Brief — Add opt-in upstream framework recap auto-relay and dynamic Herdr handoff
type: brief
project: ai-coding-agent-skills
slug: upstream-framework-recap-auto-relay
change_id: upstream-framework-recap-auto-relay-01mas0jcf5yn5e5pgqg8q9yvst
github_issue: "1076"
lane: shipped
status: shipped
stage: implementing
priority: 10
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-supervision
worktree_head: eb9045905d2a7e5b9676e667dfd6f44b779e8fd2
next_action: "Codex Driver executing Phase 2 (#1076)"
updated: 2026-12-27
shipped_date: 2026-12-27
shipped_commit: f9bb2a042a88d6bc347bf67b7c7aaac417568f80
review_gates_required: none
receipt_sha256: none
prs: "1078, 1079"
summary: "Add opt-in upstream framework recap auto-relay and dynamic Herdr handoff in release-train-supervisor 1.31.5 (#1076)"
---

# Change Brief: Add opt-in upstream framework recap auto-relay and dynamic Herdr handoff

## Goal

Allow any downstream project Wave-Train (`release-train-supervisor`) to automatically contribute **project-agnostic framework improvements** discovered during `wave-recap` / retrospective as `later` briefs in a configured skills wiki, dynamically notify the live target Supervisor pane in Herdr/Orca to take over triage and execution, and continue its own Wave-Train without pausing for operator intervention.

## Scope

1. **Private opt-in binding in `_meta/local.md` (no tracked machine-local paths):**
   - Document an optional `## Upstream Framework Feedback Binding (Private)` block (`skills_wiki_root`, `skills_project_key`, `skills_herdr_match`, `skills_lane: later`).
   - Require explicit authorization in the Wave-Train grant before writing outside the current vault or notifying another pane.
2. **Closeout classification & deduplication (`references/self-improvement-loop.md`, `references/wave-train.md`):**
   - At wave closeout / `wave-recap`, classify each friction item as:
     - **Project-local:** keep in the current project's `briefs/later/` (or wave recap).
     - **Generic / framework:** mint via `wiki.mjs brief-new --project <skills_project_key> --lane later --root <skills_wiki_root>` (never committing or pushing the external vault, and never writing product code in the external repo).
   - Check existing `briefs/{now,next,later,shipped}/` slugs or normalized friction IDs/hashes before minting so the same finding is not filed repeatedly across waves.
   - Validate the target vault with `node <skills_wiki_root>/scripts/wiki-check.mjs --strict --root <skills_wiki_root>`.
3. **Dynamic live Herdr pane discovery & handoff (`references/herdr.md`):**
   - Resolve the target Supervisor pane dynamically via `hc ls --json` matching `skills_herdr_match` (preferring live `sup-*` Supervisor panes over Drivers, skipping finished panes) — never hardcode ephemeral terminal addresses (since panes rotate).
   - Send one concise `hc send` handoff naming the newly created brief path(s) and `wiki-check --strict` result, then immediately continue the local Wave-Train without waiting for the target session.
   - If no matching live pane exists, record the unnotified brief path in the wave record and continue without halting.

## Hard Invariants

- Preserve strict authority separation: the upstream Supervisor owns review, promotion, and execution of relayed briefs under its own grants.
- Never copy machine-local paths, usernames, or private secrets into tracked vault files or relayed briefs.
- Never fail or block a downstream Wave-Train solely because the optional upstream target pane is offline or rotating.
- Keep `delivery-wiki` / downstream Wave-Train grants explicit and auditable.

## Non-Goals

- Automatically committing, pushing, or executing code inside the external skills repository from a downstream project Supervisor.
- Hardcoding ephemeral terminal addresses or machine-specific paths in skills or runbooks.

## Done Looks Like

- `release-train-supervisor` docs specify the `_meta/local.md` binding schema, local-vs-framework classification, deduplication rule, `wiki-check --strict` gate, and dynamic `hc ls --json` + `hc send` handoff.
- Downstream Wave-Trains can relay generic findings and continue uninterrupted without manual operator steps.
