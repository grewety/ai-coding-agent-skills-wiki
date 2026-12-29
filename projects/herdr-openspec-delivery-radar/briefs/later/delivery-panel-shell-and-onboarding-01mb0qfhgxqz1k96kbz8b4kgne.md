---
title: "Change Brief — Delivery Wikis panel: pinned header, Inbox alignment and a real empty state"
type: brief
project: herdr-openspec-delivery-radar
slug: delivery-panel-shell-and-onboarding
change_id: delivery-panel-shell-and-onboarding-01mb0qfhgxqz1k96kbz8b4kgne
github_issue: null
scope_paths: mods/delivery-radar/delivery-view.js, mods/delivery-radar/delivery-client.js, mods/delivery-radar/icons/settings.svg, mods/delivery-radar/icons/refresh-cw.svg, mods/delivery-radar/check-inbox.cjs, RECIPE.md, RECIPE.zh-CN.md
scope_specs: none
lane: later
status: brief
stage: brief
priority: 10
depends_on: none
prs: none
next_action: Confirm planning authority
worktree_head: null
updated: 2026-12-29
---

# Change Brief: Delivery Wikis panel: pinned header, Inbox alignment and a real empty state

## Goal

Make the **Delivery Wikis** block read as another `t3-inbox` shelf (matching the design language of `mods/delivery-radar/list-view.js`). Its header never scrolls or clips, its left/right edges align cleanly with `Working` and `Idle`, and an unconfigured host clearly states what is missing and offers a single setup action.

*Designed by Claude Opus 5.6 High from Windows `herdr-app` screenshots and repository inspection.*

## Scope

- `mods/delivery-radar/delivery-view.js` (`deliveryPanel` plus new panel helpers only; leave `drawWiki` and `supervisorButton` for the telemetry brief)
- `mods/delivery-radar/delivery-client.js` (export `missingCli` only; no behavior change)
- `mods/delivery-radar/icons/settings.svg` (new SVG icon in style of existing `icons/`)
- `mods/delivery-radar/icons/refresh-cw.svg` (new SVG icon in style of existing `icons/`)
- `mods/delivery-radar/check-inbox.cjs` (panel, scroll/clipping, empty state, error, and no-results tests)
- `RECIPE.md` and `RECIPE.zh-CN.md` (first Delivery Wikis paragraph and Refresh paragraph)

## Design Specification (Opus 5.6 High)

