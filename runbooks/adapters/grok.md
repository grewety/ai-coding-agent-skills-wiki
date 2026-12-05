---
title: Grok Build Adapter
type: runbook
updated: 2026-12-05
---

# Grok Build Adapter

Grok Build has no one-shot `schedule` tool. `scheduler_create` repeats on an interval and skips a run when the previous one is still going, so it is the wrong tool for this chain.

1. In the same turn as the launch or unblock, start a `monitor` whose script uses [Herdr](herdr.md) `herdr agent wait --timeout` (POSIX) or `hc wait` (Windows Herdr Core) as a fast-wakeup accelerator when the Driver is a recognized foreground Herdr agent, falling back to `sleep` / `Start-Sleep -Seconds` for plain-terminal / unsupported Drivers, and then prints `ACTION_REQUIRED: driver check`:
   - Proposal, freeze, one-packet review, or PR checks: `180–240` seconds (`180000–240000` ms).
   - Multi-packet review, implementation, or a PR fix: `300–360` seconds (`300000–360000` ms).
   ```sh
   if herdr agent get <pane_id> >/dev/null 2>&1; then
     herdr agent wait <pane_id> --timeout 240000 >/dev/null 2>&1 || true
   else
     sleep 240
   fi
   echo "ACTION_REQUIRED: driver check"
   ```
   On native Windows PowerShell 7+ (`pwsh`), use `Start-Sleep -Seconds 240; Write-Output 'ACTION_REQUIRED: driver check'` (or bounded `hc wait` when explicitly verified for Herdr Core).
   (Skip the `herdr agent wait` branch and use `sleep` / `Start-Sleep` directly if the Driver is `agy` or `grok` running detached background tasks.)
2. When `ACTION_REQUIRED: driver check` arrives, read `$RECORDS_ROOT/<change_id>/driver-handover.json` first (falling back to [Herdr](herdr.md) `herdr pane read`), run `node scripts/wiki.mjs reconcile`, and either stop or start the next monitor.
3. Kill the monitor on a governance stop or on terminal completion. Do not leave the waiter/sleeper running.
4. Control panes with [Herdr](herdr.md) or [Orca](orca.md). Do not pass Herdr or Orca flags to a Grok tool.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor |
| Reactive timer | `monitor` wrapper (`herdr agent wait --timeout` fast path + `sleep` fallback → `ACTION_REQUIRED: driver check`) |
| Pane control | Via [Herdr](herdr.md) or [Orca](orca.md) |
