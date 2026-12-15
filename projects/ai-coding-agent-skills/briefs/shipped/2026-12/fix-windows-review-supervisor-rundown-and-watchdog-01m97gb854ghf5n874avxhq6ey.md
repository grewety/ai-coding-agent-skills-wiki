---
title: Change Brief — Fix Windows Review Supervisor Job Rundown Race and Watchdog Margin
type: brief
project: ai-coding-agent-skills
slug: fix-windows-review-supervisor-rundown-and-watchdog
change_id: fix-windows-review-supervisor-rundown-and-watchdog-01m97gb854ghf5n874avxhq6ey
github_issue: 269
prs: "272, 273"
lane: shipped
status: shipped
stage: pr-open
next_action: "Monitoring PR #272 CI/Aikido checks at f82a07f3"
worktree_head: f82a07f3f2f3dc962203387db6609007578fc53e
priority: 10
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.py, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-discovery.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/software-development/openspec-delivery/scripts/agent-discovery.mjs, tests/review-direct.test.mjs, .claude-plugin/marketplace.json, README.md, CHANGELOG.md, docs/claude-installation.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/documentation.test.mjs, tests/release-notes.test.mjs
scope_specs: contained-independent-review
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 0a5720e2913e58fb457ba90b0e2346867e799e31
receipt_sha256: none
summary: "Treated transient OpenProcess ERROR_ACCESS_DENIED (5) during Windows Job rundown fail-closed as active and raised supervisor/shim watchdog margin to timeoutMs + 15000 with aligned containedTimeout (PR #272 1efc618, archived in PR #273 0a5720e, Issue #269 closed)."
---

# Change Brief: Fix Windows Review Supervisor Job Rundown Race and Watchdog Margin

## Goal

Eliminate the Windows CI flake observed in `Verify skills (windows-latest)` on `main` (run `47755491046`, job `146417815239`, `tests/review-incremental.test.mjs:192` — `sequential CLI replays warning rounds: citation-chain` failing at `14.95s` with `phase: "supervisor-failed"`, `openCitations: true`, `settled: false`) by fixing both root causes in `review-direct-supervisor.py` and `review-direct-supervisor.mjs`.

## Root Cause Analysis

1. **Windows Job child kernel rundown race (`review-direct-supervisor.py:211-216`):** When a child process inside the Windows Job (`node.exe` spawned by `ReviewFixture` / a reviewer CLI) exits right as `worker.poll()` returns `0`, `QueryInformationJobObject(JobObjectBasicProcessIdList)` still lists the exiting child PID briefly while Windows tears down its `EPROCESS`. `OpenProcess(SYNCHRONIZE | PROCESS_QUERY_LIMITED_INFORMATION, False, pid)` handles `ERROR_INVALID_PARAMETER (87)` (vanished PID), but does **not** handle `ERROR_ACCESS_DENIED (5)` (a documented Windows kernel rundown result while `PS_PROCESS_FLAGS_PROCESS_DELETE` is set before PID reclamation). Raising `WinError(5)` crashes `review-direct-supervisor.py` with exit code `1`, which `review-direct-supervisor.mjs` maps to `outcome: "supervisor-failed"`.
2. **Tight Node-side supervisor watchdog margin (`review-direct-supervisor.mjs:56`):** `watchdog = setTimeout(() => child.kill("SIGKILL"), timeoutMs + 8000)` leaves only `8s` above `timeoutMs`, whereas `review-direct-supervisor.py` runs `3 * SETTLEMENT_SECONDS = 6s` (`worker.wait(2s)` + `tree_deadline(2s)` + `drain_deadline(2s)`) plus `python.exe` cold startup under Windows Defender (`2–4s`). Under CI load with a `5s` packet timeout (`13s` total watchdog), the watchdog can `SIGKILL` a healthy settling supervisor and produce `outcome: "supervisor-failed"`.

## Scope

1. **Fail-closed `ERROR_ACCESS_DENIED (5)` handling in `windows_run.active()` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.py`):**
   - When `OpenProcess` fails with `ERROR_ACCESS_DENIED (5)` on a PID currently reported in `job_pids()`, return `True` (treat the Job as still active, never exited) so `supervise()` / `settle()` keeps polling until the dying PID disappears from `job_pids()` or hits `descendant_grace` / `SETTLEMENT_SECONDS` and terminates the Job fail-closed.
   - Keep `ERROR_INVALID_PARAMETER (87)` continuing to the next PID and keep unexpected Win32 errors raising fail-closed.
2. **Adequate watchdog headroom (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs`):**
   - Increase the helper watchdog margin from `timeoutMs + 8000` to `timeoutMs + 15000` so a healthy helper running `python startup + timeoutMs + 3 * SETTLEMENT_SECONDS` is never prematurely killed under Windows CI load, while a genuinely wedged helper remains strictly bounded.
3. **Deterministic unit tests (`tests/review-direct.test.mjs`):**
   - Add a unit test exercising `windows_run` with mocked `OpenProcess` returning `ERROR_ACCESS_DENIED (5)` once before the PID vanishes from `job_pids()` (proving clean settlement) AND when it persists past `descendant_grace` (proving fail-closed Job termination and `surviving-descendants`, never a false pass).
   - Keep `autonomous-implementation-review` at `50/50` files and `openspec-delivery` at `49/50` files (zero new files; synchronize both byte-identical `agent-discovery.mjs` embedded supervisors and `review-runtime.mjs` `containedTimeout` margin) with synchronized versions/docs/packaging tests.

## Hard Invariants

- Never treat an unopenable PID (`ERROR_ACCESS_DENIED`) as exited; it MUST keep `active()` returning `True` (fail-closed) until `job_pids()` confirms the PID is gone or the Job is terminated.
- Preserve strict `quiescent` settlement semantics, zero new files in `autonomous-implementation-review` (`50/50`), and `contained-independent-review/spec.md <= 45,000` bytes (bug fix requires zero spec bloat).

## Non-Goals

- Weakening process containment, Job termination, or settlement verification.
- Changing test timeout expectations to mask real failures.

## Done Looks Like

- `review-direct-supervisor.py` treats transient `OpenProcess` `ERROR_ACCESS_DENIED (5)` during Job member teardown fail-closed as still-active rather than crashing with `supervisor-failed`.
- `review-direct-supervisor.mjs` gives the Python helper sufficient settlement headroom (`timeoutMs + 15000`).
- Deterministic unit tests cover both transient rundown `ERROR_ACCESS_DENIED` recovery and persistent unopenable descendant fail-closed termination, and all 3-OS CI suites pass.
