---
title: Change Brief — Zero-Token Heartbeat Signal Harvesters and ROI Ledger
type: brief
project: ai-coding-agent-skills
slug: zero-token-heartbeat-signal-harvesters-and-roi-ledger
change_id: zero-token-heartbeat-signal-harvesters-and-roi-ledger-01m9e49cp3pxqh8d0rrcc3mb76
github_issue: 478
lane: shipped
status: shipped
stage: pr-open
prs: "479, 480"
worktree_head: bee6e15db881e3262d083c7a159e7f895c3fb0cd
next_action: "Waiting for PR #479 CI and Aikido Security checks to settle"
priority: 65
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/bin/delivery-wiki.mjs, packages/delivery-wiki-cli/package.json, packages/delivery-wiki-cli/README.md, AGENTS.md, README.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-workflow.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 2d6980c2
receipt_sha256: none
summary: "Shipped zero-token deterministic heartbeat pre-check (wiki.mjs heartbeat), 5 read-only signal harvesters with deduplication and <85% headroom ROI scoring, scalar ROI keep-or-revert contract, hygiene-clean portfolio-digest ledger, cross-host trigger wiring docs, and wiki-delivery-sync 1.15.0 / release-train-supervisor 1.13.0 / delivery-operations 1.21.0 (Issue #478, PR #479 at b1d91f8b, Archive PR #480 at 2d6980c2)."
---

# Change Brief: Zero-Token Heartbeat Signal Harvesters and ROI Ledger

## Goal

Turn the bounded Wave-Train into a **zero-token-when-idle, non-stop self-improvement loop** across all projects registered in the operator-wiki—combining Paperclip-style dormant heartbeats, deterministic zero-LLM signal harvesters, Karpathy-style scalar ROI keep-or-revert gates (preventing low-value "paperclipping" churn), and a compact periodic Portfolio Improvement Ledger.

1. **Zero-token deterministic heartbeat pre-check (`wiki.mjs heartbeat`):**
   - Add a fast, offline-first CLI command (`wiki.mjs heartbeat --all-projects [--online] --json`, exposed via `@grewety/delivery-wiki heartbeat`) backed by `wiki-heartbeat.mjs`.
   - Check pause file (`$RECORDS_ROOT/wave-train.pause`), rolling budgets & circuit breakers (from [[portfolio-scheduler-budgets-circuit-breakers-and-refinery-01m9e49ae4mkmd3ep3x2fm1gq2]]), clean primary checkouts, eligible `next/` briefs, and harvester signals in `< 2s` with **0 LLM tokens**.
   - Return a deterministic machine-readable decision (`action: "noop" | "dispatch" | "halt"`, reason, selected project/briefs, or pending governance stop) so **any** external trigger host—Orca `AutomationService`, OS cron / Windows Task Scheduler, Herdr persistent loop, or Hermes cron—wakes a fresh 0%-context LLM Supervisor **only** when genuinely actionable work exists.

2. **Deterministic zero-LLM signal harvesters (across all registered repos):**
   - Implement pluggable, read-only local/online signal harvesters producing structured candidate findings without invoking an LLM:
     - Failed `main` CI workflows (when `--online`).
     - Open security / Dependabot / SAST baseline regressions.
     - CI wall-time regressions and flaky test clusters (from retained CI/recap telemetry).
     - Repository headroom threshold crossings (skill file count, script bytes, spec bytes).
     - Unresolved operational friction from `wave-recap`.
   - Deduplicate against active `now/` / `next/` / `later/` briefs and recently parked/quarantined items so harvesters never flood the backlog with duplicate proposals.

3. **Anti-"Paperclipping" scalar ROI gate & keep-or-revert contract:**
   - Require every auto-harvested self-improvement candidate to carry a structured `roi_metric` (measurable baseline vs. target delta, e.g., failing check count `1 -> 0`, CI peak duration `-15s`, high-severity alert `1 -> 0`, headroom `< 85%`) and a minimum ROI threshold configured per project.
   - Define the keep-or-revert verification rule in `references/self-improvement-loop.md`: if a self-improvement candidate fails to achieve its declared objective metric improvement (or introduces regressions), revert/close it instead of merging low-value churn, and emit `action: "noop"` (`reason: "roi-floor-not-met"`) when no signal clears the threshold.

