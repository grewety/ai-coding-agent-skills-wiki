---
title: "Change Brief — Separate unconfigured optional bus and fleet-status states from error badges in Delivery Radar"
type: brief
project: herdr-openspec-delivery-radar
slug: radar-optional-bus-and-diagnostics-clarity
change_id: radar-optional-bus-and-diagnostics-clarity-01mb1e92djmm1g3bcja8dqkq2q
github_issue: null
friction_id: fleet-status-optional-state-diagnostics-and-radar-clarity-20261229
scope_paths: mods/delivery-radar/delivery-model.js, mods/delivery-radar/delivery-board.js, mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-inbox.cjs
scope_specs: none
lane: now
status: active
stage: stage2-review
priority: 30
depends_on: none
prs: []
next_action: "Stage-2 independent review R1 (Opus 5.6 + Neon)"
worktree_head: 7458e22cecee6f3c87a467611cf809be85ca4f1c
updated: 2026-12-29
---

# Change Brief: Separate Unconfigured Optional Bus and `fleet-status` States from Error Badges in Delivery Radar

## Goal

Update `herdr-openspec-delivery-radar` (`delivery-model.js`, `delivery-board.js`, `delivery-train-view.js`, `check-delivery.cjs`) so unconfigured optional features (`bus` not configured, missing optional budget ledger, interactive wave without `grant.json`) are rendered cleanly as informational states rather than repeating `"Redirected or missing directory"` across every project's `incoming`/`pending`/`held` fields or inflating the red `N issues` error badge.

## Scope

- `mods/delivery-radar/delivery-model.js`:
  - Avoid fanning a single unconfigured optional `bus` status into redundant error text across every project's `incoming`, `pending`, and `held` fields (show `"Bus not configured"` / `"—"` cleanly instead of repeating `"Redirected or missing directory"`).
  - Separate **warning/error diagnostics** (corrupt JSON, symlink/custody breach, unreadable dir) from **informational unconfigured states** (no budget file, no bus, no grant).
- `mods/delivery-radar/delivery-board.js`, `mods/delivery-radar/delivery-train-view.js`:
  - Ensure the red `N issues` badge reflects actionable warning/error diagnostics rather than optional unconfigured states, while keeping tooltips clear and accurate.
- `mods/delivery-radar/check-delivery.cjs` (and `check-inbox.cjs` if needed):
  - Add regression tests verifying unconfigured optional bus/budget/grant states render cleanly without inflating `issues` or repeating misleading directory errors, while genuine symlink/corrupt/unreadable diagnostics still surface on the badge and tooltips.

## Hard Invariants

- Real security/custody/corruption diagnostics from `fleet-status --json` MUST still surface prominently on the `N issues` badge and tooltips.
- Preserve existing `delivery-wiki fleet-status --json` read-only contract and backward compatibility with both older and updated `wiki-delivery-sync` outputs.

## Done Looks Like

- Optional unconfigured `bus`, budget, and grant states never inflate the `N issues` badge or repeat misleading directory errors in tooltips/cells; genuine security/corrupt/unreadable errors still surface immediately.
- `node --test mods/delivery-radar/check-inbox.cjs` passes on Linux and Windows CI, and `herdr-app check mods/delivery-radar` passes on desktop.
