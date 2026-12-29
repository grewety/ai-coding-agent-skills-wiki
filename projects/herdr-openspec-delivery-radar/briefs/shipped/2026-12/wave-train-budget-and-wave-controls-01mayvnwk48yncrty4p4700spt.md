---
title: Change Brief — Wave-Train derived status, countdowns, and governance-safe controls
type: brief
project: herdr-openspec-delivery-radar
slug: wave-train-budget-and-wave-controls
change_id: wave-train-budget-and-wave-controls-01mayvnwk48yncrty4p4700spt
github_issue: null
scope_paths: mods/delivery-radar/
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-29
priority: 4
depends_on: openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw
prs: "4"
shipped_commit: fd39f341
review_gates_required: none
receipt_sha256: none
summary: Implemented Stage 1 read-only derived Wave-Train and rolling budget telemetry, informational local countdowns, and cross-OS Focus Supervisor in PR 4
next_action: none
worktree_head: fd39f3417c571006b977442cf403bf5e66f51367
updated: 2026-12-29
---

# Change Brief: Wave-Train derived status, countdowns, and governance-safe controls

## Goal

Keep Wave-Train visibility **simple, cross-platform, and strictly governance-safe**: render the **derived** Wave-Train status, remaining waves, local deadline countdown, and rolling spend/run budget already returned by `delivery-wiki fleet-status --json`, paired with one-click **Focus Supervisor** via native `herdr` `terminals()`. Defer any UI mutation controls (Stop-now / Drain / budget edits) cleanly to Stage 2 behind explicit framework CLI subcommands so the sidebar never mutates `grant.json` or raw `$RECORDS_ROOT` files.

Companion read-only CLI contract tracked in `delivery-wiki-discovery-and-live-fleet-snapshot-01mayy7zm6s6kc65g63fanfahm`.

## Problem Context (Sanitized)

- `grant.json`, the extension ledger (`wave-train-extensions.mjs`), verified claims, `runner.lock` / `state.json`, `wave-train.pause`, and rolling budget ledgers already hold authoritative state—there is no need for a duplicate bounds file or prose scraping.
- Live Supervisor liveness on Windows, WSL2, and macOS is already observable natively inside `herdr-app` via `terminals()` (without cross-OS PID/heartbeat files).
- Today `wave-train.pause` aborts the active wave immediately (`wave-train-runner.mjs:298`) rather than gracefully draining before the next claim; shipping read-only visibility + Focus Supervisor first gives immediate operator value across Windows/WSL2/macOS with zero governance risk.

## Scope

### Stage 1 — Read-Only Derived Telemetry & Focus Supervisor (v1)

1. **Derived train & budget rendering (`delivery-train-view.js`):**
   - Render per-project `train` and `budget` fields from `delivery-wiki fleet-status --json`:
     - **State badge:** `running`, `held`, `ready`, `crashed`, `ended`, `idle`, or `unverified` (with reason tooltip; `null` renders as unavailable `—`, never `0`).
     - **Separate `paused` boolean badge:** displayed alongside `state` because a train can be simultaneously running and paused.
     - **Waves & wall-time pill:** `W3 · 2/3w · 1h42m`, ticking the countdown locally in JS from `deadline_ms` without extra CLI polls, highlighting warning state below 20% remaining.
     - **Rolling budget summary:** surface `budget.paused` and warning `signals[]` (daily/weekly USD & run caps).
2. **Cross-OS Supervisor terminal matching & focus:**
   - Match each project's live Supervisor terminal natively via `herdr`'s `terminals()` (`cwd` matching the vault path on the same `machine`, preferring `supervisor-*` / `sup-*` names) and provide one-click **Focus Supervisor** (`pane.focus` / `agent.focus`), or open a tab in the vault folder when idle.

### Stage 2 — Governance-Safe Operator Actions (Follow-Up, CLI-Backed)

3. **Unambiguous Stop-Now / Drain & Extension handoff (`delivery-controls.js`):**
   - Once the framework CLI exposes explicit, grant-bound mutation commands (clearly separating immediate `wave-train.pause` **"Stop now"** from any future graceful **Drain** marker), wire hover actions that invoke the trusted CLI bound to `(project, grant_sha256)` with confirmation.
   - For wave/time extensions: never edit `grant.json`; focus the Supervisor terminal with a prefilled operator extension request (or call the framework's authorized extension CLI).
4. **Tests:**
   - Offline fixture tests covering all train states + separate `paused` flag, local `deadline_ms` countdown ticking, `null`-safe rendering, cross-OS `terminals()` Supervisor matching, and `checking()` guards.

## Hard Invariants

- **Never write to `grant.json`, claims, or `$RECORDS_ROOT` directly from QuickJS.** All reads and future mutations go exclusively through the trusted CLI with argv arrays.
- **Never conflate `paused` with `state`, and never mislabel immediate abort (`wave-train.pause`) as a graceful drain.**
- **Zero OS-specific shell commands or PID probing** inside the Herdr mod.
- **Guard all background work with `checking()`** and pause timers when `window()?.visible === false`.

## Non-Goals

- Implementing `delivery-wiki fleet-status` or new framework pause/drain commands (tracked in `ai-coding-agent-skills`).
- Auto-approving `finish` publication authority or overriding Decision Cards from the sidebar.

## Done Looks Like

- Stage 1 displays accurate derived Wave-Train state, `paused` flag, remaining waves, local deadline countdown, rolling budget alerts, and one-click Focus Supervisor across Windows, WSL2, and macOS with zero disk cache and full offline unit tests.