4. **Periodic Portfolio Improvement Ledger (`wiki.mjs portfolio-digest`):**
   - Extend `wiki-wave-recap.mjs` / `wiki.mjs` with a compact daily/weekly Portfolio Improvement Ledger renderer (`logs/YYYY-MM/YYYY-MM-DD-portfolio-digest.md` when `--write`, or stdout read-only by default) summarizing per managed project: shipped changes, objective metric deltas, spend vs. rolling budget, quarantined/circuit-broken items, and pending Decision Cards.

## Problem Statement

Without a zero-token pre-check and objective signal harvesters, running a "non-stop" self-improvement loop either burns tokens polling empty queues or invites LLMs to invent cosmetic low-value refactors ("paperclipping") once `briefs/next/` empties.

## Scope

1. **Heartbeat CLI, signal harvesters & ROI scoring (`wiki-heartbeat.mjs`, `wiki.mjs`, `wiki-help.mjs`, `packages/delivery-wiki-cli/bin/delivery-wiki.mjs`):**
   - Implement `heartbeat` (read-only by default, optional `--propose-later` to stage capped deduplicated candidates in `later/` only when explicitly authorized) and `portfolio-digest`.
   - Document thin wiring snippets for Orca `AutomationService`, POSIX `cron` / `systemd`, Windows Task Scheduler, and Hermes cron in `docs/delivery-operations.md` and `references/wave-train.md`.
2. **Self-improvement ROI contract (`references/self-improvement-loop.md`):**
   - Formalize the scalar metric + keep-or-revert exit gate and anti-churn stop conditions.
3. **Tests & packaging sync:**
   - Add offline deterministic tests in `tests/delivery-operations.test.mjs` and `tests/delivery-operations-supervisor.test.mjs` proving `noop` on idle/paused/over-budget/below-ROI states, deduplicated signal harvesting, and ledger rendering; synchronize versions and `CHANGELOG.md`.

## Hard Invariants

- **Zero LLM calls inside `heartbeat` & harvesters:** `wiki.mjs heartbeat` MUST remain 100% deterministic Node.js with zero LLM invocations and strictly offline unless `--online` is explicitly passed.
- **Tool-agnostic trigger interface:** `heartbeat --json` outputs a host-neutral contract consumable identically by Orca, Herdr, Hermes, or plain OS cron.
- **No silent auto-dispatch past governance or budgets:** `heartbeat` respects `wave-train.pause`, rolling budgets, circuit breakers, dirty checkouts, and `auto_promote` bounds fail-closed; never auto-promotes unverified prose ideas without an objective metric crossing the ROI floor.
- **Public-repo hygiene & archive discipline:** Ledger outputs under `logs/` contain zero machine-local paths or secrets; `openspec/changes/archive/` stays immutable; `check-candidate.mjs` passes with zero headroom alerts.

## Non-Goals

- Running an always-on database or custom daemon server (delegates scheduling to existing Orca Automations, OS cron, or Hermes cron).
- Implementing push notifications or the Hermes Agent Orchestrator adapter itself (owned by [[async-decision-gates-and-hermes-orchestrator-adapter-01m9e49f0ya31y5pyx80fctn3t]]).

## Done Looks Like

- `wiki.mjs heartbeat --all-projects --json` completes in `< 2s` with 0 LLM tokens, cleanly returning `noop`, `dispatch`, or `halt` based on real queue, budget, circuit-breaker, and ROI-gated harvester state.
- Auto-harvested self-improvement briefs always carry verifiable objective metrics and halt cleanly when no signal clears the ROI threshold.
- `portfolio-digest` renders a concise, hygiene-clean cross-project summary, and all repository, packaging, and candidate checks pass.
