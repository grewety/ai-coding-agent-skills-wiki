---
title: Grok Build Adapter
type: runbook
updated: 2026-11-27
---

# Grok Build Adapter

Grok Build has no one-shot `schedule` tool. `scheduler_create` repeats on an interval and skips a run when the previous one is still going, so it is the wrong tool for this chain.

1. In the same turn as the launch or unblock, start a `monitor` whose script sleeps for the interval and then prints one line: `ACTION_REQUIRED: driver check`.
   - Proposal, freeze, one-packet review, or PR checks: 180–240 seconds.
   - Multi-packet review, implementation, or a PR fix: 300–360 seconds.
2. When that line arrives, read the Driver pane, run `node scripts/wiki.mjs reconcile`, and either stop or start the next sleep monitor.
3. Kill the monitor on a governance stop or on terminal completion. Do not leave the sleeper running.
4. Read a Herdr pane with [[runbooks/adapters/herdr]]. Do not pass Herdr flags to a Grok tool.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor |
| Reactive timer | Sleep `monitor` script (`ACTION_REQUIRED: driver check`) |
| Pane control | Via [[runbooks/adapters/herdr]] |
