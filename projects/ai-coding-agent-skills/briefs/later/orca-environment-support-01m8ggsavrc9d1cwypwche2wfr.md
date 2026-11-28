---
title: Change Brief — Orca Environment Support for Delivery Skills
type: brief
project: ai-coding-agent-skills
slug: orca-environment-support
change_id: orca-environment-support-01m8ggsavrc9d1cwypwche2wfr
github_issue: null
lane: later
status: brief
updated: 2026-11-28
---

# Change Brief — Orca Environment Support for Delivery Skills

## Goal

Let operators explicitly select Orca as an alternative to Herdr for terminal-based OpenSpec Driver supervision. Qualify one end-to-end route for Codex in an Orca-managed WSL2 terminal. If the installed Orca build or host cannot prove the required capabilities, offer read-only inspection and keep dispatch on an explicitly selected, already qualified route.

## Scope

1. **Resolve the execution context.** Follow Orca's installed CLI guide and resolve the executable once for the current host. In managed WSL, honor `ORCA_CLI_COMMAND` and avoid a bare Linux `orca` lookup that could select the screen reader. Verify the connected runtime, worktree, terminal handle, pane and native client session. Check the effective client executable, version and profile when these affect the route. Treat environment variables as discovery hints and keep credentials, launch metadata and private request contents out of diagnostics.
2. **Support bound Driver operations.** Document and qualify read-only inventory, authorized launch or resume, literal request submission, status and recovery through the existing `release-train-supervisor` adapter contract. Distinguish a launch receipt or accepted input from native evidence that the intended session received the exact request and entered the intended phase. Use supported request IDs and readback to reconcile ambiguous submissions. On a stale handle or runtime change, rediscover and verify the same Driver ownership before sending anything.
3. **Verify monitoring and human input independently.** Qualify one-shot monitoring that returns control to the same Supervisor, can be read back and retired, and is rearmed while work is in flight. Bind it to the change, Driver, phase and request. Observe working, approval waiting and completion through supported Orca interfaces and correlate them with native session and repository evidence. Demonstrate approval and denial on the same native session. A pane state, hook acknowledgment or idle wait alone supplies neither proof of phase acceptance nor a qualified wake-up mechanism.
4. **Map the worker boundary.** Evaluate an Orca same-session interaction surface for `autonomous-implementation-review` against its existing native process, read-only and identity requirements. Keep the Direct-CLI worker route available from Orca. Any Orca worker interaction or fallback capability needs its own qualification before the docs advertise it. Update the affected skill references and operator docs together with the supported route.

## Hard Invariants

- An Orca or Herdr environment variable, a visible tab title and an installed hook are discovery evidence only. Adapter selection is explicit. Missing or ambiguous bindings block sends and never trigger an implicit Herdr fallback or a duplicate Driver.
- Preserve exact phase grants, native approvals, sandbox and reviewer restrictions, scope, budgets and deadlines. Native OpenSpec `tasks.md` remains the sole mutable task authority.
- Consume supported Orca interfaces. Treat the hook receiver and its WSL-to-Windows transport as upstream dependencies. Never rely on a local hook edit surviving a new pane launch. Test a normal launch and report degraded or stale observations without converting them into permissions or task completion.

## Non-Goals

- Installing, patching or troubleshooting vendor hook scripts, changing hook trust or approvals, or replacing Herdr.
- Adding a mandatory multiplexer, changing existing Direct-CLI worker execution, or claiming support for unqualified clients, native hosts, Orca Chat, or remote hosts.

## Done Looks Like

- Fixtures cover host and CLI resolution, both integrations installed, stale or conflicting identities, nonzero/rejected or ambiguous sends, and duplicate prevention. They prove a missing monitor or native approval surface blocks the corresponding live action.
- A bounded pilot on a pinned Orca, WSL and Codex combination verifies a fresh terminal launch, exact request acceptance, working and waiting, same-session approval and denial, wake-up and rearm, completion, and recovery from stale or lost transport evidence. Record native, Orca runtime and UI observations according to what each establishes. Verify existing Herdr and Direct-CLI behavior through their current checks.

## Evidence and starting points

- A local audit on Orca 1.4.251 and Codex CLI 0.172.0 in WSL2 correlated real lifecycle events with the native session and pane. Orca showed `Working` and `Needs attention` for the live pane and `Done` after a disposable turn. Windows curl fallback could deliver real hooks, while an isolated stalled fallback exceeded Codex's Interrupt budget. A fresh pane regenerated the managed sender. These are host observations to reproduce where relevant. They establish neither Supervisor monitoring nor worker-route qualification.
- Target repository entry points are `docs/delivery-operations.md`, `skills/delivery-operations/release-train-supervisor/SKILL.md` and its Herdr reference, and `skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md`.
