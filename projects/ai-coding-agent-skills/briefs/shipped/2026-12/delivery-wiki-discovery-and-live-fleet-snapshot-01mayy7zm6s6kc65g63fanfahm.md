---
title: Change Brief — Cross-platform delivery-wiki fleet-status CLI (zero-cache discovery and derived train snapshot)
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-discovery-and-live-fleet-snapshot
change_id: delivery-wiki-discovery-and-live-fleet-snapshot-01mayy7zm6s6kc65g63fanfahm
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1173
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/release-train-supervisor/scripts/, packages/delivery-wiki-cli/, tests/
scope_specs: release-train-supervision
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
priority: 12
depends_on: none
prs: "1174, 1175"
shipped_commit: e1855e75
review_gates_required: none
receipt_sha256: none
summary: Added cross-platform read-only delivery-wiki fleet-status CLI (zero-cache vault discovery, optional local records_root, lane counts, derived train bounds, rolling budgets) in PRs 1174 and 1175
next_action: none
worktree_head: 5a6b478d6cf7113b9ed7340dcc831b110d74a0d8
updated: 2026-12-28
---

# Change Brief: Cross-platform `delivery-wiki fleet-status` CLI (zero-cache discovery and derived train snapshot)

## Goal

Add the **simplest, most robust, Windows/WSL2/macOS-interoperable** read-only command to `@grewety/delivery-wiki` (`delivery-wiki fleet-status --json`)—written in pure Node ESM with **zero shell calls, zero `git`/`gh`/PowerShell subprocesses, zero central registry, and zero disk cache**:
1. Discovers delivery wikis dynamically via user-provided `--root <dir>...`, `--filter <glob>` (default `*-delivery-wiki`), and `--max-depth <n>` (default `3`), or snapshots explicit `--vault <dir>...` paths directly—treating every vault strictly as **untrusted data** (never executing a vault's own `scripts/wiki.mjs`).
2. Reads an optional structured `records_root` field per project in `_meta/local.md` (pure YAML frontmatter, backward-compatible when omitted).
3. Returns one live, versioned JSON snapshot (`wikis[] -> projects[]`) with pending briefs per lane (`now`, `next`, `later`, `parked`, `contributed`), inbox/intake counts, **derived** Wave-Train bounds/state (`grant.json` + extension ledger + verified claims + `runner.lock` + `wave-train.pause`), and rolling budgets (`budget-status` ledgers).

Architecture reviewed independently with Claude Code (`claude-opus-5-6`, high) and Codex (`gpt-6.3-astra`, high); primary consumer is `forgegod/herdr-openspec-delivery-radar` across Windows, WSL2, Linux, and macOS.

## Problem Context (Sanitized)

- Today there is no fast, read-only, cross-platform CLI that discovers delivery wikis by naming schema and returns live lane, inbox, wave-budget, and rolling-budget status in one batched JSON response:
  - Running a discovered vault's own `scripts/wiki.mjs` turns a matching directory name into arbitrary code execution and fails on mixed vault versions.
  - Existing vault commands (`reconcile`, `view`, `privateRecordsRoot`) spawn `git` and Windows PowerShell ACL checks, making multi-vault polling slow—especially on Windows/WSL2 DrvFs.
  - `_meta/local.md` stores `projects:` in YAML frontmatter, but per-project `$RECORDS_ROOT` paths currently live only in Markdown prose.
  - Authoritative Wave-Train bounds already live in `grant.json`, the extension ledger (`wave-train-extensions.mjs`), verified claim files, `runner.lock` / `state.json`, and `wave-train.pause`—deriving status from them avoids creating a second bounds document that could drift.

## Scope

### 1. Optional Structured `records_root` in `_meta/local.md`
- Extend the `_meta/local.md` `projects:` binding schema (`scaffold-paths.mjs` / `project-add`) to accept an optional `records_root` absolute path per project entry (backward-compatible when omitted; stays gitignored).
- When `records_root` is omitted, fall back cleanly to standard ADR 005 host defaults (`$XDG_STATE_HOME/openspec-delivery/<project>` on POSIX, `%LOCALAPPDATA%\openspec-delivery\<project>\state` on Windows), emitting `null` + diagnostic reason when unreadable.

### 2. Single Pure-Node `delivery-wiki fleet-status` Command (Windows / WSL2 / macOS)

```sh
delivery-wiki fleet-status \
  [--root <dir>...] [--filter '*-delivery-wiki'] [--max-depth 3] \
  [--vault <dir>...] [--now <iso>] --json
```

- **Pure Node `fs` discovery (zero `find` / `sh` / `pwsh`):**
  - Walk each `--root` with `fs.readdir(..., { withFileTypes: true })` up to `--max-depth`.
  - Match directory/symlink names against `--filter` **before** `fs.realpathSync` so symlinked aliases (e.g. `*-delivery-wiki -> *-wiki`) match reliably.
  - Accept matching symlinks/junctions, deduplicate by canonical realpath (case-normalized on `win32`), keep the display alias, and **never recursively descend through symlinks** (cycle-safe).
  - Prune `.git`, `node_modules`, `.worktrees`, and caches; stop descending inside matched vaults.
  - Validate vault shape strictly as **untrusted data** (`projects/` directory + `scripts/wiki.mjs` file presence; never `import()` or execute vault code). Report inaccessible roots or unsupported vaults in `diagnostics[]`.
- **Fast-path, subprocess-free snapshot:**
  - Single batched Node process covering all discovered and/or `--vault` paths, with per-vault error isolation.
  - **Zero `git`, `gh`, `openspec`, `reconcile`, or Windows PowerShell ACL subprocesses** on this non-authoritative display path:
    - Count eligible `.md` files in `projects/<project>/briefs/{now,next,later,parked,contributed}/` via `readdir`.
    - Count pending inbox/intake files in `<vault>/incoming/` and `$RECORDS_ROOT/inbox/` (or `null` when unavailable).
    - Read bounded small JSON records from `$RECORDS_ROOT` (`grant.json`, extension ledger, verified wave claims, `runner.lock`, wave `state.json`, pause markers, and budget ledger).
  - Versioned JSON output (`schema_version: 1`, `observed_at_ms`, `wikis[] -> projects[]`):
    - `briefs`: `{ now, next, later, parked, contributed }`
    - `inbox`: `{ incoming, pending, held }` or `null`
    - `train`: `{ state, paused, wave, max_waves, waves_remaining, deadline_ms, reason }` or `null`
    - `budget`: `{ paused, daily_usd, weekly_usd, signals }` or `null`
    - `diagnostics`: structured warning/error entries per vault and project.
  - **`null` strictly means unavailable/unknown (with `reason`), never `0`.**
  - Explicitly non-authoritative display telemetry (never used as claim, merge, or governance proof).

### 3. Derived Wave-Train Bounds & `session-rotation.mjs` Alignment
- Compute `max_waves`, `waves_remaining = effective max_waves - consumed claims`, and `deadline_ms = min(expires_at_ms, effective wall deadline)` live from `grant.json` + `wave-train-extensions.mjs` + verified claim files (zero duplicate state file).
- Keep `paused` as a separate boolean (checking both `wave-train.pause` and `grant.pause_file`) alongside `state`: `running` (lock held + alive PID via `process.kill(pid, 0)`), `crashed` (lock held + dead PID), `held` (open claim, no lock), `ready` (valid grant, no open claim/lock), `ended` (expired or wave-exhausted), `idle` (no grant), or `unverified` (prompt-driven without grant/lock or unreadable evidence).
- Update `session-rotation.mjs` to derive `deadline` and `waves_remaining` from `grant.json` + extensions automatically when a grant is present (falling back to explicit CLI flags only when no grant exists).

### 4. Tests & Packaging Sync
- Add deterministic offline cross-platform tests (tested on Linux, macOS, and Windows CI shards) covering symlink/junction alias matching + realpath dedup, symlink-loop refusal, pruning, untrusted-vault non-execution, multi-project vaults, `null`-vs-`0` handling, derived bounds across grants + extensions + claims, all train states, and `session-rotation.mjs` grant derivation.
- Sync `@grewety/delivery-wiki`, `wiki-delivery-sync`, `release-train-supervisor`, and `openspec/specs/release-train-supervision/spec.md`.

## Hard Invariants

1. **Zero arbitrary code execution:** never execute or dynamically import anything inside a discovered vault.
2. **Pure Node cross-OS fast path:** zero `git`, `gh`, `openspec`, `sh`, `find`, or PowerShell subprocesses in `fleet-status`.
3. **Zero disk counting cache and zero central wiki registry file:** all counts and bounds are computed live.
4. **Single authority for Wave-Train bounds:** derived strictly from `grant.json` + extension ledger + verified claims; snapshot output is never accepted as governance authority.
5. **`null` means unavailable, never `0`**—unreadable paths, missing `$RECORDS_ROOT`, or missing grants emit `null` plus a diagnostic.

## Non-Goals

- Adding a central cross-wiki registry file, disk counting cache, or new duplicate Wave-Train state/heartbeat file.
- Changing `wave-train.pause` immediate-abort semantics or adding UI mutation/drain commands in this brief (kept separate so v1 ships purely read-only and low-risk).
- Building the `herdr-app` sidebar UI (tracked in `projects/herdr-openspec-delivery-radar/briefs/`).

## Done Looks Like

- `delivery-wiki fleet-status --root ... --json` and `--vault ... --json` run cleanly and identically on Windows, WSL2, Linux, and macOS in a single fast pure-Node process, safely discover symlinked/multi-project vaults without executing vault code, derive live Wave-Train bounds/state and rolling budgets with `null`-safe diagnostics, and pass full Linux/macOS/Windows CI and `check-candidate.mjs` verification.
