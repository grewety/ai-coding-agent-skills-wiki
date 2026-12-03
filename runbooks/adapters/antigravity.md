---
title: Antigravity Adapter
type: runbook
updated: 2026-11-29
---

# Antigravity Adapter

Arm the proven one-shot `schedule` timeout floor in the same turn as every launch or unblock, and pair it with a background native status waiter when [Herdr](herdr.md) or [Orca](orca.md) supports the Driver:

- **Timeout floor (`schedule`):**
  - Proposal, freeze, one-packet review, or PR checks: `180–240` seconds.
  - Multi-packet review, implementation, or a PR fix: `300–360` seconds.
- **Fast-wakeup accelerator (when supported):**
  - When `herdr agent get <pane_id>` confirms a supported foreground Driver in [Herdr](herdr.md) (or the Driver runs in a supported TUI terminal in [Orca](orca.md)), also launch `herdr agent wait <pane_id> --timeout <180000..360000>` (or `ORCA terminal wait --terminal <handle> --for tui-idle --timeout-ms <180000..360000> --json`) as a background `run_command` task (`WaitMsBeforeAsync: 1000`) and set `TimerCondition: "any"` on `schedule`.
  - If the Driver settles or blocks early, the background waiter exits in `< 1s`, wakes Antigravity immediately, and auto-cancels the remaining `schedule` timer. If the Driver is an unsupported plain-terminal CLI or screen detection misses a transition, the `180–360s` `schedule` floor fires reliably with zero regression.

On wakeup, read `$RECORDS_ROOT/<change_id>/driver-handover.json` first via `read_file` per [Supervisor Dispatch](../supervisor-dispatch.md#6-driver-handover-file-contract). Fall back to [Herdr](herdr.md) (`herdr pane read` / `herdr agent explain`) or [Orca](orca.md) (`ORCA terminal read --screen --json`) when the handover file is absent, malformed, or stale, then re-arm or stop. When relaying an operator decision, write `supervisor-decision.json` atomically before sending the 1-line trigger. A local security scan of `main` uses the host's Aikido path scan before a security finding is escalated.

Whenever a Supervisor `run_command` spills past `WaitMsBeforeAsync` into the background, arm a paired high-priority `schedule` watchdog with `TimerCondition: "any"` in the same turn before ending it. Set `NotificationTimeoutSeconds` for expected-to-terminate background commands; delegate multi-second tests and profiling to the Driver when practical.

## Memory Scope and Isolation

Antigravity (`agy`) stores Artifacts, `scratch/`, and `transcript.jsonl` under `<appDataDir>/brain/<conversation-id>/`; this is strictly single-conversation and invisible to later `agy` sessions and other harnesses. Durable customization uses `/learn` with human artifact approval into Workspace scope (`<repo>/AGENTS.md`, `GEMINI.md`, `.agents/{rules,skills}/`) or Global scope (`~/.gemini/GEMINI.md`, `~/.gemini/config/{rules,skills}/`).

`~/.gemini/config/mcp_config.json` is global across all `agy` workspaces: never mount a flat un-isolated memory server there. Put per-repo Hindsight Single-Bank endpoints (`<hindsight-origin>/mcp/<repo-slug>/`) in a gitignored workspace plugin (`.agents/plugins/local-memory/mcp_config.json`), tools-only with no per-turn auto-capture hooks. Reserve the Multi-Bank root `<hindsight-origin>/mcp/` with `X-Bank-Id: wiki-shared` for the operational wiki workspace. Concrete URLs, `HINDSIGHT_API_KEY`, and plugin configuration belong in gitignored host-local config or `_meta/local.md`; never ingest `_meta/local.md` into any memory bank. Apply the role exclusions in [[runbooks/adapters/README]].

## AGY Driver

Launch in the change worktree with the required writable directories, for example `agy --mode auto --add-dir <records-dir> --add-dir <repo-dir> -i`. Monitor `driver-handover.json` with the Supervisor's `180–360s` `schedule` timeout floor; `herdr agent wait` prompt idle alone is not completion because AGY background tasks can outlive a turn.

For cross-provider independence, pair an `agy` Driver (`google`) with a `grok` reviewer (`xai`) configured with `proofLevel: "receipt-only"`, `packetConcurrency: 3`, and `maxBudgetUsd: 1.0`. With `costControl: "external-bound-required"`, the ledger retains `maxBudgetUsd × packets`; size the packet count within the project's `30 USD` automatic cap.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor / Driver (`agy` CLI) |
| Reactive timer | Native one-shot `schedule` (`TimerCondition: "any"` floor + background Herdr/Orca status fast-wait) |
| Pane control | Via [Herdr](herdr.md) or [Orca](orca.md) |
