---
title: Herdr Adapter
type: runbook
updated: 2026-11-27
---

# Herdr Adapter

Pane host for a Driver session. Pair it with the Supervisor harness adapter.

1. `herdr pane run <pane_id> '<cmd>'` takes a positional pane id and no `--` before the command.
2. Wait `sleep 1` after `herdr tab create`. Source the SSH agent environment from `_meta/local.md` and any env-secret file with `set -a; source …; set +a`. Inside double quotes, escape a skill command as `\$openspec-...`, and put `--` before the prompt. Then run `herdr pane read <pane_id>` and confirm the TUI launched.
3. Once the change worktree exists, launch execution and `finish` in a fresh tab rooted in that worktree, with the records root and the repo root added as extra directories. Close idle tabs from completed phases.
4. On each wakeup, `herdr pane read <pane_id>`, then `git --no-optional-locks -C "$WT" status -sb` and `gh pr view`.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Pane host |
| Reactive timer | None (paired with Supervisor adapter) |
| Pane control | Native `herdr tab` / `herdr pane` CLI |
