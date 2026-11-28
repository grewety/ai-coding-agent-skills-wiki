---
title: Change Brief — XDG Verification Records, Standalone Config, and 7-Day TTL Pruning
type: brief
project: ai-coding-agent-skills
slug: xdg-records-standalone-config-and-ttl
change_id: xdg-records-standalone-config-and-ttl-01m8hz8x0zx2x4a0e427gpshs4
github_issue: null
lane: later
status: brief
updated: 2026-11-28
---

# Change Brief: XDG Verification Records, Standalone Config, and 7-Day TTL Pruning

## Goal

Adopt the XDG Base Directory layout (and Windows `%APPDATA%`/`%LOCALAPPDATA%` equivalents) across `openspec-delivery` and `autonomous-implementation-review` so durable project/reviewer configuration lives standalone under `$XDG_CONFIG_HOME`, ephemeral per-change verification records live under `$XDG_STATE_HOME/openspec-delivery/<project>/changes/<change_id>/` with a **7-day post-ship TTL**, and scratch linked worktrees live under `$XDG_CACHE_HOME/openspec-delivery/<project>/worktrees/` and are cleaned up on `finish`. **Fail-closed alternative:** honor explicit CLI/env path overrides (`--config`, `--records-root`, `OPENSPEC_DELIVERY_*`) and never prune any change directory that is still active in Git worktrees or lacks a verified shipped/expired timestamp.

## Origin

Captures product implementation of wiki [[decisions/005-xdg-records-standalone-config-and-ttl]] after observing `~/verification-records/<project>` grow to 4.7 GB / 671 flat entries with durable `host-configs/` mixed directly into ephemeral runs.

## Scope

1. **Cross-Platform XDG Path Resolver (`openspec-delivery` / `autonomous-implementation-review`):**
   - Resolve three distinct roots per `<project>`:
     - **Config:** `$XDG_CONFIG_HOME/openspec-delivery/<project>/` (default `~/.config/...`; Windows `%APPDATA%\openspec-delivery\<project>\`), storing `host-configs/*.json` and standalone project delivery config with `0700`/`0600` permissions.
     - **State (Verification Records):** `$XDG_STATE_HOME/openspec-delivery/<project>/changes/<change_id>/` (default `~/.local/state/...`; Windows `%LOCALAPPDATA%\openspec-delivery\<project>\state\changes\<change_id>\`) for approvals, gate bundles, review packets/receipts, `driver-handover.json`, `supervisor-decision.json`, and spend ledgers.
     - **Cache (Scratch Worktrees):** `$XDG_CACHE_HOME/openspec-delivery/<project>/worktrees/` (default `~/.cache/...`; Windows `%LOCALAPPDATA%\openspec-delivery\<project>\cache\worktrees\`).
   - Refuse to store or default `host.json` inside the ephemeral state/records directory unless explicitly overridden by `--host-config`.
2. **Per-Change Record Grouping & Automatic Worktree Cleanup:**
   - Default all CLI outputs (`delivery-cli.mjs`, `review-candidate.mjs`, `protected-finish.mjs`, `change-guard.mjs`) to write inside `changes/<change_id>/` rather than flat timestamped siblings.
   - Remove temporary linked scratch worktrees automatically on `finish` closeout (while preserving the main checkout).
3. **7-Day TTL Pruning (`delivery-cli.mjs prune`):**
   - Add a `prune` subcommand with `--ttl-days 7` (default) and `--dry-run` that lists and removes expired `changes/<change_id>/` directories older than 7 days past closeout/mtime.
   - Strictly protect any `<change_id>` with an active Git branch/worktree or unshipped status, and never touch `$XDG_CONFIG_HOME`.
4. **Migration, Tests & Synchronized Docs:**
   - Support backward-compatible discovery/warnings when legacy `$RECORDS_ROOT/host-configs/` paths are passed.
   - Add positive and negative unit tests (path resolution across Linux/macOS/Windows, active-change prune protection, config isolation, `--dry-run`).
   - Update `docs/openspec-workflow.md`, `docs/openspec-operator-runbook.md`, `skills/software-development/openspec-delivery/`, and `skills/software-development/autonomous-implementation-review/`.

## Hard Invariants

- Verification records and standalone config must remain outside the target Git working tree (custody boundary against worker writes and `git clean`).
- `prune` must never delete `$XDG_CONFIG_HOME` files, never follow symlinks outside the resolved state/cache root, and never prune an active/in-flight change.
- Explicit `--config` / `--host-config` / `--records-root` flags must continue to work deterministically for pinned verification runs.

## Non-Goals

- Deleting Git history, GitHub PR/CI records, or shipped wiki briefs.
- Auto-migrating or deleting legacy user directories without explicit operator opt-in.

## Done Looks Like

- Fresh `setup.mjs` and `delivery-cli.mjs` runs place `host-configs/` under standalone XDG config, records under XDG state `changes/<change_id>/`, and scratch worktrees under XDG cache.
- `delivery-cli.mjs prune --dry-run` accurately reports expired (>7d) shipped change directories while protecting active changes and never touching config.
- All local gates, cross-platform path tests, and independent review pass with zero findings.
