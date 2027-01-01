---
title: Change Brief — Add bounded post-leader grace to observeDirectRuntime metadata checks
type: brief
project: ai-coding-agent-skills
slug: observe-direct-runtime-post-leader-grace
change_id: observe-direct-runtime-post-leader-grace-01mb9gnzhyyerdyd5m8aw26jnh
github_issue: null
scope_specs: contained-independent-review
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/bounded-worker.py, tests/review-direct-receipts.test.mjs, tests/review-candidate.test.mjs
priority: 11
depends_on: none
lane: later
status: brief
stage: brief
prs: []
next_action: "Confirm planning authority and promote to Next to eliminate WSL2 interop surviving-descendants flakes during observeDirectRuntime metadata probes."
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Add bounded post-leader grace to observeDirectRuntime metadata checks

## Goal

Eliminate deterministic WSL2 interop `surviving-descendants` false failures during `observeDirectRuntime` metadata checks (`claude --help` / `--version`) in `review-candidate.mjs --prepare` by passing a bounded `postLeaderGraceMs` (up to `250ms`, matching `worker-handoff.mjs`) when `metadata: true` is set in `superviseReview`.

On WSL2, `claude --help` spawns short-lived asynchronous Windows interop children (such as `reg.exe`, ~36ms) while exiting `0` (~39ms). Because `superviseReview` in `review-direct-supervisor.mjs` currently omits `postLeaderGraceMs` (`grace = 0` in `bounded-worker.py`), `bounded-worker.py` immediately classifies the quiescent `exit 0` metadata probe as `outcome=surviving-descendants`, blocking `review-candidate.mjs --prepare` deterministically whenever interop latency exceeds the leader's exit time.

## Scope

1. **Bounded metadata post-leader grace (`review-direct-supervisor.mjs`, `review-runtime.mjs`, `bounded-worker.py`):**
   - Pass a bounded `postLeaderGraceMs` (e.g., `250ms`, capped tightly and matching `worker-handoff.mjs` conventions) in `superviseReview` payload when `metadata: true` (read-only `--help` / `--version` capability probes).
   - Keep `postLeaderGraceMs` strictly bounded inside `timeoutMs`, preserve subreaper/process-group reaping and `quiescent` verification after the grace window, and continue failing closed (`outcome=surviving-descendants`) if any descendant still survives past the bounded grace window.
   - Keep non-metadata review execution semantics unchanged (no grace relaxation on full reviewer runs or failing exits).
2. **Regression tests (`tests/review-direct-receipts.test.mjs`, `tests/review-candidate.test.mjs`):**
   - Reproduce a `metadata: true` probe whose leader exits `0` while a short-lived child exits ~50ms later, verifying it settles cleanly as completed/quiescent within the bounded grace window.
   - Verify a `metadata: true` probe whose child outlives the bounded grace window is still reaped and rejected fail-closed as `surviving-descendants`.
   - Verify non-metadata (`metadata: false`) runs retain zero post-leader grace.

## Hard Invariants

- **Strict containment preserved:** Never weaken process-group/subreaper containment, quiescent checks, `noFork` enforcement, or timeout caps; any descendant still alive after the bounded `<= 250ms` grace window MUST still fail closed and be reaped cleanly.
- **Metadata-only scope:** Only `metadata: true` probes (`--help` / `--version` runtime observation) receive the bounded post-leader grace, and only when the leader itself exits cleanly (`code === 0`).
- **Cross-platform parity:** Preserve Linux, macOS, and Windows metadata supervisor behavior (`windowsMetadataSupervisor` and POSIX subreaper paths) without introducing platform-specific bypasses.

## Non-Goals

- Disabling WSL2 interop globally or altering reviewer `host.json` schemas.
- Adding post-leader grace to actual review executions (`metadata: false`), non-zero exits, or arbitrary background daemons.

## Done Looks Like

- `observeDirectRuntime` metadata probes (`claude --help` / `--version`) pass reliably on WSL2 even when transient interop helpers exit within `<= 250ms` after the leader exits `0`.
- Descendants surviving past the bounded grace window still fail closed with `surviving-descendants` and clean reaping.
- Focused regression tests pass across Linux, macOS, and Windows alongside `npm test`, `npm run build`, `openspec validate --all --strict`, `opengrep`, and independent review.
