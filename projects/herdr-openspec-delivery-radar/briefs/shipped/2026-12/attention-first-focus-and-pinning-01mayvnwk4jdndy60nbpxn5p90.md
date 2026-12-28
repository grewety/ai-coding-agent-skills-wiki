---
title: Change Brief — Attention-first operator focus, pinning, and subdued working/idle shelves
type: brief
project: herdr-openspec-delivery-radar
slug: attention-first-focus-and-pinning
change_id: attention-first-focus-and-pinning-01mayvnwk4jdndy60nbpxn5p90
github_issue: null
scope_paths: mods/delivery-radar/
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
priority: 2
depends_on: none
prs: "2"
shipped_commit: e1556cce
review_gates_required: none
receipt_sha256: none
summary: Implemented attention-first sections (Needs You > Pinned > Done > collapsed Working/Idle/Snoozed/Settled), synced t3.pins + hc label herdr.pinned, drag matrix, returned persistence, and resolveAgentContext hook in PR 2
next_action: none
worktree_head: e1556cce1dea2cabca00a901dd68b52d87a5d375
updated: 2026-12-28
---

# Change Brief: Attention-first operator focus, pinning, and subdued working/idle shelves

## Goal

Refine the T3-style agent pane so the operator's visual focus stays strictly on **agents waiting for operator response (`blocked`)** and **explicitly pinned agents**, while **working** and **idle** agents stay subdued and out of the way in collapsed-by-default summary shelves — matching the `pingdotgg/t3code` workflow.

## Problem Context (Sanitized)

- When running 10–30 concurrent agents across projects and worktrees, showing working and idle sessions at the same visual weight as blocked sessions forces constant manual scanning.
- While `herdr-t3-inbox` already separates `Pinned`, active cards, and `Working` / `Snoozed` / `Settled` shelves, operators running delivery trains want:
  1. Unmistakable visual hierarchy separating **Waiting for Operator (`blocked`)** from **Pinned** and **Finished/Unseen (`done`)**.
  2. One-click **Pin / Unpin** directly on any agent card (persisted via `terminal.pin` / `hc` labels so pins survive restarts and stay consistent across Herdr views).
  3. **Working** and **Idle** agents collapsed by default into compact, low-prominence shelves showing count badges (`Working N`, `Idle N`, `Settled N`) rather than competing with blocked cards.
  4. Optional **project / delivery-wiki pill** on agent cards when the terminal's `cwd` or `hc` labels match a registered delivery wiki or project checkout.

## Scope

1. **Strict attention hierarchy (`row-model.js`, `row-view.js`, `list-view.js`):**
   - Order top-level sections deterministically:
     1. **Needs You (`blocked` / terminal `error` / blocked descendant)** — always expanded, highest-contrast accent badge, sorted by wait duration or urgency.
     2. **Pinned** — always expanded directly below Needs You (or pinned-blocked highlighted at the very top without duplicating rows), showing current live state + quick Unpin.
     3. **Done (unseen)** — compact cards with one-click **Settle** (`hc label settled=`) and **Snooze** (`hc label snoozed=`).
     4. **Working**, **Idle**, **Snoozed**, **Settled** — collapsed by default (`localStorage` remembers manual expand state) with compact single-line muted headers displaying counts and minimal visual noise.
2. **Direct Pin/Unpin ergonomics (`pins.js`, `row-view.js`, `actions.js`):**
   - Expose a clean one-click Pin/Unpin control on hover and keyboard mode for every agent row (whether in Needs You, Done, Working, or Idle), synchronized with Herdr's native `terminal.pin` / `herdr.pinned` label so built-in `agents` and this mod never disagree.
3. **Subtle visual differentiation & delivery context hook:**
   - Dim and compress Working/Idle rows when expanded (single compact line, muted text, native `svg().spin(900)` spinner with zero timer redraw cost).
   - Provide a clean extension hook (`resolveAgentContext(terminal, space)`) so the subsequent OpenSpec Delivery registry brief can attach a compact wiki/project badge (`wiki · wave`) without coupling the core agent list renderer to wiki I/O.
4. **Tests:**
   - Extend `check-inbox.cjs` to verify section ordering (`blocked` > `pinned` > `done` > collapsed `working`/`idle`/`snoozed`/`settled`), default-collapsed shelves, no duplicate rows when a pinned agent is blocked, and Pin/Unpin + Undo behavior.

## Hard Invariants

- Never hide or collapse a `blocked` (waiting for operator response) agent — even if previously settled or snoozed, a blocked state must immediately surface in **Needs You**.
- Never use polling timers for spinner animations; use GPUI-kit native `.spin()` / `.frames()` / `.loop()` per `herdr-app` performance rules.
- Preserve `setAgentOrder(...)` synchronization so `agent.next` / `agent.prev` shortcuts walk cards in the exact displayed priority order.

## Non-Goals

- Implementing delivery-wiki registry scanning or Wave-Train budget controls (handled by dedicated follow-up briefs).
- Adding LLM summarization calls per agent turn.

## Done Looks Like

- Opening the sidebar immediately surfaces only agents waiting for operator input and pinned agents, with Working/Idle/Settled tucked into compact count shelves, one-click Pin/Unpin synced with `herdr-core`, and full unit-test coverage.
