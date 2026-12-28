---
title: Change Brief — Wave-Train wave count, wall-time budget visibility, and operator controls
type: brief
project: herdr-openspec-delivery-radar
slug: wave-train-budget-and-wave-controls
change_id: wave-train-budget-and-wave-controls-01mayvnwk48yncrty4p4700spt
github_issue: null
scope_paths: mods/delivery-radar/, mods/t3-inbox/
scope_specs: none
lane: later
status: brief
stage: brief
priority: 4
depends_on: openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw
prs: []
next_action: Review brief and promote to next/ after delivery wiki registry brief
worktree_head: null
updated: 2026-12-28
---

# Change Brief: Wave-Train wave count, wall-time budget visibility, and operator controls

## Goal

Extend the Delivery Wikis panel in `herdr-openspec-delivery-radar` with live **Wave-Train status, waves remaining, and wall-time / rolling budget management**, giving the operator safe, auditable controls right in the Herdr sidebar to inspect active trains, pause/resume trains, adjust wave and time budgets, and jump straight to the running Supervisor terminal.

## Problem Context (Sanitized)

- Active Wave-Trains run bounded loops (`waves_remaining`, `max_waves`, `max_wall_hours`, `deadline`, and `$RECORDS_ROOT/wave-train.pause`) alongside rolling project budgets (`node scripts/wiki.mjs budget-status --all-projects --json`) and per-wave state under `$RECORDS_ROOT/waves/<wave-id>/handover.md` and `state.json`.
- Today checking how many waves or minutes remain, whether a train is paused, or extending/pausing a train requires opening a shell per wiki and running CLI commands manually.
- Surfacing wave & budget telemetry directly beside the attention-first agent list lets the operator manage multiple autonomous delivery trains from one place without losing governance boundaries.

## Scope

1. **Wave-Train & Budget Telemetry (`delivery-budget.js`):**
   - For each registered wiki/project (using its bound `$RECORDS_ROOT` / machine), read:
     - **Rolling project budget:** `node scripts/wiki.mjs budget-status --all-projects --json` (usage, caps, circuit breaker state).
     - **Active Wave-Train state:** inspect active Supervisor terminal metadata / latest `$RECORDS_ROOT/waves/*/handover.md` or wave-train state JSON for:
       - Running / Paused / Idle status (detecting `$RECORDS_ROOT/wave-train.pause`).
       - Active wave ID, `waves_remaining` / `max_waves`.
       - Wall-time remaining / `deadline` / `max_wall_hours` (rendered as compact countdown e.g. `2w · 1h42m left`, turning warning color when `< 20%` budget remains).
       - Linked live `hc` Supervisor terminal address (matched by `cwd` / `hc` labels / process command).
2. **Safe Operator Controls (`delivery-controls.js`):**
   - **Pause / Resume Wave-Train:** one-click toggle (with undo/toast feedback) that creates or removes the project's `$RECORDS_ROOT/wave-train.pause` kill-switch file through a safe, allowlisted operation (never killing running Driver processes abruptly; obeys the framework's clean halt-before-next-claim contract).
   - **Budget Adjustment Dialog:** compact modal/popover allowing the operator to:
     - View/edit rolling budget limits via `node scripts/wiki.mjs budget-status` CLI (strict argv array, validated finite numeric inputs, fail-closed on CLI error).
     - Record/apply bounded wave/time extension (`+waves`, `+hours`) using the framework's documented budget/grant mechanism (or clearly surfacing when a running Wave-Train requires operator grant re-issue rather than silently editing unsigned state).
   - **Focus Supervisor:** one-click jump (`pane.focus` / `agent.focus`) to the wiki's live Supervisor terminal, or open a new tab in the wiki folder when idle.
3. **Sidebar Visual Integration (`delivery-view.js`):**
   - Display a compact Wave-Train pill on each active wiki/project row: e.g. `▶ W3 · 2/3w · 1h40m` (green/accent), `⏸ Paused` (amber), or `Idle` (dim), plus quick-action hover buttons (`Pause/Resume`, `Budget`, `Focus Supervisor`).
4. **Tests:**
   - Add offline fixture tests covering `budget-status --json` parsing, `wave-train.pause` detection & toggle, countdown formatting & low-budget warning thresholds, invalid input rejection in the budget dialog, and live Supervisor terminal matching.

## Hard Invariants

- **Never bypass OpenSpec/Wave-Train governance:** UI controls must only invoke documented CLI / kill-switch interfaces (`wave-train.pause`, `wiki.mjs budget-status`, `pane.focus`) and must never forge signed grants, skip `charter-v1`/review gates, or silently kill active Drivers.
- **No shell injection:** All CLI calls use explicit argv arrays (`exec("node", ["scripts/wiki.mjs", ...], { cwd, on })`) with strict numeric validation and bounded timeouts.
- **Fail closed & isolated:** Unreachable `$RECORDS_ROOT`, missing `budget-status` data, or cross-OS path mismatches surface a clear inline warning badge on that wiki only without crashing the sidebar.
- Guard all mutations and probes with `checking()` so `herdr-app check` performs zero writes.

## Non-Goals

- Replacing the Supervisor loop or dispatching Drivers directly from the UI mod.
- Auto-approving `finish` publication authority or overriding Decision Cards from the sidebar.

## Done Looks Like

- Every registered delivery wiki displays live Wave-Train status (`running`/`paused`/`idle`), remaining waves, wall-time countdown, and rolling budget usage; operators can safely Pause/Resume, inspect/adjust budgets, and jump to the live Supervisor terminal, with full offline test coverage.
