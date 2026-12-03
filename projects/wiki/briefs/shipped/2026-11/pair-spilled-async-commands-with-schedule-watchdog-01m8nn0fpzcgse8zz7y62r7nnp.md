---
title: Observation — Always pair spilled-over async run_command turns with a high-priority schedule watchdog
type: brief
project: wiki
slug: pair-spilled-async-commands-with-schedule-watchdog
change_id: pair-spilled-async-commands-with-schedule-watchdog-01m8nn0fpzcgse8zz7y62r7nnp
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 0762c5924e4934d46412e623e69274905ef0dd64
receipt_sha256: none
summary: Promoted mandatory paired schedule watchdog rule for spilled async Supervisor commands into runbooks/adapters/antigravity.md
---

# Observation: Always Pair Spilled-Over Async `run_command` Turns with a High-Priority `schedule` Watchdog

## Context

During supervision of [[test-suite-in-process-speedup-and-hygiene-01m8ky0ahcn8q6yameqegxt4q2]], all 12 Driver wait cycles paired with `schedule` (`TimerCondition: "any"`) woke the Antigravity Supervisor session reliably via `MESSAGE_PRIORITY_HIGH`. However, two Supervisor-side diagnostic `run_command` calls (`WaitMsBeforeAsync: 10000`, invoked without `NotificationTimeoutSeconds` and without a paired `schedule` timer) spilled past the 10-second synchronous window into background tasks and were subsequently canceled with `priority=MESSAGE_PRIORITY_LOW`. Because `MESSAGE_PRIORITY_LOW` cancellation events do not trigger an automatic turn wakeup when no `schedule` watchdog is armed, the Supervisor session stalled silently until the operator checked in.

## Candidate Runbook Refinement (Requires Operator Promotion)

- In `runbooks/adapters/antigravity.md` and `runbooks/supervisor-dispatch.md`:
  1. Never end an Antigravity Supervisor turn with a backgrounded `run_command` unless a one-shot `schedule` (`MESSAGE_PRIORITY_HIGH`, `TimerCondition: "any"`) is armed in the same turn (and always set `NotificationTimeoutSeconds` on expected-to-terminate background `run_command` tasks).
  2. Delegate multi-second repository test or profiling runs to the Driver pane rather than running >10s diagnostic commands directly in the Supervisor turn.
