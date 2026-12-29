---
title: "Change Brief — Train cards and Delivery board: waves, time left, budget, lanes and intake at a glance"
type: brief
project: herdr-openspec-delivery-radar
slug: delivery-train-cards-and-board
change_id: delivery-train-cards-and-board-01mb0r4g80j9j3w5h7bvsgxnhb
github_issue: null
scope_paths: mods/delivery-radar/delivery-board.js, mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/delivery-model.js, mods/delivery-radar/icons/triangle-alert.svg, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-cockpit.cjs
scope_specs: none
lane: shipped
status: shipped
stage: merged-archived
priority: 20
depends_on: cockpit-shell-and-unified-flow-01mb0r4b3ah4ec1e7k2cgj5cya
prs: "6"
next_action: "Close out via brief-ship at Wave-52 recap"
worktree_head: 6587dfbd0293adbec4caede433ec8d3df1f2015d
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: c09f1489b5bcc48cfe941ab8b1c582a1007e4700
review_gates_required: none
receipt_sha256: none
summary: "Replaced abbreviated train lines with scannable Trains cards in Overview and multi-metric project cards in Delivery board (PR #6)"
---

# Change Brief: Train cards and Delivery board: waves, time left, budget, lanes and intake at a glance

## Goal

Replace abbreviated lines such as `W3 · 1/10w · 4m05s` with scannable cards designed around `t3-inbox` card ergonomics: compact high-signal `Trains` cards in `Overview` for active/blocked trains, and full multi-metric project cards in `Delivery` showing waves gauge, wall-time countdown, rolling USD/run budget gauges and signals, lane counts, intake, `Focus Supervisor`, and actionable onboarding/error/freshness states.

*Conceptually designed by Claude Opus 5.6 High; runs independently after `cockpit-shell-and-unified-flow-01mb0r4b3ah4ec1e7k2cgj5cya` and shares zero files with `cockpit-settings-dialog-01mb0r4naahasc0tv5r05myhqz`.*

## Scope

- `mods/delivery-radar/delivery-board.js`
- `mods/delivery-radar/delivery-train-view.js`
- `mods/delivery-radar/delivery-model.js`
- `mods/delivery-radar/icons/triangle-alert.svg`
- `mods/delivery-radar/check-delivery.cjs`

## Design Specification (Opus 5.6 High)

1. **Unified attention ranking (`delivery-model.js`):** Shared attention sort across `Overview` and `Delivery`: `crashed` -> `held` -> `budget.paused` or `running+paused` -> `running` (`<20%` waves or budget warning) -> `running` -> `ready` -> `ended` -> `idle` -> `unverified`/null train, ties broken by project name; `name` sort orders purely by project name within each wiki.
2. **Compact `Overview` train cards:** Selection obeys `cockpit.preferences.trains` (`active`: running/held/crashed/budget-paused; `all`: all projects; `off`: section omitted while keeping strip counts), capped at 4 cards + `"Show N more in Delivery"` link. Each card (`v_flex`, `px: 8`, `py: 8`, `gap: 4`, `rounded: 6`, `hover` + `stop()` matching agent cards):
   - Line 1 (`20px`): truncating `14px` medium project name + state (`Running` in `t.working` with `statusMark`, `Held` in `t.blocked`, `Crashed` in `t.ansi1`, `Ready`/`Ended`/`Idle`/`Unverified` in `t.muted`, plus `Paused` badge in `t.blocked` when `train.paused`).
   - Line 2 (`12px`): separate spans `"Wave 3"`, `"1 of 10 left"` (`t.blocked` only when `deliveryWaveWarning`), `"4m05s left"` (omitting unknown facts; `"No wave data"` with tooltip reason if none known).
   - Line 3 (`12px`): highest cap-ratio USD window (e.g. `"Week $8.25 of $10.00"`), or `"Day $0.00 · Week $8.25"` uncapped, or full alert signal text if present.
3. **Full `Delivery` board cards (`delivery-train-view.js` & `delivery-board.js`):**
   - Line 1: same project title + state/paused badge.
   - Wave metrics & gauge: three equal cells (`Wave` -> `3`, `Waves left` -> `1 of 10`, `Time left` -> `4m05s`, `"—"` with tooltip reason when null; Time left tooltip shows ISO deadline or `"The train reported no wall-time limit."`), plus a `4px` rounded track (`t.selected`) filled via percentage width + native transition (`t.working`, or `t.blocked` when warned) clamped `0–100%` (no JS timers for animation).
   - Rolling budget & alert signals: `"Day"` / `"Week"` rows with caption, `4px` cap-usage gauge (`t.working` / `t.blocked` / `t.ansi1`), and `"$8.25 of $10.00"` or `"$0.00 · no cap"` (tooltip clarifying a run cap may still apply), leading with `"Budget paused"` in `t.blocked` when paused and spelling out each signal (`"Weekly spend at 82.5% of cap ($8.25 of $10.00)"`), or `"No budget data"` + reason.
   - Lanes, Intake & action: 4 equal cells (`Now`, `Next`, `Later`, `Parked` with per-lane tooltip reasons), `"Intake 3 · 1 incoming · 2 pending"` summary row, and micro outline `"Focus Supervisor"` button (`supervisorTarget`, keeping disabled reason tooltips and `stop()`).
4. **Machine grouping, relative freshness & onboarding/problem states:**
   - Show machine headers only when `>1` configured machine exists or a machine is offline/failing; `28px` wiki headers with `folder-git-2.svg`, project count, `"Intake N"`, and `triangle-alert.svg` + `"N issues"` in `t.blocked` when diagnostics exist.
   - Freshness: `"Updated just now"` (`<1m`), `"Updated 2m ago"`, `"Stale · updated 4m ago"` in `t.blocked` (`>=3m`) from `received_at_ms`, with host ISO timestamp in tooltip.
   - First-run unconfigured card on This computer: `"Track your delivery trains"` + `"See each project's wave, waves left, time left and budget. Choose the folders that contain your delivery wikis."` + `"Choose folders…"` button (`openSettings`) + environment line (WSL vs native Windows/POSIX). Missing CLI uses exported `missingCli` constant (`"delivery-wiki was not found on This computer"` + `"Open settings"`). Offline/other errors keep last reading visible below. Unmatched search/discovery displays `"No wikis found"` + looked-for summary.
   - Register `{ next, live }` countdown entries only for visibly rendered countdowns (not folded wikis, cards past the Overview cap, or inactive view).

## Hard Invariants

- Null never coerces to zero; `"4+"`, `"—"`, and exact `0` keep exact meanings everywhere including strip.
- `"Wave 3"` and `"1 of 10 left"` stay separate facts (never imply wave 3 out of 10).
- `deliveryCountdown` rounding, `deliveryWaveWarning`, diagnostic precedence, host scoping, Supervisor ambiguity rules, and read-only boundary remain unchanged.
- Color is never the sole indicator (paired with explicit text); all interactive controls use `stop()` and tolerate `>64`-handle focus pool replenishment.

## Non-Goals

- Do not add pause/resume/budget mutation buttons or extra CLI commands beyond `fleet-status --json`.

## Done Looks Like

- At `300px` and zoom `1`, project cards show state, waves, countdown, both budget rows, and lanes without clipping.
- `Crashed`/`Held` trains rank above healthy ones directly under `Needs You` in `Overview`.
- `check-delivery.cjs` covers all 7 states, running+paused, nulls, zeros, capped/uncapped budgets, signal levels, gauge clamping, both sorts, 4-card cap, and all error/setup states.
- `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass cleanly, with live zoom `1` and `~1.1` comparison.
