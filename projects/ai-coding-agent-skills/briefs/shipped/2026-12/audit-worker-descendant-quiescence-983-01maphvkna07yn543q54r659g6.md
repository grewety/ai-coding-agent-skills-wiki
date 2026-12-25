---
title: "Change Brief — Audit and close already-mitigated detached descendant issue (#983)"
type: brief
project: ai-coding-agent-skills
slug: audit-worker-descendant-quiescence-983
change_id: audit-worker-descendant-quiescence-983-01maphvkna07yn543q54r659g6
github_issue: "983"
lane: shipped
status: shipped
stage: audit
prs: []
track: security
priority: 55
depends_on: none
scope_paths: none
scope_specs: none
next_action: "Awaiting operator security disposition (Decision Card E) to close #983 / ignore stale Aikido finding 1151615162"
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 07ab7f414435881d306d6cb2074f9a8298d18392
receipt_sha256: none
summary: "Audit confirmed Aikido finding 1151615162 already mitigated on main; closed #983 and ignored finding under E1"
---

# Change Brief: Audit and close already-mitigated detached descendant issue (#983)

## Live Audit Findings (on `main` `07ab7f41`, Aikido group `61650845`)

- **Aikido `1151615162` (medium, `terminal-adapters.mjs`):** *Detached terminal descendants outlive the worker attempt and can mutate the next workflow phase.*
- **Evidence:** `executeTerminalAdapterAttempt` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs:476-483` delegates execution to `runBoundedWorker()` (`worker-handoff.mjs:250`), which launches the worker via `bounded-worker.py` (Linux `prctl(PR_SET_CHILD_SUBREAPER)` subreaper + `pidfd_send_signal` tree kill + `waitpid(-1)` reap), asserts `proc.quiescent === true`, and fails closed (`Unavailable or invalid bounded worker supervision`) on non-Linux hosts or missing proof.

## Governance Gate

Closing GitHub issue #983 and ignoring/resolving Aikido finding `1151615162` requires explicit operator security-disposition authority (Decision Card E). Do NOT auto-close without approval.
