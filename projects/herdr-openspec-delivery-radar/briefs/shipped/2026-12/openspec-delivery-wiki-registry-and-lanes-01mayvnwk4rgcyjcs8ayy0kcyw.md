---
title: Change Brief — Live delivery-wiki discovery and read-only inbox/release-train panel
type: brief
project: herdr-openspec-delivery-radar
slug: openspec-delivery-wiki-registry-and-lanes
change_id: openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw
github_issue: null
scope_paths: mods/delivery-radar/
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
priority: 3
depends_on: attention-first-focus-and-pinning-01mayvnwk4jdndy60nbpxn5p90
prs: "3"
shipped_commit: 40656b3b
review_gates_required: none
receipt_sha256: none
summary: Implemented read-only Delivery Wikis panel, single-CLI delivery-wiki fleet-status client, shared intake aggregation, bounded scroll, closed role/host matching, resolveAgentContext pill, and recipes in PR 3
next_action: none
worktree_head: 40656b3b08d96b27ab3c594056f1f07851fc41fa
updated: 2026-12-28
---

# Change Brief: Live delivery-wiki discovery and read-only inbox/release-train panel

## Goal

Extend `herdr-openspec-delivery-radar` with the **simplest, most robust, Windows/WSL2/macOS-interoperable** read-only **Delivery Wikis** panel: discover delivery wikis dynamically by user-configured `(roots, filter, maxDepth)` via **one** trusted installed CLI (`delivery-wiki fleet-status --json`) per host, and render live **Inbox / Intake** counts plus **Release Train** counts (`Now`, `Next`, `Later`, `Parked`) for every discovered wiki and project—with **zero central registry**, **zero disk counting cache**, **zero OS-specific shell commands**, and **zero direct vault/records file access** from the mod.

Companion CLI contract tracked in `delivery-wiki-discovery-and-live-fleet-snapshot-01mayy7zm6s6kc65g63fanfahm`.

## Problem Context (Sanitized)

- Static central wiki registries drift out of sync when vaults move or change, and OpenSpec's `stores/registry.yaml` intentionally knows nothing about delivery wikis or release trains.
- Executing a discovered vault's own `scripts/wiki.mjs` is unsafe (a matching folder name becomes code execution) and breaks across mixed vault versions.
- Windows, WSL2, and macOS differ in shell availability, path separators, and filesystem watcher reliability (`watchFolder` across WSL/DrvFs/SSH is unreliable). Keeping all filesystem walking and JSON reading inside one pure-Node CLI invoked via `exec(..., { on })` eliminates every cross-OS quirk.

## Scope

1. **Per-machine discovery settings (no registry, no cache) (`delivery-settings.js`):**
   - Persist only user search preferences (`roots`, `filter` default `*-delivery-wiki`, `maxDepth` default `3`, keyed by Herdr machine name—never a cached vault list or counts).
   - Simple settings popover to add/remove roots (`pickFolder` locally, plain path input for WSL/remote hosts), edit `filter` / `maxDepth`, and trigger manual Refresh.
2. **Single-CLI batched polling (`delivery-client.js`):**
   - Run **at most one in-flight process per host** via `exec("delivery-wiki", ["fleet-status", ...], { on, timeout })` (with configurable CLI path fallback):
     - **Discovery + snapshot** (`--root <dir>... --filter <glob> --max-depth <n> --json`) on startup, settings change, manual refresh, or every ~5 minutes while visible.
     - **Snapshot-only** (`--vault <dir>... --json` using the in-memory discovered list) on window-visible and a gentle visible-only timer (15s when any train is active, 45–60s when idle).
   - Keep only the latest JSON response **in memory** with `observed_at_ms`; visibly indicate stale/offline/errored hosts without blocking healthy ones.
3. **Read-only Delivery Wikis UI & agent context hook (`delivery-view.js`):**
   - Render a collapsible **Delivery Wikis** section showing `wikis[] -> projects[]`:
     - Wiki header: display alias, aggregate Inbox/Intake badge (highlighted when `> 0`), error/unsupported badge when present.
     - Project row: project key, **Inbox/Intake** count, **Now / Next / Later / Parked** counts, and click-to-focus matching Herdr space or live Supervisor terminal (`terminals()`).
   - Render `null` strictly as unavailable (`—` with reason tooltip), never `0`.
   - Wire into Brief #2's `resolveAgentContext` hook so matching Supervisor/Driver agent cards show a compact wiki/project pill.
4. **Tests:**
   - Offline unit tests covering per-machine settings, single-in-flight coalescing, `--root` vs `--vault` refresh cadence, `observed_at_ms` staleness, `null`-vs-`0` rendering, multi-project vaults, and visibility/`checking()` guards.

## Hard Invariants

- **Never execute a discovered vault's own `scripts/wiki.mjs`**—call only the trusted installed CLI with explicit argv arrays.
- **Zero OS-specific shell glue (`sh`, `find`, `pwsh`) and zero WSL↔Windows path translation** inside the mod; every host runs its own native `delivery-wiki fleet-status`.
- **No disk counting cache and no central wiki registry file.**
- **Strictly read-only in this brief**; guard all background work with `checking()` and pause timers when `window()?.visible === false`.

## Non-Goals

- Implementing `delivery-wiki fleet-status` itself (tracked in `delivery-wiki-discovery-and-live-fleet-snapshot-01mayy7zm6s6kc65g63fanfahm`).
- Wave-Train status rendering and operator controls (tracked in `wave-train-budget-and-wave-controls-01mayvnwk48yncrty4p4700spt`).

## Done Looks Like

- Configuring `(roots, filter, maxDepth)` discovers and renders live multi-project Inbox/Intake and `Now / Next / Later / Parked` counts across Windows, WSL2, and macOS via one trusted `delivery-wiki fleet-status` call per host, with zero disk cache and passing offline tests + `herdr-app check`.
