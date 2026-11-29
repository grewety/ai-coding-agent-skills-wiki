---
title: Antigravity Adapter
type: runbook
updated: 2026-11-28
---

# Antigravity Adapter

Arm a one-shot `schedule` timer in the same turn as the launch or unblock.

- Proposal, freeze, one-packet review, or PR checks: 180–240 seconds.
- Multi-packet review, implementation, or a PR fix: 300–360 seconds.

On wakeup, read `$RECORDS_ROOT/<change_id>/driver-handover.json` first via `read_file` per [Supervisor Dispatch](../supervisor-dispatch.md#6-driver-handover-file-contract). Fall back to `herdr pane read` via [Herdr](herdr.md) only when the handover file is absent, malformed, or stale, then arm the next timer or stop. When relaying an operator decision, write `supervisor-decision.json` atomically before sending the 1-line pane trigger. A local security scan of `main` uses the host's Aikido path scan before a security finding is escalated.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor |
| Reactive timer | Native one-shot `schedule` |
| Pane control | Via [Herdr](herdr.md) |
