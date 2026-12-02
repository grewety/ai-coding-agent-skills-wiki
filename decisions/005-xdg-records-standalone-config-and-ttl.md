---
title: ADR 005 — XDG Verification Records, Standalone Project Config, and 7-Day TTL
type: decision
status: accepted
updated: 2026-11-29
---

# ADR 005: XDG Verification Records, Standalone Project Config, and 7-Day TTL

## Context

Previously, all runtime verification artifacts, durable reviewer host configurations (`host-configs/*.json`), and temporary linked worktrees (`worktrees/`) were co-located in a single flat `$RECORDS_ROOT` directory outside the target repository. Over normal release-train operation, this caused three operational problems:

1. **Unbounded flat-directory bloat:** Hundreds of timestamped run directories accumulated without any retention limit, growing to multiple gigabytes and making inspection or cleanup hazardous.
2. **Mixed lifecycles (config coupled to ephemeral records):** Durable operator-owned configuration (`host.json`, reviewer profiles) lived inside the same directory tree as disposable verification artifacts and scratch worktrees, preventing safe automated pruning or directory wipes.
3. **Ad-hoc external path & OS friction:** Keeping records in an unstandardized home subdirectory (`~/verification-records/<project>`) drifted from cross-platform CLI conventions across Linux, macOS, and Windows (`XDG_*` and `%APPDATA%`/`%LOCALAPPDATA%`).

Verification records still **must** remain outside the target Git working tree so implementer workers cannot modify their own evidence, `git clean` cannot erase approvals or receipts, and linked worktrees share one stable custody boundary.

## Decision

Separate runtime delivery artifacts by lifecycle across **Linux, macOS, and Windows** with deterministic override precedence (`explicit CLI flag` → `OPENSPEC_DELIVERY_*` env → explicit `XDG_*` env → OS default) and enforce a bounded post-ship retention window:

| Concern | Linux & macOS (`darwin` CLI-safe default) | Windows (`win32`) | Lifecycle / TTL |
| :--- | :--- | :--- | :--- |
| **Standalone Project Config** (`host-configs/*.json`, reviewer profiles) | `$XDG_CONFIG_HOME/openspec-delivery/<project>/` (default `~/.config/openspec-delivery/<project>/`, `0700`/`0600`) | `%APPDATA%\openspec-delivery\<project>\` (fallback under `%USERPROFILE%` roaming profile) | **Permanent** — operator-owned, never pruned |
| **Verification Records** (approvals, gate bundles, review packets/receipts, handover JSONs, spend ledger) | `$XDG_STATE_HOME/openspec-delivery/<project>/changes/<change_id>/` (default `~/.local/state/openspec-delivery/<project>/changes/<change_id>/`) | `%LOCALAPPDATA%\openspec-delivery\<project>\state\changes\<change_id>\` (fallback under `%USERPROFILE%` local profile) | **Active:** never pruned · **Shipped:** **7-day TTL** for recovery, then prune |
| **Scratch / Linked Worktrees** | `$XDG_CACHE_HOME/openspec-delivery/<project>/worktrees/` (default `~/.cache/openspec-delivery/<project>/worktrees/`) | `%LOCALAPPDATA%\openspec-delivery\<project>\cache\worktrees\` (fallback under `%USERPROFILE%` local profile) | **Active change only** — removed on `finish` / `brief-ship` |

### Rules

1. **Config is strictly standalone:** Project and reviewer configurations never live inside `$RECORDS_ROOT` or any ephemeral state/cache directory. Operators and tools can prune or wipe verification records at any time with zero risk to `host.json` or reviewer profiles.
2. **macOS CLI-safe XDG default:** On `darwin`, default to `~/.config`, `~/.local/state`, and `~/.cache` (honoring `XDG_*` when set) rather than `~/Library/Application Support`, avoiding space-containing paths that break unquoted child CLI invocations across agent harnesses.
3. **Windows NTFS permissions, long paths, and watcher-safe renames:**
   - On Linux and macOS, enforce `0700`/`0600` POSIX mode bits (`stat.mode & 0o077`). On Windows (`win32`), where `chmod` mode bits are no-ops, verify paths resolve inside the current user's profile (`%USERPROFILE%`, `%APPDATA%`, `%LOCALAPPDATA%`) rather than failing on POSIX bits, and refuse UNC/public roots unless explicitly pinned.
   - Verify `git config core.longpaths=true` on Windows during `doctor` and worktree creation so `<slug>-<26-char-ulid>` paths under `%LOCALAPPDATA%` never fail the 260-character Win32 limit.
   - Use bounded `EPERM`/`EBUSY`/`EACCES` retry on atomic file renames on Windows so active file watchers (such as Obsidian or Windows Defender) do not abort state updates.
4. **Per-change sharding:** Verification records are grouped under `changes/<change_id>/` (matching the invariant `<slug>-<ulid>` identity from [ADR 004](004-dataview-directory-lanes.md)) rather than flat timestamped siblings, so shipping and pruning operate on one deterministic directory per change.
5. **7-day post-ship TTL:**
   - Any change currently in `briefs/now/` or attached to an active Git worktree/branch is **protected** and never pruned.
   - Shipped/closed changes remain on disk for **7 days** after `shipped_date` to support post-release recovery and forensic checks, after which they are eligible for pruning.
   - Permanent auditability stays in Git history, GitHub PR/CI records, and the shipped wiki brief (`shipped_commit`, `prs`, `receipt_sha256`).
6. **Backward-compatible rollout:** Existing `_meta/local.md` overrides (`$RECORDS_ROOT`, pinned `host.json` paths) remain supported during migration so in-flight changes are never disrupted. Implementation of cross-platform defaults, standalone config discovery, and a `prune` CLI subcommand is tracked in [[xdg-records-standalone-config-and-ttl-01m8hz8x0zx2x4a0e427gpshs4]].

## Consequences

- Verification records remain outside worker-writable Git worktrees, preserving the evidence custody boundary.
- Disk usage stays bounded without manual housekeeping, while 7 days of local recovery artifacts remain available after every release.
- Standalone XDG config paths cleanly support backups, strict `0700`/`0600` permissions, and multi-project reuse without coupling to ephemeral runs.
