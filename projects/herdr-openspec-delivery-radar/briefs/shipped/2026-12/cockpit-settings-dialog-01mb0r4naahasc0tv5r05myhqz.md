---
title: "Change Brief — Cockpit settings: one labelled dialog for wiki discovery, display and refresh"
type: brief
project: herdr-openspec-delivery-radar
slug: cockpit-settings-dialog
change_id: cockpit-settings-dialog-01mb0r4naahasc0tv5r05myhqz
github_issue: null
scope_paths: mods/delivery-radar/delivery-settings.js, mods/delivery-radar/settings-dialog.js, mods/delivery-radar/cockpit-prefs.js, mods/delivery-radar/delivery-client.js, mods/delivery-radar/main.js, mods/delivery-radar/check-settings.cjs, mods/delivery-radar/check-cockpit.cjs
scope_specs: none
lane: shipped
status: shipped
stage: merged-archived
priority: 30
depends_on: cockpit-shell-and-unified-flow-01mb0r4b3ah4ec1e7k2cgj5cya
prs: "7"
next_action: "Close out via brief-ship at Wave-52 recap"
worktree_head: 88fe9702bba4fe7d29cad249c5d45389c253e387
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 00bf83176efaf4f444e93a3a1a08e4e38852f9b6
review_gates_required: none
receipt_sha256: none
summary: "Replaced inline Delivery settings form with labelled modal dialog and auto/off refresh cadence controls (PR #7)"
---

# Change Brief: Cockpit settings: one labelled dialog for wiki discovery, display and refresh

## Goal

Replace the unlabelled inline settings form with a spacious `Custom snooze`-style modal dialog covering per-machine **Delivery wikis** discovery settings (self-explanatory labels, bordered `Input` boxes, host-specific path/command help, and validation) alongside **Display** settings (`Trains in Overview`, `Sort projects by`, and `Refresh` cadence).

*Conceptually designed by Claude Opus 5.6 High; runs independently after `cockpit-shell-and-unified-flow-01mb0r4b3ah4ec1e7k2cgj5cya` and shares zero files with `delivery-train-cards-and-board-01mb0r4g80j9j3w5h7bvsgxnhb`.*

## Scope

- `mods/delivery-radar/delivery-settings.js` (keep `deliveryPreferences`, `loadDelivery`, `saveDelivery`, `openSettings`; remove inline editor)
- `mods/delivery-radar/settings-dialog.js` (new overlay dialog module)
- `mods/delivery-radar/cockpit-prefs.js`
- `mods/delivery-radar/delivery-client.js` (cadence support + `missingCli` wording update)
- `mods/delivery-radar/main.js` (dialog init/render branches, save command parsing, `settings`/`refresh` commands, remove interim editor & `fs.hold` clause)
- `mods/delivery-radar/check-settings.cjs`

## Design Specification (Opus 5.6 High)

