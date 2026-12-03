---
title: Observation — Probe login PATH and live ~/.ssh/agent.socket on remote SSH qualification hosts
type: brief
project: wiki
slug: ssh-login-path-and-live-agent-socket-probe
change_id: ssh-login-path-and-live-agent-socket-probe-01m8pz4w8sk1cdg7h3zry9zn89
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 48a89aa
receipt_sha256: none
summary: "Promoted remote SSH login PATH and live agent-socket probe into pitfalls #18 and supervisor-dispatch"
---

# Observation: Probe Login `PATH` (`~/.local/bin`, `/opt/homebrew/bin`) and Live `~/.ssh/agent.socket` on Remote SSH Hosts

## What Happened

During `#116` (`[[macos-native-skill-qualification-01m8fg1yy53ph8jweg2vj8zns5]]`):
1. `~/.ssh/agent-environment` pointed to a stale PID/socket (`No such file or directory`), while live `~/.ssh/agent.socket` worked immediately.
2. Non-interactive `ssh user@host '<cmd>'` skipped login/user `PATH` entries (`~/.local/bin`, `/opt/homebrew/bin`), initially misreporting `claude` (`2.1.332` at `~/.local/bin/claude`) as absent until `zsh -lic` and `~/.local/bin` were inspected.

## Suggested Rule

Before dispatching remote-host qualification `Driver`s (`runbooks/adapters/herdr.md` / `supervisor-dispatch.md`), verify live `SSH_AUTH_SOCK` (`agent-environment` with fallback to `~/.ssh/agent.socket` via `ssh-add -l`) and probe remote binaries via login shell (`zsh -lic` / `bash -lc`) plus `~/.local/bin` and `/opt/homebrew/bin`.
