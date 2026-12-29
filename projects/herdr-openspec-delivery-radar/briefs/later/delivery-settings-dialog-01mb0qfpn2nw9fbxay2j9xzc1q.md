---
title: "Change Brief — Delivery Wikis settings: a labelled dialog instead of the inline form"
type: brief
project: herdr-openspec-delivery-radar
slug: delivery-settings-dialog
change_id: delivery-settings-dialog-01mb0qfpn2nw9fbxay2j9xzc1q
github_issue: null
scope_paths: mods/delivery-radar/delivery-settings.js, mods/delivery-radar/main.js, mods/delivery-radar/delivery-view.js, mods/delivery-radar/delivery-client.js, mods/delivery-radar/check-inbox.cjs, RECIPE.md, RECIPE.zh-CN.md
scope_specs: none
lane: later
status: brief
stage: brief
priority: 20
depends_on: delivery-panel-shell-and-onboarding-01mb0qfhgxqz1k96kbz8b4kgne
prs: none
next_action: Confirm planning authority
worktree_head: null
updated: 2026-12-29
---

# Change Brief: Delivery Wikis settings: a labelled dialog instead of the inline form

## Goal

Replace the borderless inline settings rows (`Distro path  Add`, `Filter`, `Depth (0–64)`, `CLI path`) with a properly boxed, labelled modal dialog matching the mod's existing Custom snooze overlay (`snooze.js`), where every setting clearly explains what it does and what path/command format to enter on this host.

*Designed by Claude Opus 5.6 High from Windows `herdr-app` screenshots and repository inspection.*

## Scope

- `mods/delivery-radar/delivery-settings.js`
- `mods/delivery-radar/main.js` (dialog `init` and `render` branches, command loop handling `delivery-radar.delivery-settings:...`, `fs.hold` cleanup)
- `mods/delivery-radar/delivery-view.js` (`openDeliverySettings` body and removal of inline editor call only)
- `mods/delivery-radar/delivery-client.js` (`missingCli` message update only)
- `mods/delivery-radar/check-inbox.cjs` (overlay dialog, validation, host copy, and save-command tests)
- `RECIPE.md` and `RECIPE.zh-CN.md` (setup and path configuration paragraphs)

## Design Specification (Opus 5.6 High)

