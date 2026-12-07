---
title: Change Brief — Supervisor Session-Size Monitor and New-Visible-Pane Rotation Helper
type: brief
project: wiki
slug: supervisor-context-monitor-and-visible-pane-rotation
change_id: supervisor-context-monitor-and-visible-pane-rotation-01m993j50kkp7r0t217gvq5gxv
github_issue: null
lane: shipped
status: shipped
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs, runbooks/adapters/antigravity.md
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: cc391dff05a1c319b97460f3d7b2d95893889a97
receipt_sha256: none
summary: "Added scripts/session-rotation.mjs (check/rotate) with visible-pane verification, zero-touch YOLO agy launch, and unit tests"
---

# Change Brief: Supervisor Session-Size Monitor and New-Visible-Pane Rotation Helper

## Goal

Automate live Supervisor session-size monitoring and deterministic **new-visible-pane rotation** (`scripts/session-rotation.mjs`) so a Wave-Train Supervisor never silently bloats, compacts repeatedly, or hides its successor in a background session — automatically detecting when session context hits `>= 65%` (or compacts) and handing off cleanly to a fresh 0%-context Supervisor running inside a **new visible Orca/Herdr pane**.

## Problem Statement

Observed during Waves 10–13:
- A long-running Supervisor session grew large enough to trigger context compaction mid-train instead of rotating proactively at a clean checkpoint.
- Earlier background rotation attempts (`ConversationService/CreateConversation`) created invisible background conversations instead of a new visible Orca/Herdr terminal pane where the operator can watch progress and respond to Decision Cards directly.

## Scope

1. Implement `scripts/session-rotation.mjs` with two deterministic subcommands:
   - `check`: inspects the active Supervisor session's local transcript/size telemetry (e.g. `transcript.jsonl` byte/line count, compaction-event markers, or explicit `--used-pct` / `--transcript <path>`) and emits a compact JSON verdict (`ok`, `rotate_recommended`, `rotate_required`, reason, threshold, measured size).
   - `rotate`: executes the fail-closed visible-pane rotation sequence:
     1. Verifies clean primary checkouts and pause-file absence,
     2. Generates deterministic `handover.md`, `rotation-prompt.md`, and `<= 500`-char `--pointer` outside Git under `$RECORDS_ROOT/waves/<wave>/`,
     3. Opens a **new visible pane** via the active adapter (`orca terminal split` or `orca terminal create --focus` + `orca terminal set-pane-title` / `herdr pane split`), launches a fresh 0%-context foreground agent CLI inside that new pane (never `--resume`, `--continue`, `/compact`, or hidden background APIs; when zero-touch / Wave-Train mode is enabled, **always** pass the CLI's YOLO mode flag: `agy --dangerously-skip-permissions`, `codex --dangerously-bypass-approvals-and-sandbox`, or `claude --dangerously-skip-permissions`), and submits the pointer with `-i` / positional prompt or `--wait-submit`,
     4. Reads back the new visible pane (`orca terminal read --screen`) to verify active turn startup **before** signaling safe predecessor retirement.
2. Add deterministic unit tests in `scripts/session-rotation.test.mjs` with mocked transcript files and mocked Orca/Herdr CLI subprocesses covering:
   - Threshold detection (`< 65%` ok, `>= 65%` rotate, post-compaction rotate),
   - Fail-closed behavior when new-pane turn-start verification fails (keeps predecessor alive),
   - Refusal to call hidden background conversation APIs,
   - Zero-touch Supervisor launches automatically include the CLI's YOLO flag (`agy --dangerously-skip-permissions`, `codex --dangerously-bypass-approvals-and-sandbox`, `claude --dangerously-skip-permissions`).
3. Update `runbooks/adapters/antigravity.md` to document the visible-pane foreground rotation contract and explicitly forbid hidden background rotation when Orca/Herdr is active.

## Hard Invariants

- Never launches hidden background sessions when Orca/Herdr is active — successor MUST run in a new visible pane.
- When launching a Supervisor in zero-touch / Wave-Train mode, ALWAYS include the CLI's YOLO mode flag (`agy --dangerously-skip-permissions`, `codex --dangerously-bypass-approvals-and-sandbox`, or `claude --dangerously-skip-permissions`).
- Never retires the predecessor before verifying live turn startup in the new visible pane.
- Never commits machine-local absolute paths, transcript paths, or `$RECORDS_ROOT` values to Git (`wiki-check --strict` passes).

## Non-Goals

- Modifying Orca or Antigravity binaries.

## Done Looks Like

- `node scripts/session-rotation.mjs check --json` accurately flags session size / compaction rotation thresholds.
- `node scripts/session-rotation.mjs rotate --dry-run` and mocked execution tests pass cleanly under `node --test scripts/session-rotation.test.mjs` and `node scripts/wiki-check.mjs --strict`.
