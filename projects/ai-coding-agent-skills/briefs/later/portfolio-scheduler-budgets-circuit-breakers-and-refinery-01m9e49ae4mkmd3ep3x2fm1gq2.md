---
title: Change Brief — Portfolio Scheduler Budgets Circuit Breakers and Refinery
type: brief
project: ai-coding-agent-skills
slug: portfolio-scheduler-budgets-circuit-breakers-and-refinery
change_id: portfolio-scheduler-budgets-circuit-breakers-and-refinery-01m9e49ae4mkmd3ep3x2fm1gq2
github_issue: null
lane: later
status: ready
stage: brief
prs: []
worktree_head: null
next_action: Promote to next after agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp ships (can run in parallel with or after worktree-lifecycle-hooks)
priority: 70
depends_on: agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-portfolio.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, packages/delivery-wiki-cli/bin/delivery-wiki.mjs, packages/delivery-wiki-cli/package.json, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-09
---

# Change Brief: Portfolio Scheduler Budgets Circuit Breakers and Refinery

## Goal

Upgrade the delivery-wiki and `release-train-supervisor` control plane from single-project wave scheduling into a **tool-agnostic, multi-repository portfolio engine** with rolling spend/run budgets, consecutive-failure circuit breakers, and a serialized per-repo integration ("Refinery") gate—so an unattended loop across all repositories managed by an operator-wiki stays safe, fair, and green regardless of whether Orca, Herdr, Hermes, or standalone CLIs execute the work.

1. **Cross-project portfolio scheduler (`wave-plan --all-projects --portfolio`):**
   - Extend `wiki-wave.mjs` (backed by a dedicated `wiki-portfolio.mjs` module) to schedule eligible briefs across **all** projects registered in `hot.md` / `_meta/local.md` in one read-only pass.
   - Apply deterministic cross-project ranking: broken `main` CI / urgent security > explicit priority + `track: loop-improvement` > fair round-robin / staleness anti-starvation across repos, while strictly preserving per-repo `overlap-check` disjointness and a global `--max-drivers` ceiling.

2. **Rolling spend & run budgets (80% alert / 100% auto-pause):**
   - Track rolling daily and weekly spend and run counts per project in private `$RECORDS_ROOT` JSON state (never in tracked Git files).
   - Enforce configurable thresholds (`warn_pct: 80`, `pause_pct: 100`) so `wave-plan --portfolio` emits a budget warning at 80% and cleanly skips/pauses a project at 100% without halting healthy sibling repositories.

3. **Consecutive-failure circuit breaker & per-project quarantine:**
   - Record deterministic wave outcomes per brief and per project in private `$RECORDS_ROOT` state.
   - When a brief or project hits `N` consecutive failed verification/review/CI runs (default `N = 2` per brief, `N = 3` per project), trip a circuit breaker: mark the brief/project quarantined with diagnostic cause, stop automatic retries until operator reset or fresh passing signal, and allow the portfolio scheduler to continue advancing healthy repositories.

4. **Serialized per-repo Integration ("Refinery") gate:**
   - Formalize a dedicated serialized integration step in `release-train-supervisor` (`references/wave-train.md` + `scripts/wave-train.mjs`) per repository: fetch latest `origin/main`, rebase candidate branch cleanly, re-run post-rebase verification gates, and verify post-merge `main` CI green before releasing the next parallel merge on the same repo (preventing race conditions when multiple Drivers finish concurrently).

## Problem Statement

Today `wave-plan` evaluates and dispatches one project at a time, budgets are per-change only (`$30`), repeated failures have no automatic per-project quarantine, and concurrent Drivers finishing against a moving `main` rely on manual rebase sequencing. For a multi-repo operator-wiki running unattended self-improvement loops, one broken repository or runaway retry loop could stall or exhaust quota for every other managed repository.

## Scope

1. **Portfolio scheduling, budgets & circuit-breaker state (`wiki-portfolio.mjs`, `wiki-wave.mjs`, `wiki.mjs`, `wiki-help.mjs`):**
   - Implement `--portfolio` mode on `wave-plan` (read-only) plus explicit private-state ledger inspection/reset commands (`budget-status`, `circuit-reset`) under `$RECORDS_ROOT`.
   - Maintain 100% backward compatibility with single-project `wave-plan --project <name>`.
2. **Serialized Refinery integration contract (`release-train-supervisor`):**
   - Document and codify the per-repo serialized integration lock/checklist in `references/wave-train.md` and `scripts/wave-train.mjs` without coupling to any specific multiplexer or coding agent.
3. **Tests & packaging sync:**
   - Add offline deterministic tests in `tests/delivery-operations.test.mjs` and `tests/delivery-operations-supervisor.test.mjs` covering multi-repo round-robin fairness, 80%/100% rolling budgets, consecutive-failure circuit tripping + reset, and Refinery serialization; synchronize versions and `CHANGELOG.md`.

## Hard Invariants

- **100% tool-agnostic control plane:** Zero dependency on Orca, Herdr, Hermes, or any specific agent CLI; operates purely over Git, wiki briefs, and private `$RECORDS_ROOT` JSON ledgers.
- **Fail-closed safety:** Corrupt/unreadable budget or circuit-breaker state halts automated dispatch for the affected project rather than silently bypassing limits.
- **Private runtime state stays private:** Rolling spend, failure counters, and quarantine ledgers live strictly under `$RECORDS_ROOT` (never committed to tracked wiki files).
- **Backward compatibility & archive discipline:** Existing single-project `wave-plan` JSON/text outputs remain backward-compatible; `openspec/changes/archive/` stays immutable; `check-candidate.mjs` passes with zero headroom alerts.

## Non-Goals

- Implementing external cron/heartbeat daemons or automated backlog signal harvesters (owned by [[zero-token-heartbeat-signal-harvesters-and-roi-ledger-01m9e49cp3pxqh8d0rrcc3mb76]]).
- Implementing push notifications or Hermes Agent orchestration adapters (owned by [[async-decision-gates-and-hermes-orchestrator-adapter-01m9e49f0ya31y5pyx80fctn3t]]).

## Done Looks Like

- `node scripts/wiki.mjs wave-plan --all-projects --portfolio --json` selects fair, overlap-safe work across multiple registered repositories while respecting per-project rolling budgets and circuit-breaker quarantines.
- A broken or over-budget project is cleanly isolated while healthy projects remain dispatchable, and serialized Refinery integration prevents concurrent merge races on `main`.
- All repository, packaging, and candidate checks pass.
