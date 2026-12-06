---
title: Change Brief — Fix Reverse-Causal Read Race in implementer-supervisor.mjs supervisorState()
type: brief
project: ai-coding-agent-skills
slug: fix-supervisor-state-read-order-race
change_id: fix-supervisor-state-read-order-race-01m96d6r3qywp9yyyms4kz09bw
github_issue: 253
lane: shipped
status: shipped
stage: proposing
prs: "255, 256"
worktree_head: 5cfed04
next_action: Wave 9A Phase 1 planning + charter-v1 review in Orca worktree change/fix-supervisor-state-read-order-race-01m96d6r3qywp9yyyms4kz09bw
priority: 12
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-supervisor.mjs, tests/implementer-runtime.test.mjs
scope_specs: exclusive-worker-runtime
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 08b4f63
receipt_sha256: none
summary: "Read all seven supervisor state files sequentially in reverse causal order in implementer-supervisor.mjs, add deterministic regression coverage, and bump autonomous-implementation-review 0.37.5 / autonomous-orchestration 1.27.6"
---

# Change Brief: Fix Reverse-Causal Read Race in `implementer-supervisor.mjs` `supervisorState()`

## Goal

Eliminate a real production concurrency race in `supervisorState()` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-supervisor.mjs:239-257`) that intermittently fails both live polling and CI (`tests/implementer-runtime.test.mjs:557`) with `"Partial unbound supervisor state"`.

## Root Cause

The detached supervisor commits state records in strict causal order:
`supervisor.json` -> `worker.json` -> `delivered.json` -> `session.json` -> `wait.json` -> `resumed.json` -> `settlement.json`.

`supervisorState()` currently reads `settlement.json` first and then reads the remaining six files **concurrently via `Promise.all(...)`** (`implementer-supervisor.mjs:243`). When the observer polls during supervisor startup:
1. `readState("supervisor.json")` can execute first and observe `ENOENT` (`null`).
2. The supervisor then writes `supervisor.json` and `worker.json`.
3. `readState("worker.json")` completes next and observes the newly written record.
4. Line 247 sees `!state.supervisor && state.worker` and falsely aborts with `"Partial unbound supervisor state"` (the same torn-read hazard also applies between `wait.json` / `resumed.json` and `session.json` / `wait.json` on lines 254–257).

## Scope

- Update `supervisorState()` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-supervisor.mjs` to read causally ordered state records in **strict reverse causal order** (`settlement` -> `resumed` -> `wait` -> `session` -> `delivered` -> `worker` -> `supervisor`) so any observed later record mathematically guarantees every prerequisite earlier record was already published unless genuinely missing or tampered.
- Add a deterministic regression test in `tests/implementer-runtime.test.mjs` verifying reverse-causal ordering (and confirming genuinely missing `supervisor.json` / `session.json` / `wait.json` still fails closed).
- Bump `autonomous-implementation-review` / `autonomous-orchestration` patch version companions cleanly when scheduled.

## Hard Invariants

- Preserve fail-closed rejection when an earlier record (`supervisor.json`, `session.json`, `wait.json`) is genuinely absent, corrupted, or binding-mismatched.
- Keep package file count (`50/50`) and script byte limits (`<= 55,000` bytes) intact.

## Non-Goals

- Weakening `supervisorState()` integrity checks or adding arbitrary polling sleeps/retries to mask the race.

## Done Looks Like

- `supervisorState()` reads causally ordered files in strict reverse causal order, eliminating torn startup snapshots under concurrent polling.
- Deterministic regression test covers both reverse-causal read safety and genuine missing-predecessor fail-closed rejection.
- Full 3-OS CI + Aikido pass cleanly.

## Evidence

- Observed live on GitHub Actions `ubuntu-latest` PR #250 run `47690801935` (`job/146212625203`): `not ok 111 - wrong order, changed scope and unapproved role override stop before native preflight` at `tests/implementer-runtime.test.mjs:557` (`Partial unbound supervisor state: 'blocked' !== 'completed'`).
