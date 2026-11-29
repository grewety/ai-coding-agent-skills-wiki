---
title: Herdr Adapter
type: runbook
updated: 2026-11-28
---

# Herdr Adapter

Pane host for a Driver session. Pair it with the Supervisor harness adapter.

1. `herdr pane run <pane_id> '<cmd>'` takes a positional pane id and no `--` before the command.
2. Wait `sleep 1` after `herdr tab create`. Source the SSH agent environment from `_meta/local.md` and any env-secret file with `set -a; source …; set +a`. Inside double quotes, escape a skill command as `\$openspec-...`, and put `--` before the prompt. Then run `herdr pane read <pane_id>` and confirm the TUI launched.
3. Once the change worktree exists, launch execution and `finish` in a fresh tab rooted in that worktree, with the records root and the repo root added as extra directories. Close idle tabs from completed phases.
4. On each wakeup, read `$RECORDS_ROOT/<change_id>/driver-handover.json` first per [Supervisor Dispatch](../supervisor-dispatch.md#6-driver-handover-file-contract). Fall back to `herdr pane read <pane_id>` only when the handover file is missing, malformed, or `updated_at` is stale (or to verify pane liveness). Always cross-check `git --no-optional-locks -C "$WT" status -sb` and `gh pr view`.
5. When relaying an operator decision, write `$RECORDS_ROOT/<change_id>/supervisor-decision.json` atomically and send only a 1-line trigger (`< 900` chars) via `herdr pane send-text` + `herdr pane send-keys <pane_id> enter` to avoid bracketed-paste Enter swallowing; confirm `• Working` via `herdr pane read <pane_id>`.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Pane host |
| Reactive timer | None (paired with Supervisor adapter) |
| Pane control | Native `herdr tab` / `herdr pane` CLI |