1. **Modal dialog overlay matching `customView` (`snooze.js`):** Launch with `openOverlay({ mod: "delivery-radar", kind: "dialog", frame: "none", width: 440, props: { deliverySettings: { host, prefs } } })` guarded by `!checking()`, clearing `view.hot` and `view.hovered` first. In `main.js`, branch on `props()?.deliverySettings`, call `stopsInit(view, cx, "modal")`, create `InputState` instances once in `init`, and return `focusRoot(view, tree)`. Frame: `v_flex().w_full().rounded(16).border(1).border_color(t.border).bg(t.popover).shadow_xl().text_size(14)` with fixed header (`p(24).pb(12)`), fixed footer (`px(24).py(16).border_t(1)`), and independently scrollable body (`max_h` derived from `globalThis.window.viewport_size()` / zoom).
2. **Header & host context:** Title `"Delivery Wikis settings"`, right-aligned `"Esc"` in `t.dim`, and environment-accurate subtitle in `t.muted`: WSL `"For this computer. Commands run inside WSL (<distro>)."` / native `"For this computer."` / remote `"For <host>. Commands run on that machine."`.
3. **Visible boxed `Input` recipe & inline error states:** Each field renders `v_flex().gap(6)` with `14px` `font_medium` `t.foreground` label, framed input box (`h_flex().h(32).px(11).rounded(8).border(1).border_color(t.border).bg(t.input).items_center()` with `Input.new(state).flex_1().min_w(0).h_full().text_size(14).text_color(t.foreground).accessibility_label(label)`), and `12px` `line_height("16px")` `t.muted` `whitespace_normal()` help text. Border highlights `t.accent` on focus and `t.blocked` on validation error (`role("alert")` replacing help text and clearing on edit; focus/blur handlers call `cx.notify()`).
4. **Clear self-explanatory field labels & host hints:**
   - **Folders to search** (replaces `Distro path` / `Root`): Help `"Folders that contain your delivery wikis. Subfolders are searched too."` Saved folders listed above the input as `28px` rows (`folder.svg`, truncated path with full tooltip, `x.svg` `"Remove <path>"` button, scrollable above `120px`). Host-appropriate placeholder (WSL/Linux: `"Distro path to wikis"`, native Windows: `"Folder path to wikis"`, macOS: `"Folder path to wikis"`, remote: `"Full path on <host>"`), outline `"Add"` button (`Enter` adds folder), `"Browse…"` where `pickFolder` is supported. WSL guidance: `"Use Linux paths (drive letters mounted under mnt/<drive>/)."` and reject Windows drive-letter or UNC paths in WSL mode with a prompt showing the Linux mount equivalent instead.
   - **Wiki folder name** (replaces `Filter`): Help `"Only folders whose name matches are treated as wikis. * matches any text."` (default `*-delivery-wiki`, error `"Enter a folder name or pattern without slashes."`).
   - **Subfolder levels to search** (replaces `Depth (0–64)`, width `72`): Help `"0 checks only the folders listed above. 3 suits most setups. Maximum 64."` (error `"Enter a whole number from 0 to 64."`).
   - **`delivery-wiki` command** (replaces `CLI path`): Help `"The program that reads your wikis. Keep delivery-wiki if it runs in a terminal on this host; otherwise enter its full path, without arguments."` plus host line (WSL: `"It must be installed inside WSL. A Windows installation is not used."`, native Windows: `"If you installed it with npm, enter delivery-wiki.cmd or its full path."`, remote: `"It must be installed on <host>."`).
   - **Wave/wall-time/budget expectation note:** End body with `t.dim` caption: `"Wave, waves left, time left and budget appear under each project in the sidebar once a wiki is found. They come from delivery-wiki; there is nothing to set here."`
5. **Footer & save command round-trip:** `"Cancel"` (outline) and `"Save and refresh"` (primary) using `button()` (`size: "default"`, `surface: "card"`, `stop()`), preserving `"With no folders, this host is not checked."` note when empty and auto-adding any typed unsaved folder input. On Save, close overlay and invoke `run("delivery-radar.delivery-settings:" + encodeURIComponent(JSON.stringify({ host, roots, filter, maxDepth, cliPath })))`, handled in `main.js` `nextCommand` loop (preserving `state.prefs.collapsed`). Remove inline editor / `state.editor` / its `fs.hold` clause and update `missingCli` to `"delivery-wiki not found · Check the command in Settings"`.

## Hard Invariants

- Stored `localStorage` key schema and defaults (`roots`, `filter: "*-delivery-wiki"`, `maxDepth: 3`, `cliPath: "delivery-wiki"`, `collapsed`) remain 100% backward-compatible without migration.
- `exec` arguments and timeouts remain unchanged; paths and commands are never interpolated into shell strings.
- Saving with zero folders remains allowed to stop polling a host; `Browse…` remains hidden in WSL and remote modes; Cancel/`Esc` leave preferences unchanged; dialog copy starts no background delivery client or timers.

## Non-Goals

- Do not alter wiki/project telemetry row formatting (`delivery-wave-time-budget-readability-01mb0qfvra7h9d5y1cz6b6c94j`).

## Done Looks Like

- Every field renders with a visible bordered input box, clear human label, and host-appropriate help/validation.
- Full keyboard navigation (`Tab`, visible focus border, `Enter` to add folder, `Esc` to cancel) works without mouse input.
- Unit tests instantiate the dialog as a second `Mod` instance (like Custom snooze), covering WSL/Windows/Linux/remote copy, validation errors, encoded save payload dispatch, malformed payload rejection, and `fleet-status` arg parity.
- `RECIPE.md` / `RECIPE.zh-CN.md` use the updated labels without `"CLI path"`.
- Both `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass, and live payload round-trip is verified in Herdr.
