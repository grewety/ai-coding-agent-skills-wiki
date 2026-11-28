---
title: Change Brief — Stage 2 External Multi-Change Dispatcher
type: brief
project: ai-coding-agent-skills
slug: multi-change-supervisor-dispatch
change_id: multi-change-supervisor-dispatch-01m8ffwy0027aspc38bxsfzk4j
github_issue: null
lane: parked
status: brief
updated: 2026-11-27
---

# Change Brief: Stage 2 External Multi-Change Dispatcher

## Goal
Let one Supervisor select, start, and monitor two or more independent OpenSpec changes from one operator session, including disjoint changes in the same repository, without crossing any change's approval or publication boundary. Stage 2 is **Parked** until parallel dispatch is needed and the single-change release-train workflow ([#77](https://github.com/grewety/ai-coding-agent-skills/issues/77)) is shipped and verified. **Fail-closed alternative:** keep read-only selection and use the existing single-change route only for work that can be verified safe to start; reconcile any uncertain in-flight launch before retrying it.

## Scope
1. **Read-only selection first.** Show eligible changes, dependencies, affected paths and contracts (including capability specs), and reasons to defer or sequence work. Resolve the actual OpenSpec schema and recheck the target, planned scope, and dependency evidence before launch; recheck overlap if a running change's scope materially changes. Selection or cancellation never starts work.
2. **Explicit per-change dispatch.** Let the operator select named independent changes and a stop boundary (for example, draft/review/freeze only). Use one isolated worktree, Driver session, and exclusive runtime/profile slot per change. Each Driver owns its workers, Git, and native `tasks.md`; the Supervisor coordinates and reports, not implements.
3. **Structured monitoring and recovery.** Bind each launch grant to the full change ID, exact target/session, scope, restrictions, budget, and expiry. Use file-backed grants, receipts, and structured per-change status rather than parsing terminal output. Distinguish acknowledgement, observed start, result, and verified acceptance. Arm monitoring on each launch/unblock; one change's governance stop must not suspend another's authorized monitoring. If a send or lease is uncertain, retain the evidence and reconcile before reuse; never resend blindly or start a replacement writer.

## Hard Invariants
- Parallel work requires disjoint paths and contracts and no unmet prerequisite. Sequence overlapping, dependent, or uncertain changes. A dependent change waits for verified integration of its prerequisite, not ticket closure.
- Selection, launch, exact-plan approval, local execution, and `finish` are distinct authorities bound to the full change ID and the applicable frozen plan or reviewed candidate. A decision for one change grants nothing to another; never auto-start a successor. Preserve cumulative budgets across restarts; expiry blocks new sends, not evidence retention for in-flight work.
- Keep native `tasks.md` as the sole mutable task authority. Retain operational dispatch evidence separately; do not revive the legacy workbook as live state or add a second task list to the wiki.

## Non-Goals
- Replacing the existing single-change workflow, introducing a new mandatory agent tier, or letting the Supervisor schedule implementation or review workers directly.
- Unattended publication, generic profile provisioning, or treating old prototypes, example commands, or successful single-change tests as live parallel-route qualification.

## Done Looks Like
- **Planning acceptance:** Verify the integrated single-change baseline; name the owning component and checkpoint/status contract. Keep the read-only selector independently useful. Define the overlap, lease, approval, and recovery checks before selecting a live route.
- **Execution acceptance:** Fixtures show two independent changes running concurrently and reaching distinct stops; overlap, dependencies, stale selections, ambiguous approvals, and expired grants fail closed. Concurrent claims for one slot admit at most one owner. Simulate a lost acknowledgement and restart without duplicate launch or budget reset. A separately authorized isolated pilot verifies per-change monitoring, same-session approval/denial, and no successor or publication without its own authority. Qualify only the tested route and scope.

## Legacy Sources
Paths below are relative to the legacy workbook identified in the gitignored local bindings. This brief preserves the requirements; the workbook is not required for execution.

- `OVERVIEW.md`, “Parallel track: external dispatcher (Stage 2 — deferred)” — deferral and Stage 1 dependency.
- `pending/goal-oriented-dispatch.md`, “Ownership” and “Qualification milestones” — selector, exclusive slots, send-once handoff, and isolated pilot.
- `references/delivery-architecture-and-skill-map.md`, “Stage 2 Seams” and “Parallel Dispatch Safety Rule”; `references/operator-prompting-tutorial.md`, “Future Stage 2” — structured status, overlap rules, and the one-chat operator flow.
- `archive/goal-oriented-dispatch/DESIGN.md`, “Acceptance criteria to implement and exercise” — recovery and qualification cases, not passing evidence.
