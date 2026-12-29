---
title: "Change Brief — Cockpit shell: one flowing Overview, a full-height Delivery view and no empty middle"
type: brief
project: herdr-openspec-delivery-radar
slug: cockpit-shell-and-unified-flow
change_id: cockpit-shell-and-unified-flow-01mb0r4b3ah4ec1e7k2cgj5cya
github_issue: null
scope_paths: mods/delivery-radar/main.js, mods/delivery-radar/cockpit.js, mods/delivery-radar/cockpit-prefs.js, mods/delivery-radar/sidebar.js, mods/delivery-radar/list-view.js, mods/delivery-radar/drag.js, mods/delivery-radar/row-model.js, mods/delivery-radar/delivery-view.js, mods/delivery-radar/delivery-model.js, mods/delivery-radar/delivery-board.js, mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/delivery-settings.js, mods/delivery-radar/delivery-client.js, mods/delivery-radar/icons/settings.svg, mods/delivery-radar/icons/refresh-cw.svg, mods/delivery-radar/check-inbox.cjs, mods/delivery-radar/check-fixture.cjs, mods/delivery-radar/check-cockpit.cjs, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-settings.cjs
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
priority: 10
depends_on: none
prs: "5"
next_action: "Watch Radar PR #5 CI and merge"
worktree_head: 42e1b002dd7490254de041ade55909ce63c42176
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: c71f6ad5f82c7d8f88e03c0bf8ae031de2d5f8c4
review_gates_required: none
receipt_sha256: none
summary: "Unified Operator Cockpit frame, flowing Overview with Trains, full-height Delivery board, and column layout fix (PR #5)"
---

# Change Brief: Cockpit shell: one flowing Overview, a full-height Delivery view and no empty middle

## Goal

Replace the inbox-plus-footer composition with a unified **Operator Cockpit** frame: tools row, view bar (`Overview` / `Delivery`), four-cell status strip, and one scrolling body. Eliminate the empty middle filler between active agents and folded shelves, bring active/blocked delivery trains into the `Overview` flow, give `Delivery` the full sidebar height, and fix `inboxMode` / `agent.next` ordering when `sidebar-lists` is a plain `column` (as in the installed Delivery Radar layout).

*Conceptually designed by Claude Opus 5.6 High from live screenshots and codebase/layout inspection.*

## Scope

- Refactor/split `mods/delivery-radar/` cleanly: replace `delivery-view.js` with `delivery-model.js` (pure helpers) + `delivery-board.js` (`trainsSection` + `deliveryBoard`); add `cockpit.js` + `cockpit-prefs.js`; update `main.js`, `sidebar.js`, `list-view.js`, `drag.js`, `row-model.js`, `delivery-train-view.js`, `delivery-settings.js`, `delivery-client.js`.
- Add `mods/delivery-radar/icons/settings.svg` and `mods/delivery-radar/icons/refresh-cw.svg`.
- Split tests into `check-fixture.cjs`, `check-cockpit.cjs`, `check-delivery.cjs`, `check-settings.cjs`, orchestrated by `check-inbox.cjs` so `node --test mods/delivery-radar/check-inbox.cjs` continues running the full suite.

## Design Specification (Opus 5.6 High)

1. **Module & test architecture split:** Delete `delivery-view.js`. Move pure delivery logic unchanged into `delivery-model.js` (`deliveryReason`, `deliveryIntake`, `deliveryPath`, `deliveryMatch`, `deliveryLinks`, `deliveryPill`, `deliveryFocus`, plus `supervisorTarget` returning `{ action, tip }`). Move drawing to `delivery-board.js` exporting `trainsSection(view, model, t, now)` for Overview and `deliveryBoard(view, model, t, now)` for Delivery. Update `deliveryPill` import in `row-model.js`. Export `missingCli` from `delivery-client.js`. Split `check-inbox.cjs` into `check-fixture.cjs`, `check-cockpit.cjs`, `check-delivery.cjs`, `check-settings.cjs`, required by `check-inbox.cjs`.
2. **Fix `sidebar-lists` column layout bug (`sidebar.js`, `main.js`):** Use helper returning `stack?.active ?? "inbox"` for `inboxMode` and `revealVisible` so a plain `column` `sidebar-lists` without an active child counts as shown (`"lists"` still hidden; `hidden` on node/rail still hidden). Verify with a column fixture that `setAgentOrder`, `delivery-radar.rows`, row reveal, and clearing `Woke` on view all work.
3. **Cockpit Frame (`cockpit.js`):** Below unchanged 32px `inbox-top`:
   - `cockpit-bar`: `h_flex`, `h: 32`, `px: 8`, `gap: 4`. Left: `cockpit-view-overview` and `cockpit-view-delivery` buttons (`h: 24`, `px: 10`, `rounded: 6`, `12px` medium, `role: "tab_list"`/`"tab"` + `aria_selected`, wrapped in `stop()`, avoiding kit `Tab` focus stealing). Right: `cockpit-refresh` (`refresh-cw.svg`) and `cockpit-settings` (`settings.svg`) via `button()` `sm` + `tip(below)` + `stop()`. Refresh triggers `client.refresh` across online configured machines, disabled with `"Checking for wikis…"` while busy or `"Choose folders in Settings first"` when unconfigured.
   - `cockpit-strip`: `h: 40`, `px: 8`, four equal `min_w(0)` cells (`14px` semibold value over `11px` `t.dim` caption): `Needs you` (`t.blocked` > 0), `Working` (`t.working` > 0), `Trains` (running count, `t.working` > 0), `Intake` (exact/`4+`/`—`, `t.accent` > 0). Zero counts stay visible without click actions; with zero configured folders anywhere, `Trains` + `Intake` merge into one `"Set up delivery"` cell opening Settings. Omit strip when measured block height < `240px`.
