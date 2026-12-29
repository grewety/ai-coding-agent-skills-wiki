---
title: Change Brief — Design review and t3-inbox ergonomics alignment for Delivery Radar cockpit
type: brief
project: herdr-openspec-delivery-radar
slug: t3-inbox-ergonomics-design-review
change_id: t3-inbox-ergonomics-design-review-01mb1an7nyxfw2jp9r80n32ace
github_issue: null
scope_paths: mods/delivery-radar/cockpit.js, mods/delivery-radar/main.js, mods/delivery-radar/row-view.js, mods/delivery-radar/list-view.js, mods/delivery-radar/check-cockpit.cjs, mods/delivery-radar/check-inbox.cjs
scope_specs: none
lane: later
status: brief
stage: brief
priority: 50
depends_on: cockpit-rail-palette-and-fork-docs-01mb0r4tfm5fhh6qx39xa2n3y2
prs: []
next_action: Interactive design discussion with operator before promotion/implementation (Decision Card A2)
worktree_head: null
updated: 2026-12-29
---

# Change Brief: Design review and t3-inbox ergonomics alignment for Delivery Radar cockpit

## Goal

Hold an explicit interactive design review with the operator (per Wave-52 Decision Card `A2`) comparing shipped **Delivery Radar** cockpit UX (`PR #5`, `PR #6`, `PR #7`) against core **`herdr-t3-inbox`** workflows, and implement any operator-agreed ergonomics refinements without disrupting delivery-train visibility.

## Scope

- Interactive walkthrough / wireframe review (`capability-wireframes` if needed) covering:
  - Compactness and visual hierarchy of `Needs you`, `Trains`, `Pinned`, `Done`, and folded shelves (`Working`, `Idle`, `Snoozed`, `Settled`).
  - Whether compact overview mode / toggleable `Trains` emphasis improves `herdr-t3-inbox` muscle memory without losing active/blocked train visibility.
  - Keyboard shortcuts, Settle/Snooze hover affordances, and focus behavior in Windows `herdr-app`.

## Hard Invariants

- **Do NOT promote or dispatch without explicit operator design approval.**
- Preserve `herdr-t3-inbox` Settle (`settled=<ms>:<turn>`), Snooze (`snoozed=<ms>`), Pin (`t3.pins`), Undo, and `delivery-radar.settle` contracts.
- Keep all `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` gates green.

## Non-Goals

- Reverting PR #5/#6/#7 or dropping Delivery Board monitoring.

## Done Looks Like

- Operator-approved ergonomics adjustments (if any) are implemented, verified live in `herdr-app` on Windows, and passing CI (`check-inbox.cjs`).
