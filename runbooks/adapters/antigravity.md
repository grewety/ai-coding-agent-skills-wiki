---
title: Antigravity Adapter
type: runbook
updated: 2026-11-27
---

# Antigravity Adapter

Arm a one-shot `schedule` timer in the same turn as the launch or unblock.

- Proposal, freeze, one-packet review, or PR checks: 180–240 seconds.
- Multi-packet review, implementation, or a PR fix: 300–360 seconds.

On wakeup, read the pane with [[runbooks/adapters/herdr]] when the Driver is a Herdr pane, then arm the next timer or stop. A local security scan of `main` uses the host's Aikido path scan before a security finding is escalated.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor |
| Reactive timer | Native one-shot `schedule` |
| Pane control | Via [[runbooks/adapters/herdr]] |
