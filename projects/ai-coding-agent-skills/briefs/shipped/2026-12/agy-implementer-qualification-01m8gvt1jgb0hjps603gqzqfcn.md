---
title: Change Brief — Qualify AGY (Gemini 4 Neon) Implementer & Parallel Worker Fan-Out
type: brief
project: ai-coding-agent-skills
slug: agy-implementer-qualification
change_id: agy-implementer-qualification-01m8gvt1jgb0hjps603gqzqfcn
github_issue: 158
lane: shipped
status: shipped
stage: pr-checks
prs: "160, 161"
next_action: "Waiting for PR #160 checks (verify + Aikido check code + Aikido Deep Review) to settle"
worktree_head: c6b528cc51650bb36863dea99b56a6fa6d3bcd23
depends_on: autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, docs/configurable-backends.md, docs/worker-runtime.md, openspec/specs/exclusive-worker-runtime, tests/agent-setup.test.mjs, tests/agy-implementer.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: exclusive-worker-runtime
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 60c5f08
receipt_sha256: none
summary: Qualified isolated single-worker AGY implementer route alongside Codex in exclusive-worker-runtime
---

# Change Brief: Qualify AGY (Gemini 4 Neon) Implementer & Parallel Worker Fan-Out

## Goal

Qualify `agy` (Antigravity CLI, e.g. Gemini 4 Neon) as a supported isolated implementer alongside `codex` in `run-implementer.mjs` (`docs/configurable-backends.md`, `docs/worker-runtime.md`), and evaluate bounded parallel fan-out of disjoint allowlisted file groups (e.g. runtime scripts vs. docs vs. tests) so multi-file changes execute faster while preserving exclusive worktree ownership and exact-path allowlists. **Fail-closed alternative:** keep `codex` as the default exclusive implementer and ship `agy` qualification single-worker first if parallel fan-out introduces merge/settlement risk.

## Scope

1. **AGY & Pi Implementer Adapters & Qualification (`run-implementer.mjs`):**
   - Add `agy` (Gemini 4 Neon) and optionally `pi` implementer adapters enforcing exact workspace root, exact-path write allowlist verification, process-tree settlement, and isolated session evidence (matching the `codex` exclusive worker contract).
   - Document `codex` + `agy` + `pi` implementer selection in `docs/configurable-backends.md` and `docs/worker-runtime.md` (keeping `hermes-dev` scoped to Driver/Supervisor).
2. **Bounded Disjoint-File Parallel Fan-Out (Optional / Evaluated):**
   - Allow the Driver to dispatch 2–3 read/edit workers in parallel when their allowlisted file sets are strictly disjoint (e.g. `scripts/`, `docs/`, `tests/`), verifying zero path overlap before launch and settling all workers before staging.
3. **Tests & Synchronized Docs/Version Bumps:**
   - Add fixture tests for `agy` implementer launch, allowlist enforcement, out-of-scope rejection, and process-tree settlement.
   - Update all affected docs and version pins across `tests/` and `docs/`.

## Hard Invariants

- Never allow overlapping file allowlists across concurrent workers.
- Preserve exclusive worktree claims, orchestrator-only Git/task writes, and full process-tree settlement before gate capture or review.
- Synthetic fixtures never claim live host qualification; live `agy` pilot requires its own bounded run.

## Non-Goals

- Replacing `codex` as a qualified implementer (both `codex` and `agy` remain supported).
- Modifying Direct-CLI independent reviewer proof levels (tracked in [[delivery-speed-and-receipt-only-optin-01m8gvt1gk1tz8v96qytqztz0z]]).

## Done Looks Like

- `agy` (with Gemini 4 Neon) is a qualified isolated implementer alongside `codex` in `run-implementer.mjs` and `docs/configurable-backends.md`.
- All 5 gates and independent review pass with zero findings.