4. **Unified `Overview` flow (`list-view.js`):** Section order: `Needs You`, `Trains`, `Pinned`, `Done`, `Working`, `Idle`, `Snoozed`, `Settled`. Remove the `active-rest` middle filler between cards and shelves: in `place()`, start shelves directly after cards using shared `SHELF_LEAD = 8px` (matching `inbox-shelf-start`), and move trailing `flex_1` `active-rest` after the last shelf (still aiming at `Settled` during drag). Insert `trainsSection` (`#cockpit-trains`, 24px label-and-rule `"Trains"`, compact 36px rows for running/held/crashed trains or paused budgets) as one direct child of `inbox-list` after `Needs You`, measuring `view.trainsH` (`height / zoom`) for `place()`.
5. **Full-height `Delivery` board & interim settings:** `#delivery-board` (`v_flex`, `flex_1`, `min_h(0)`, `px: 8`, `overflow_y_scroll`, dedicated `ScrollHandle` created in `init` / released in `close`, `8px` bottom spacer) takes full body height—removing `max_h(180)`, the `"Delivery Wikis"` toggle row, and `view.deliveryHidden`. Replace text triangles with `12px` chevron SVGs at the right edge; machine headers read `"This computer"` (with `" · WSL"` in WSL mode) or remote machine name. Until Brief 3 lands, `delivery-settings.js` exports `openSettings(view, host, cx)` rendering the existing settings form across the full body (never clipping).
6. **Search, view switching, drag geometry, in-flow Undo & prefs:**
   - Typing in either view replaces bar, strip, and body with search results and pauses clocks; clearing returns to the same view.
   - Switching to `Delivery` clears hover/details/snooze menu/pending reveal, sets `clockAt = Infinity`, drops `view.motion`, while keeping `compute()` and `publishRows` running; returning to `Overview` reveals the in-view row.
   - Replace floating Undo notice (`top: -24`) with an in-flow `28px` root bottom row in both views (preserving `t3-chrome` footer deferral).
   - Replace constant `TOP = 32` in `drag.js` with `view.listTop` (`32 + 32 + (strip ? 40 : 0)`) and include `listScroll.offset?.().y ?? 0` when converting `view.landed`.
   - Store validated `cockpit.preferences` in `localStorage` (`view`, `trains`, `sort`, `cadence`) and support `overview`/`delivery` commands in `nextCommand`.

## Hard Invariants

- `delivery-radar.settle`, `custom-snooze`, `undo`, and `focus` continue working in both views; `agent.next` walks the exact scoped section order including folded rows.
- Existing terminal labels (`settled`, `snoozed`), `t3.pins`, `delivery-radar.rows`, `t3.agentOrder`, and existing `localStorage` keys keep their names/formats.
- Every agent row and `#cockpit-trains` is a direct child of `#inbox-list`; `reveal` indices count every child; zero `pt`/`pb` on scroll containers.
- `parseFleet`, polling intervals, `fleet-status --json` read-only CLI boundary, host matching, and Supervisor ambiguity rules remain unchanged.
- Never allocate focus handles, `InputState`, or `ScrollHandle` during `render()`. Keep `#inbox-search` first keyboard stop, unique top-level names across the test bundler, theme-only colors, and zero machine-local paths.

## Non-Goals

- Do not implement full wave gauges/budget bars (`delivery-train-cards-and-board-01mb0r4g80j9j3w5h7bvsgxnhb`) or modal settings dialog (`cockpit-settings-dialog-01mb0r4naahasc0tv5r05myhqz`) in this brief.

## Done Looks Like

- With 1 Working and 1 Idle agent, `Working` sits cleanly below the strip/`Trains` with free space only below the last shelf.
- `Delivery` spans the full body height without ever clipping headers.
- Column-based `Delivery Radar` layout publishes `agent.next` order cleanly (verified live).
- Drag, sweep, pin reorder, settle, undo, and reveal pass at zoom `1` and `~1.1` with trains visible and list scrolled.
- `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass cleanly.
