---
title: "Change Brief — Narrow rail, command palette entries, documentation and fork attribution"
type: brief
project: herdr-openspec-delivery-radar
slug: cockpit-rail-palette-and-fork-docs
change_id: cockpit-rail-palette-and-fork-docs-01mb0r4tfm5fhh6qx39xa2n3y2
github_issue: null
scope_paths: mods/delivery-radar/cockpit.js, mods/delivery-radar/main.js, mods/delivery-radar/mod.json, mods/delivery-radar/check-cockpit.cjs, README.md, README.zh-CN.md, RECIPE.md, RECIPE.zh-CN.md, NOTICE, preview.png
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
priority: 40
depends_on: cockpit-shell-and-unified-flow-01mb0r4b3ah4ec1e7k2cgj5cya, delivery-train-cards-and-board-01mb0r4g80j9j3w5h7bvsgxnhb, cockpit-settings-dialog-01mb0r4naahasc0tv5r05myhqz
prs: "8"
next_action: "Watch PR #8 checks and settle review threads"
worktree_head: 995f0cab08a906e1e7504a523ee42a8d8ca9fdd4
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 1540e7b627141cc04f9878e28d1638839502cd25
review_gates_required: none
receipt_sha256: none
summary: "Added 44px narrow cockpit rail, command palette entries, bilingual docs, NOTICE, and 300px preview (PR #8)"
---

# Change Brief: Narrow rail, command palette entries, documentation and fork attribution

## Goal

Finish the **Delivery Radar Cockpit**: keep live counts readable when the sidebar folds to the `44px` narrow rail, expose cockpit navigation/actions in the Herdr command palette, capture a fresh `preview.png`, and rewrite `README`, `RECIPE`, and `NOTICE` to document the redesigned cockpit cleanly with accurate Apache-2.0 upstream attribution.

*Conceptually designed by Claude Opus 5.6 High.*

## Scope

- `mods/delivery-radar/cockpit.js` (add narrow rail renderer only)
- `mods/delivery-radar/main.js` (add narrow rail branch and focus entry adjustment only)
- `mods/delivery-radar/mod.json` (command palette entries)
- `mods/delivery-radar/check-cockpit.cjs` (narrow rail and keyboard entry tests)
- `README.md`, `README.zh-CN.md`, `RECIPE.md`, `RECIPE.zh-CN.md`, `NOTICE`, `preview.png`

## Design Specification (Opus 5.6 High)

1. **Narrow rail (`cockpit.js`, `main.js`):** When measured width `< 160px` (fitting `44px` default folded rail and `76px` macOS rail; full cockpit prior to initial measurement), render a centered column of up to four `36px` icon-over-`11px`-count cells (`Needs you`, `Working`, `Trains`, `Intake`) with strip colors, disabled rules, tooltips, and accessibility labels (plus one `undo.svg` cell when an Undo notice is active). Keep `compute()` and `publishRows` running while folded so `agent.next` and `delivery-radar.settle` continue working, while drawing no rows/drag handlers/countdowns. Clicking an enabled cell expands `"sidebar"` via `layout.resize` to the last measured `>=160px` width (or `300`) and executes the strip action. Keyboard `focus` command starts on the first rail cell when folded.
2. **Command palette entries (`mod.json`):** Add palette entries `"Delivery Radar: Overview"`, `"Delivery Radar: Delivery"`, `"Delivery Radar: Settings"`, and `"Delivery Radar: Refresh"` mapped to the cockpit commands while keeping `place`, `size: 300`, `title`, and `focusable` intact (zero new default keybindings; document optional keybindings).
3. **Documentation & pitfall updates (`README.*`, `RECIPE.*`):** Rewrite both English and Chinese docs using exact UI terms (`Overview`, `Delivery`, `Needs you`, `Trains`, `Wave`, `Waves left`, `Time left`, `Day`, `Week`, `Intake`, `Search path`, `Search filter`, `Search depth`, `CLI tool`), removing old terminology (`Below the Inbox`, `Save & Refresh`, `Distro path`, `CLI path`, `W3 · 1/10w`). Remove the outdated claim that Herdr cannot scroll lists from code, and document newly discovered pitfalls (`sidebar-lists` column mode, dialog `localStorage` isolation, `Trains` height in placement math, direct-child reveal indices). Keep migration/rollback from `t3-inbox` and confirm `delivery-wiki fleet-status --json` read-only guarantee.
4. **Apache-2.0 Attribution & Preview (`NOTICE`, `LICENSE`, `preview.png`):** Keep `LICENSE` byte-identical, keep upstream links to `JinJieBeWater/herdr-t3-inbox` and `T3 Code` credit, add concise Apache-2.0 `NOTICE` summarizing modified vs new modules (leaving retained upstream comments intact), and regenerate `preview.png` via `herdr-app shot` at `300px` with sanitized demo names showing blocked agent + running train + shelf.

## Hard Invariants

- Expanding from the rail invokes only `layout.resize` + cell action (never mutates layout trees).
- `delivery-radar.settle` and existing `keys.json` bindings stay unchanged.
- `LICENSE` remains byte-identical and Apache-2.0 attribution stays prominent across both languages; zero real usernames, vault paths, or private names in docs or screenshot.
- Rail/palette adhere strictly to `theme()` colors and `check-inbox.cjs` bundler/focus invariants.

## Done Looks Like

- Folding sidebar renders 4 readable counts at `44px`; clicking restores width and opens the right target view/row.
- `check-cockpit.cjs` verifies widths `44`, `76`, `159`, `160`, pre-measurement render, `0`/unknown counts, missing `"sidebar"` layout resilience, agent order while folded, and keyboard entry.
- All 4 palette entries verified live in Herdr; docs contain zero removed labels or old notation.
- `node --test mods/delivery-radar/check-inbox.cjs` passes on Linux and Windows CI, and `herdr-app check mods/delivery-radar` passes on desktop.
