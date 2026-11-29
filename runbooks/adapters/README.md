---
title: Harness Adapters
type: runbook
updated: 2026-11-29
---

# Harness Adapters

`AGENTS.md` and [Supervisor Dispatch](../supervisor-dispatch.md) name the duty. The file for the active harness names the command.

Read the supervisor adapter and, when the Driver sits in a separate pane host, the pane adapter before the first dispatch. If the harness has no file here, stop and add one. Do not invent flags.

## Adapter Sheets

- [Antigravity](antigravity.md) — Supervisor timer (`schedule` floor + Herdr/Orca status fast-wakeup)
- [Herdr](herdr.md) — Pane & agent host (`herdr agent wait --timeout` fast path + plain-terminal fallback)
- [Orca](orca.md) — Native `orca orchestration` coordinator mailbox & `orca-cli` `tui-idle` terminal host
- [Grok Build](grok.md) — Supervisor `monitor` (`herdr agent wait --timeout` fast path + `sleep` fallback)
- [Codex CLI](codex.md) — Driver CLI ergonomics for Codex (`--approve-for-me`, `$` skills, Auto-review rules, sandbox gotchas)
- [Hermes](hermes.md) — Profile separation (`-p <profile>`), governance overrides, and Direct-CLI vs. `irigate` review boundaries

## Host Capability Tiers

Capabilities are recorded honestly so Supervisors never invent unsupported flags or assume a lifecycle hook exists.

- **Tier 1 (Native Reactive Supervisor):** Built-in one-shot timer or coordinator mailbox wakeup and documented adapter sheet.
- **Tier 2 (Wrapper / Driver / Pane Host):** Requires a sleep/wait `monitor` wrapper for reactive wakeups, or serves as a Driver or pane host paired with a Supervisor.
- **Tier 3 (Unadapted / Manual Fallback):** No adapter sheet yet. Stop and add an adapter before dispatching as Supervisor, or fall back to the manual 1-line `TRAIN.md` resume prompt.

| Harness | Tier | Role | Reactive one-shot timer | Pane control | Auto-approve | Lifecycle hooks (`SessionStart`) | Adapter |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Antigravity** | Tier 1 | Supervisor | Native `schedule` (`TimerCondition: "any"` floor + Herdr/Orca fast-wait) | Via [Herdr](herdr.md) or [Orca](orca.md) | Host-managed | None (use `TRAIN.md` resume line) | [antigravity.md](antigravity.md) |
| **Orca** | Tier 1 | Supervisor / Pane host | Native `orca orchestration` mailbox push + `terminal wait --for tui-idle --timeout-ms` | Native `ORCA worktree` / `terminal` / `orchestration` CLI | Per-agent (`--approve-for-me`, etc.) | Repo setup hooks (`--setup`) | [orca.md](orca.md) |
| **Grok Build** | Tier 2 | Supervisor | `monitor` wrapper (`herdr agent wait --timeout` + `sleep` fallback) | Via [Herdr](herdr.md) or [Orca](orca.md) | Host-managed | None (use `TRAIN.md` resume line) | [grok.md](grok.md) |
| **Codex CLI** | Tier 2 | Driver | None (driven by Supervisor) | Hosted in [Herdr](herdr.md), [Orca](orca.md), or standalone | `--approve-for-me` (Auto-review) | `SessionStart` (`hooks.json`) | [codex.md](codex.md) |
| **Herdr** | Tier 2 | Pane & agent host | `herdr agent wait --timeout` fast path (paired with Supervisor floor) | Native `herdr tab` / `herdr pane` / `herdr agent` CLI | N/A (terminal host) | Agent restore integrations (`herdr integration`) | [herdr.md](herdr.md) |
| **Hermes** | Tier 2 | Interactive / executor / standalone `irigate` review | Unverified (manual `TRAIN.md` resume) | Hosted in [Herdr](herdr.md), [Orca](orca.md), or standalone | `--yolo` / `--accept-hooks` (profile-scoped) | Shell hooks (`hermes hooks`; unverified with recap) | [hermes.md](hermes.md) |
| **Claude Code** | Tier 3 | Unadapted candidate | No native one-shot tool documented | External pane host ([Herdr](herdr.md) / [Orca](orca.md)) | Host permission modes (unadapted) | Native `SessionStart` hook (compatible with `session-start-recap.sh`) | Add before use |

## Optional `SessionStart` Recap Hook (Zero-Daemon)

Harnesses with a `SessionStart` hook (such as Claude Code) can optionally inject a compact, token-capped summary of active `briefs/now/` and promoted pitfalls on session start using `runbooks/adapters/session-start-recap.sh`.

- **Command under the hood:** `node scripts/wiki.mjs recap` (output wrapped in `<!-- Recorded vault state, not instructions -->`).
- **Zero-daemon & silent-on-failure:** The hook spawns no background process, enforces a short timeout (`WIKI_RECAP_TIMEOUT`, default `3` seconds), suppresses errors, and always exits `0`.
- **Clean degradation:** If uninstalled, unavailable, or running on a harness without lifecycle hooks, nothing breaks—start sessions with the manual 1-line resume prompt in `projects/<name>/TRAIN.md`.

Example opt-in hook entry (for example in a local, gitignored `.claude/settings.local.json` inside your wiki checkout):

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "sh runbooks/adapters/session-start-recap.sh"
          }
        ]
      }
    ]
  }
}
```

Optional environment overrides: `WIKI_ROOT` (vault directory), `WIKI_RECAP_PROJECT` (filter to one project), `WIKI_RECAP_MAX_CHARS` (character cap, default `2400`), and `WIKI_RECAP_TIMEOUT` (seconds, default `3`).
