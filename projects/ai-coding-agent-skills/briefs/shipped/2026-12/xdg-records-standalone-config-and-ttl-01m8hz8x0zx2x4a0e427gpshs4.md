---
title: Change Brief — XDG Verification Records, Standalone Config, and 7-Day TTL Pruning
type: brief
project: ai-coding-agent-skills
slug: xdg-records-standalone-config-and-ttl
change_id: xdg-records-standalone-config-and-ttl-01m8hz8x0zx2x4a0e427gpshs4
github_issue: 177
lane: shipped
status: shipped
stage: finishing
prs: "179, 182"
worktree_head: 2ebd02d411539fb3862494f2be3d5522976ed05d
next_action: "Rebased onto main (4002c42) and Aikido thread resolved; waiting for PR #179 checks"
priority: 20
depends_on: direct-driver-autopilot-zero-cost-closure-and-headroom-01m8pnzyp4eag523gd89mnyt4n
scope_paths: docs/openspec-operator-runbook.md, docs/openspec-workflow.md, skills/autonomous-ai-agents/autonomous-implementation-review, skills/software-development/openspec-delivery, openspec/specs/openspec-integration, tests/xdg-records.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: openspec-integration
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 9d973f63756fd288fb2601616154ae0327e0dcdc
receipt_sha256: none
summary: "Cross-platform XDG/Windows standalone config, per-change state, cache worktree/quarantine staging, and 7-day TTL pruning (openspec-delivery 1.20.0, autonomous-implementation-review 0.34.0)"
---

# Change Brief: XDG Verification Records, Standalone Config, and 7-Day TTL Pruning

## Goal

Adopt a deterministic cross-platform directory layout across **Linux, macOS, and Windows** (`XDG_*` on Linux/macOS with CLI-safe `~/.config`, `~/.local/state`, `~/.cache` defaults, and `%APPDATA%`/`%LOCALAPPDATA%` on Windows) across `openspec-delivery` and `autonomous-implementation-review` so durable project/reviewer configuration lives standalone under config, ephemeral per-change verification records live under state `changes/<change_id>/` with a **7-day post-ship TTL**, and scratch linked worktrees live under cache `worktrees/` and are cleaned up on `finish`. **Fail-closed alternative:** honor explicit CLI/env path overrides (`--config`, `--records-root`, `OPENSPEC_DELIVERY_*`) on every OS and never prune any change directory that is still active in Git worktrees or lacks a verified shipped/expired timestamp.

## Origin

Captures product implementation of wiki [[decisions/005-xdg-records-standalone-config-and-ttl]] after observing `~/verification-records/<project>` grow to 4.7 GB / 671 flat entries with durable `host-configs/` mixed directly into ephemeral runs.

## Scope

1. **Cross-Platform Path Resolver (`linux` / `darwin` / `win32` in `openspec-delivery` & `autonomous-implementation-review`):**
   - Resolve with strict precedence (`explicit CLI flag` → `OPENSPEC_DELIVERY_*` env → explicit `XDG_*` env → OS default) across three distinct roots per `<project>`:
     - **Config:** `$XDG_CONFIG_HOME/openspec-delivery/<project>/` on Linux and macOS (default `~/.config/openspec-delivery/<project>/`, avoiding spaces in `Application Support`); `%APPDATA%\openspec-delivery\<project>\` on Windows (fallback under `%USERPROFILE%` roaming profile).
     - **State (Verification Records):** `$XDG_STATE_HOME/openspec-delivery/<project>/changes/<change_id>/` on Linux and macOS (default `~/.local/state/...`); `%LOCALAPPDATA%\openspec-delivery\<project>\state\changes\<change_id>\` on Windows (fallback under `%USERPROFILE%` local profile).
     - **Cache (Scratch Worktrees):** `$XDG_CACHE_HOME/openspec-delivery/<project>/worktrees/` on Linux and macOS (default `~/.cache/...`); `%LOCALAPPDATA%\openspec-delivery\<project>\cache\worktrees\` on Windows.
   - Refuse to store or default `host.json` inside the ephemeral state/records directory unless explicitly overridden by `--host-config`.
2. **macOS & Windows Runtime Guards:**
   - **Permissions:** Enforce `0700`/`0600` POSIX mode bits on Linux and macOS; on Windows (`win32`), skip no-op POSIX mode-bit checks and instead verify paths resolve within the current user's profile (`%USERPROFILE%`, `%APPDATA%`, `%LOCALAPPDATA%`) while rejecting UNC/public roots unless explicitly pinned.
   - **Windows long paths & atomic renames:** Check `git config core.longpaths=true` on `win32` before creating `<slug>-<26-char-ulid>` worktrees under `%LOCALAPPDATA%`, and add bounded `EPERM`/`EBUSY`/`EACCES` retry on atomic `.tmp` renames when Windows file watchers hold transient handles.
3. **Per-Change Record Grouping, Ephemeral Detached Checkouts & Non-Destructive Scratch Quarantine (`trash/obsolete-*`):**
   - Default all CLI outputs (`delivery-cli.mjs`, `review-candidate.mjs`, `protected-finish.mjs`, `change-guard.mjs`) to write inside `changes/<change_id>/` rather than flat timestamped siblings.
   - Stage ephemeral detached gate-capture and review workspaces (`review-workspace-*`, `child-gate-checkout`, `node_modules`) under `$XDG_CACHE_HOME/openspec-delivery/<project>/worktrees/` and quarantine/prune them immediately after SHA-256 evidence sealing (keeping only compact JSON/report receipts in `changes/<change_id>/`, preventing GB-scale per-change record bloat).
   - Quarantine obsolete scratch directories and untracked temporary files on `finish` closeout by renaming (`fs.rename`) into `$XDG_CACHE_HOME/openspec-delivery/<project>/trash/obsolete-<change_id>-<ts>-*` (same-filesystem move instead of destructive `rm -rf`, detaching linked Git worktrees cleanly via `git worktree remove` after moving untracked files out).
4. **7-Day TTL Pruning (`delivery-cli.mjs prune`):**
   - Add a `prune` subcommand with `--ttl-days 7` (default) and `--dry-run` that lists and expires both `changes/<change_id>/` and `trash/obsolete-*` directories older than 7 days past closeout/mtime.
   - Strictly protect any `<change_id>` with an active Git branch/worktree or unshipped status, and never touch the standalone config directory.
5. **Migration, Tests & Synchronized Docs:**
   - Support backward-compatible discovery/warnings when legacy `$RECORDS_ROOT/host-configs/` paths are passed.
   - Add positive and negative unit tests (path resolution across Linux/macOS/Windows, Windows permission/longpath/rename guards, active-change prune protection, config isolation, `--dry-run`).
   - Update `docs/openspec-workflow.md`, `docs/openspec-operator-runbook.md`, `skills/software-development/openspec-delivery/`, and `skills/autonomous-ai-agents/autonomous-implementation-review/`.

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
