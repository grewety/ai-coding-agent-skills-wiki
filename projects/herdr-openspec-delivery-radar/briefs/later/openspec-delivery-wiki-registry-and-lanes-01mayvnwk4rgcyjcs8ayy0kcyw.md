---
title: Change Brief — OpenSpec delivery wiki registry and live inbox/release-train lane counters
type: brief
project: herdr-openspec-delivery-radar
slug: openspec-delivery-wiki-registry-and-lanes
change_id: openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw
github_issue: null
scope_paths: mods/delivery-radar/, mods/t3-inbox/
scope_specs: none
lane: later
status: brief
stage: brief
priority: 3
depends_on: windows-compat-and-mod-identity-01mayvnwk4avwt7pzm9ksp40hf
prs: []
next_action: Review brief and promote to next/ after baseline mod identity lands
worktree_head: null
updated: 2026-12-28
---

# Change Brief: OpenSpec delivery wiki registry and live inbox/release-train lane counters

## Goal

Extend `herdr-openspec-delivery-radar` with an **OpenSpec Delivery Wiki Registry** panel that discovers and tracks delivery-wiki vaults under maintenance (across both native Windows and WSL2/remote machines) and displays live **Inbox / Intake** counts alongside **Release Train** ticket counts (`Now`, `Next`, `Later`, `Parked`) for every registered wiki and project.

## Problem Context (Sanitized)

- Operators maintaining multiple delivery wikis (each potentially managing several projects, including projects backed by external OpenSpec stores) have no single at-a-glance surface inside `herdr-app` showing where intake items are waiting or how full each release train is.
- Machine-local OpenSpec & delivery-wiki metadata already exists across well-defined local files:
  - **OpenSpec store registry:** `~/.local/share/openspec/stores/registry.yaml` (Linux/WSL2) and `%LOCALAPPDATA%\openspec\stores\registry.yaml` (Windows) — lists external OpenSpec stores.
  - **OpenSpec projects index:** `~/.local/share/openspec/projects.json` (Linux/WSL2) and `%LOCALAPPDATA%\openspec\projects.json` (Windows).
  - **Per-vault project bindings:** `<vault>/_meta/local.md` YAML frontmatter (`projects: [...]`), listing every project key, repository, `repository_root`, and optional `openspec_store` / `openspec_store_root` maintained by that wiki.
  - **Per-project delivery lanes:** `<vault>/projects/<project>/briefs/{now,next,later,parked,contributed,shipped}/` and incoming envelopes under `<vault>/incoming/` (or project intake directories).

## Scope

1. **Delivery-Wiki Registry storage & auto-discovery (`delivery-registry.js`):**
   - Store the operator's registered delivery wikis in `~/.config/herdr-app/data/delivery-wikis.json` (machine-local, never committed to git), with schema:
     - `version: 1`
     - `wikis: [{ id, label, machine, vaultPath, recordsRoot?, enabled }]`
   - Provide **one-click Discovery / Import** that inspects:
     - Existing OpenSpec local config files (`stores/registry.yaml` and `projects.json` on the active machine / WSL guest) to infer parent delivery wikis and registered projects.
     - Active `spaces()` folders whose directory or parent contains `scripts/wiki.mjs` + `projects/` + `_meta/local.md`.
     - Manual `+ Add wiki` (`pickFolder` or path input) and `Remove` / `Enable/Disable` controls.
   - Read each registered wiki's `_meta/local.md` frontmatter (`projects: [...]`) and `projects/*/PROJECT.md` (read-only) to enumerate all maintained projects per wiki without duplicating project metadata.
2. **Live Inbox / Intake & Release Train lane counters (`delivery-scan.js`):**
   - For each enabled wiki (and its projects), compute asynchronously off the UI thread (gentle poll while `window()?.visible`, plus `watchFolder` on local/WSL vaults with timer fallback):
     - **Inbox / Intake count:** pending files in `incoming/` (excluding `.gitkeep`/hidden files) plus any staged intake queue items reported by `wiki.mjs`.
     - **Release Train counts:** `Now` (in-flight), `Next` (queued for wave), `Later` (backlog), `Parked`, and `Contributed` brief counts across `projects/<project>/briefs/<lane>/*.md` (preferring fast directory/frontmatter scan or `node scripts/wiki.mjs view --json` / `wave-plan --json` via `exec(..., { cwd, on, timeout })`).
   - Show clear error/offline badges when a remote machine is disconnected or a vault path is unreachable without blocking other wikis.
3. **Delivery Registry UI section (`delivery-view.js`):**
   - Render a clean collapsible **Delivery Wikis** section in the sidebar (or toggleable view tab alongside the Attention-First Agents pane) showing:
     - Per-wiki summary row: wiki label, **Inbox** badge (highlighted when `> 0`), **Now / Next / Later** counts, and expand chevron.
     - Expanded per-project sub-rows showing individual project lane counts and click-to-focus matching Herdr space / Supervisor terminal.
   - Plug into the `resolveAgentContext` hook so live Supervisor/Driver cards in the Agents section display their linked wiki/project pill.
4. **Tests:**
   - Add offline fixture tests covering registry JSON read/write, OpenSpec `registry.yaml` / `_meta/local.md` parsing, lane & `incoming/` counting, malformed/missing vault isolation, and UI rendering with zero live filesystem or network dependencies.

## Hard Invariants

- All wiki and OpenSpec config reads in this brief are **strictly read-only** (never mutate `_meta/local.md`, `briefs/`, `stores/registry.yaml`, or `projects.json`).
- Never poll while `window()?.visible === false` or during `checking() === true`; coalesce refreshes and enforce bounded command timeouts so `herdr-app` stays responsive.
- Treat all scanned markdown/frontmatter/filenames as untrusted data (no shell interpolation; always pass argv arrays to `exec`).
- Keep `~/.config/herdr-app/data/delivery-wikis.json` strictly local and out of any tracked repository.

## Non-Goals

- Mutating briefs, promoting lanes, or dispatching Drivers from this brief.
- Wave-Train pause/resume and wave/time-budget controls (covered in the next brief).

## Done Looks Like

- Registered delivery wikis (including hub and downstream `*-delivery-wiki` vaults across Windows and WSL2) appear in the sidebar with accurate live **Inbox/Intake** and **Now / Next / Later / Parked** counts, auto-discovery from OpenSpec/vault configs works, and offline fixture tests pass.
