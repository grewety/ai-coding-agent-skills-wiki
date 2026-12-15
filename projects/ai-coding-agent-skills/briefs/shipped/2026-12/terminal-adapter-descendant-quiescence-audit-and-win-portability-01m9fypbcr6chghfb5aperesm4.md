---
title: Change Brief — Audit Terminal Adapter Descendant Quiescence and Verify Non-Linux Fail-Closed Handling (#355)
type: brief
project: ai-coding-agent-skills
slug: terminal-adapter-descendant-quiescence-audit-and-win-portability
change_id: terminal-adapter-descendant-quiescence-audit-and-win-portability-01m9fypbcr6chghfb5aperesm4
github_issue: 355
lane: shipped
status: shipped
stage: merged
prs: "511, 514"
worktree_head: 5acc3f6f4d86e374ce36d9c594f0e175cdf43fef
next_action: "PR #511 merged at 5acc3f6f; waiting for Wave 61 batched OpenSpec archive PR"
track: security
priority: 82
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs, tests/terminal-adapters.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 0863f4831ffaa3125db3e96c7f9f7164f03194d3
receipt_sha256: none
summary: "Audited executeTerminalAdapterAttempt/runBoundedWorker/bounded-worker.py, added Linux post-launch settle_on_error() descendant cleanup, bumped autonomous-implementation-review 0.38.9 / autonomous-orchestration 1.28.9, and added cross-platform regression coverage (29 Windows + 51 WSL Ubuntu passed; Issue #355, PR #511 at 5acc3f6f, Archive PR #514 at 0863f483)."
---

# Change Brief: Audit Terminal Adapter Descendant Quiescence and Verify Non-Linux Fail-Closed Handling (#355)

## Goal

Resolve open Aikido AI Code Analysis issue [#355](https://github.com/grewety/ai-coding-agent-skills/issues/355) (*Detached terminal descendants outlive the worker attempt and can mutate the next workflow phase*) based on live codebase verification:

1. **Audit `executeTerminalAdapterAttempt` (`terminal-adapters.mjs:564-635`) and `runBoundedWorker` (`worker-handoff.mjs:389-416`) + `bounded-worker.py`:**
   - Live inspection on `7c8270b1` confirmed `executeTerminalAdapterAttempt` already delegates execution to `runBoundedWorker` (`bounded-worker.py` Linux `PR_SET_CHILD_SUBREAPER` + process-group tree termination) and requires `proc.quiescent === true` before publishing or admitting any handoff result, while refusing non-Linux platforms fail-closed (`"Unavailable or invalid bounded worker supervision"`).
   - Audit every code path in `executeTerminalAdapterAttempt` and `runBoundedWorker` (including timeout, quota breach, surviving descendants, error cleanup, and `publishResult`/`readHandoff` ordering) to verify zero gaps where a detached descendant could outlive the attempt or mutate the workspace before handoff publication.
2. **Harden any discovered edge case and add explicit regression tests in `tests/terminal-adapters.test.mjs`:**
   - Fix any edge case discovered during the audit (if any).
   - Add deterministic regression tests verifying:
     - `executeTerminalAdapterAttempt` refuses to publish/admit a result when `proc.quiescent !== true` or when bounded supervision fails closed on non-Linux hosts.
     - Detached child processes spawned during a bounded Linux worker attempt are reaped/terminated and classified fail-closed (`surviving-descendants` / `timeout`) before `publishResult` or `readHandoff` advances.
3. **Author OpenSpec artifacts (`scope_specs: none`) with clear closeout evidence for `#355`** so Archive PR can close `#355` with verified regression coverage.

## Scope

1. Audit and (if needed) harden `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs` and `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs`.
2. Add targeted regression tests in `tests/terminal-adapters.test.mjs`.
3. Author OpenSpec artifacts under `openspec/changes/terminal-adapter-descendant-quiescence-audit-and-win-portability-01m9fypbcr6chghfb5aperesm4/`.

## Hard Invariants

- Never weaken `proc.quiescent === true` or fail-closed non-Linux refusal in `runBoundedWorker`.
- Do NOT write exploit/race PoCs that trigger safety classifiers; test quiescence and fail-closed gates with clean deterministic mocks/fixtures.
- Do NOT touch `skills/delivery-operations/**`, `tests/record-io-containment.test.mjs`, or `openspec/specs/**` (100% disjoint from sibling `#358`).

## Non-Goals

- Adding an unsafe best-effort Windows process killer without positive kernel Job Object quiescence guarantees.

## Done Looks Like

- Full audit findings and regression tests prove `executeTerminalAdapterAttempt` cannot advance past unquiesced descendants on Linux or non-Linux hosts.
- `node --test tests/terminal-adapters.test.mjs tests/bounded-worker.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs` pass cleanly, enabling verified closeout of `#355`.
