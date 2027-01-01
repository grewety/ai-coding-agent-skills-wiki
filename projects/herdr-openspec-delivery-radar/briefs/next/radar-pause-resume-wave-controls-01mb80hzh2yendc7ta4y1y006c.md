---
title: "Change Brief — Add pause-file Pause/Resume controls to Delivery Radar"
type: brief
project: herdr-openspec-delivery-radar
slug: radar-pause-resume-wave-controls
change_id: radar-pause-resume-wave-controls-01mb80hzh2yendc7ta4y1y006c
github_issue: null
priority: 20
depends_on: radar-project-cards-and-inline-issues-01mb72ec21nss7k8hhfzbkwe8h
scope_paths: mods/delivery-radar/delivery-client.js, mods/delivery-radar/delivery-board.js, mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/delivery-model.js, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-cockpit.cjs, README.md, README.zh-CN.md, RECIPE.md, RECIPE.zh-CN.md
scope_specs: none
lane: next
status: brief
stage: brief
prs: []
next_action: "Promote/dispatch after radar-project-cards-and-inline-issues ships and ai-coding-agent-skills brief delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn lands in delivery-wiki"
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Add pause-file Pause/Resume controls to Delivery Radar

## Goal

Allow the operator to pause and resume Wave-Train processing directly from **Delivery Radar** (`mods/delivery-radar/`) via the host's `delivery-wiki` CLI pause-file commands (`train-pause` / `train-resume` delivered by `ai-coding-agent-skills` change `delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn`):

1. **Client pause/resume action (`delivery-client.js`):**
   - Add a `togglePause(host, vault, project, paused, cx)` (or `setPaused`) action in `deliveryClient` that runs `exec(prefs.cliPath, [paused ? "train-resume" : "train-pause", "--vault", vault, "--project", project, "--json"], { on: host, timeout: SNAPSHOT_TIMEOUT_MS })`.
   - Guard against concurrent overlapping toggles on the same `(host, vault, project)` (tracking per-project pending state so double-clicks cannot race), surface curated/sanitized errors cleanly (`cleanError` / `deliveryLaunchError`), and trigger an immediate `fleet-status` snapshot refresh on completion so `train.paused` updates right away.
2. **Delivery Board project card UI (`delivery-board.js`, `delivery-train-view.js`, `delivery-model.js`):**
   - On each project card in `Delivery` (alongside `Focus Supervisor`), render a compact `Pause` / `Resume` button (disabled with clear inline/tooltip explanation while a toggle is in flight, when the host is offline, or when `train?.paused === null` due to unreadable/unverified records).
   - Keep `Paused` vs `Budget paused` visually distinct in tooltips/copy so the operator knows that `Resume` removes the pause file (`wave-train.pause` / `grant.pause_file`) without overriding `budget.paused` or automatically launching an external Supervisor if no scheduler/Supervisor is running.
3. **Tests & bilingual docs (`check-delivery.cjs`, `check-cockpit.cjs`, `README*.md`, `RECIPE*.md`):**
   - Cover Pause/Resume command invocation, pending/offline disabled states, immediate snapshot refresh, error handling, and `Budget paused` distinction in mocked tests, plus concise documentation updates.

## Scope

- `mods/delivery-radar/{delivery-client.js,delivery-board.js,delivery-train-view.js,delivery-model.js,check-delivery.cjs,check-cockpit.cjs}`
- `README.md`, `README.zh-CN.md`, `RECIPE.md`, `RECIPE.zh-CN.md`
- External OpenSpec planning in `--store herdr-openspec-delivery-radar-openspec` (`skip_specs: true`).

## Hard Invariants

- Cross-project prerequisite: `delivery-wiki` must expose `train-pause` / `train-resume` (from `ai-coding-agent-skills` `delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn`) before dispatching this change, and `radar-project-cards-and-inline-issues-01mb72ec21nss7k8hhfzbkwe8h` must ship first.
- Preserve the external-store zero-footprint rule: ZERO `openspec/` or control-plane files in `forgegod/herdr-openspec-delivery-radar`.
- Never write filesystem paths directly from the JS mod or assume local-only paths; route all pause/resume writes through `prefs.cliPath` (`delivery-wiki`) on `state.host` so remote machines and WSL2 hosts behave identically.
- Both `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` must pass cleanly.

## Non-Goals

- Adding cron/systemd/Task Scheduler installation or auto-launching Supervisors from the Herdr UI, or modifying `fleet-status` read-only polling cadence semantics.

## Done Looks Like

- Each project card in `Delivery` exposes a working `Pause` / `Resume` button backed by `delivery-wiki train-pause` / `train-resume` on the project's host, updates `train.paused` immediately after toggle, handles errors/offline/pending states safely, and passes `check-inbox.cjs`, `check-delivery.cjs`, `check-cockpit.cjs`, and `herdr-app check mods/delivery-radar`.