1. **Overlay launch & isolated props (`openSettings`):** Guard with `!checking()`, clear hover/hot state, and open `openOverlay({ mod: "delivery-radar", kind: "dialog", frame: "none", width: 480, props: { cockpitSettings: { host, hosts, cockpit } } })`, passing each machine's saved preferences, online status, and one-line last result through props (dialogs do not share `localStorage` across distinct prop instances).
2. **Dialog chrome (`settings-dialog.js`):** Match `customView`: `rounded: 16`, `1px` `t.border`, `t.popover`, `shadow_xl`, fixed header (`"Cockpit settings"` + `"Esc"` + segmented switch `"Delivery wikis"` / `"Display"`), scrollable middle sized from `globalThis.window.viewport_size()` (never clips at 600px height), fixed footer (`"Cancel"` outline + `"Save and refresh"` primary). Use `stopsInit(view, cx, "modal")`, `focusRoot`, and create all `InputState` instances in `init()`.
3. **Machine selector & bordered fields:** Show machine selector under `"Delivery wikis"` when multiple machines exist (segmented control up to 3, kit `Select` above), preserving unsaved per-machine drafts on switch and showing last status (`"3 wikis · updated 2m ago"`, `"Offline"`, etc.). Field style: `14px` medium label, `32px` bordered `t.input` container (`t.accent` border on focus, `t.blocked` on error), `12px` wrapping help text / `role("alert")` error clearing on edit:
   - **`Search path`** (replaces `Distro path`/`Root`): Help `"Folders that contain your delivery wikis. Subfolders are searched too."` Saved paths listed above the input as `28px` rows with folder icon, full tooltip, `"Remove <path>"` button, scrollable (`>120px`); `"Add"` + `Enter` support; `"Browse…"` only on native non-WSL hosts where `pickFolder` exists; WSL guidance explaining Linux paths under `mnt/` and rejecting Windows drive-letter / UNC paths with Linux mount guidance.
   - **`Search filter`** (replaces `Filter`): Help `"Only folders whose name matches are treated as wikis. * matches any text."` Default `*-delivery-wiki`, rejects slashes.
   - **`Search depth`** (replaces `Depth (0–64)`, width `72`): Help `"0 checks only the search path(s) listed above. 3 suits most setups. The maximum is 64."` Integer `0–64`.
   - **`CLI tool`** (replaces `CLI path`): Help `"Keep delivery-wiki if it runs in a terminal on this machine. Otherwise enter its full path, without arguments."` Plus WSL (`installed inside WSL`) / Windows (`delivery-wiki.cmd` for npm) / remote guidance.
4. **`Display` tab & Refresh cadence (`delivery-client.js`):**
   - Three labelled radio groups: **`Trains in Overview`** (`Active only`, `All projects`, `Hide`), **`Sort projects by`** (`Needs attention first`, `Name`), and **`Refresh`** (`Standard` [15s active/held, 60s idle, 5m discovery], `Relaxed` [60s, 150s, 15m], `Manual` [check once on show, then manual Refresh only]). Changing cadence preserves existing snapshots.
   - End Display section with note: `"Waves, time limits and budgets come from delivery-wiki and can't be changed here."`
5. **Save validation & round-trip:** Save adds any unsaved typed folder, switches to any invalid machine/section & focuses the invalid field, closes overlay, and sends `"delivery-radar.save-settings:" + encodeURIComponent(JSON.stringify({ hosts, cockpit }))`. `main.js` validates through `deliveryPreferences` and `cockpitPrefs`, skips `client.configure` for unchanged machines so snapshots/folds survive, and preserves live `collapsed` state. Also accept `settings` and `refresh` in `nextCommand`, and update `missingCli` to `"delivery-wiki not found · Check the command in Settings"`.

## Hard Invariants

- Existing `delivery.preferences.*` storage schema/defaults remain 100% backward-compatible with zero migration.
- Paths and commands pass to `exec` as separate args (never shell-joined); discovery args/timeouts unchanged.
- Saving zero folders remains legal to stop polling that machine; Cancel/`Esc` mutate nothing; hidden/minimized cockpits never poll at any cadence; zero vault/budget data persisted to `localStorage`.

## Non-Goals

- Do not alter Overview/Board train card layout (`delivery-train-cards-and-board-01mb0r4g80j9j3w5h7bvsgxnhb`).

## Done Looks Like

- Every field renders with clear label, bordered control, and help text cleanly within `600px` window height, with full keyboard operation (`Tab`, `Enter`, `Esc`).
- `check-settings.cjs` tests second-`Mod` overlay rendering across WSL/native Windows/POSIX/remote copy, path rejection, multi-machine draft retention, all validation errors, cadence modes, encoded save payload + malformed payload handling, and unchanged-machine snapshot preservation.
- Inline editor, `state.editor`, and its `fs.hold` clause are completely removed.
- `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass cleanly, with live save round-trip confirmed.