1. **Fix vertical header clipping:** Currently `#delivery-wikis` is both the panel and the scroll container (`max_h(180).overflow_y_scroll()`), so opening Settings (188px) scrolls `#delivery-wikis` by 8px and clips the `Delivery Wikis` title. Restructure `#delivery-wikis` as `v_flex().id("delivery-wikis").flex_none().border_t_1().border_color(t.border).text_size(12)` with two children: a fixed header (`id: "delivery-toggle"`) and, when expanded, a dedicated scroll body `v_flex().id("delivery-body").min_h(0).max_h(cap).px(8).overflow_y_scroll()` where `cap = Math.max(180, Math.floor((view.height ?? 0) * 0.4))`. End `#delivery-body` with a `div().flex_none().h(8)` bottom spacer rather than `pt`/`pb` on the scroll container.
2. **Align left/right edges with `t3-inbox` shelves:** Copy `shelf()` in `list-view.js`: `h_flex().h(SHELF).mx(10).px(8).gap(8).flex_none().items_center().text_size(12).font_medium().text_color(t.dim)` (`mx(10)` equals `px(8)` + `mx(2)`, aligning the text edge at `x=18` with `Working` and `Idle`). Header layout: `"Delivery Wikis"` (`flex_1`), trailing count in `font_normal` when known, and `12px` `chevron-down.svg` / `chevron-right.svg` (`mr(-2)`) brightened via `view.hot` + `glow()`. Remove `▾` and `▸` text prefixes.
3. **Host row hierarchy & icon actions:** Render host row as `h_flex().id("delivery-local" | "delivery-remote-<name>").h(28).mx(2).px(8).gap(6).items_center()` inside `#delivery-body` (`x=18` alignment). Include `server.svg` (`14px`, `t.dim`), host label (`"This computer"` for native local host, `"This computer · WSL: <distro>"` or `"This computer · WSL"` when Windows+WSL mode is active, or remote host name) in `t.muted` `flex_1().min_w(0).truncate()`, `button(t, id, { size: "xs", icon, label, hot, disabled })` wrapped in `stop()` + `tip()` for `"Refresh wikis"` (`<host>-refresh`) and `"Delivery Wikis settings"` (`<host>-settings`), plus the `12px` chevron (`mr(-2)`). Disable Refresh when no roots are saved, host is offline, or `state.busy` is active (tooltip `"Checking for wikis…"` while busy).
4. **Actionable empty, missing-CLI, error, no-results & freshness states:**
   - **No saved roots (this computer):** Card `v_flex().mx(2).mb(8).p(12).gap(6).rounded(8).border_1().border_color(t.border)` with title `"Track your delivery trains"` (`t.foreground`, `font_medium`), body `"See each project's current wave, waves left, time left and budget. First choose the folders that contain your delivery wikis."` (`t.muted`, `line_height("16px")`, `whitespace_normal()`), environment-specific requirement line in `t.dim` (WSL: `"Needs the delivery-wiki command installed inside WSL (<distro>), not in Windows."`, native Windows: `"Needs the delivery-wiki command installed in Windows."`, Linux/macOS: `"Needs the delivery-wiki command installed on this computer."`), and `button(t, "<host>-setup", { text: "Choose folders…", variant: "outline", size: "xs" })` invoking `openDeliverySettings(view, state, cx)`.
   - **No saved roots (remote hosts):** Single compact line `"Not set up"` with micro `"Set up"` button.
   - **Missing CLI (`state.error === missingCli`):** `"delivery-wiki was not found"` in `t.blocked`, `"Open settings"` button, and host-specific guidance line (WSL vs Windows npm `.cmd` vs Linux/macOS/remote).
   - **Other errors / No results / Freshness:** Truncate non-missing errors to first line with full text in tooltip + `"Open settings"` button (keeping any prior snapshot visible below); on empty results, show `"No wikis found"` + `"Looked for folders named <filter>, up to <maxDepth> levels below <n> folder(s)."` + `"Open settings"` button; replace raw ISO timestamp with `"Updated <ago>"` (using `ago()` from `row-model.js`, or `"Stale · updated <ago>"` in `t.blocked`) with the ISO timestamp in tooltip.

## Hard Invariants

- Inbox sections, drag geometry, reveal indices, and search behavior remain unchanged; Delivery Wikis stays outside `#inbox-list` and hidden during search.
- With zero saved roots, the client runs no command and does not falsely claim `delivery-wiki` is missing.
- Panel remains read-only (only preferences persist); colors come strictly from `theme()`.
- Unique top-level identifiers across the mod; extend `check-inbox.cjs` test harness carefully if importing `button.js` helpers; never call `InputState.new` or `cx.focus_handle` during render.

## Non-Goals

- Do not replace the inline settings form with the overlay dialog in this brief (tracked in `delivery-settings-dialog-01mb0qfpn2nw9fbxay2j9xzc1q`).
- Do not redesign wiki/project telemetry rows (`delivery-wave-time-budget-readability-01mb0qfvra7h9d5y1cz6b6c94j`).

## Done Looks Like

- At any scroll position and with settings open, the full `"Delivery Wikis"` header remains unclipped.
- `"Delivery Wikis"`, `"This computer"`, `"Working"`, and `"Idle"` share one left text edge, and their chevrons share one right edge.
- Fresh install renders the `"Track your delivery trains"` onboarding card with accurate WSL/Windows/POSIX guidance.
- Tests assert `#delivery-wikis` has no overflow style, `#delivery-body` owns the cap/scroll, and cover empty-roots, missing-CLI, other-error, and no-results states.
- Both `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass, with live Windows screenshot comparison at zoom 1 and ~1.1.
