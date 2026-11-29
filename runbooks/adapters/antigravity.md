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

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor |
| Reactive timer | Native one-shot `schedule` (`TimerCondition: "any"` floor + background Herdr/Orca status fast-wait) |
| Pane control | Via [Herdr](herdr.md) or [Orca](orca.md) |
