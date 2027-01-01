---
title: Change Brief — Add bounded post-leader grace to observeDirectRuntime metadata checks
type: brief
project: ai-coding-agent-skills
slug: observe-direct-runtime-post-leader-grace
change_id: observe-direct-runtime-post-leader-grace-01mb9gnzhyyerdyd5m8aw26jnh
github_issue: "1305"
scope_specs: contained-independent-review
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/bounded-worker.py, tests/review-direct-runtime.test.mjs, tests/review-direct-receipts.test.mjs, tests/review-candidate.test.mjs, tests/bounded-worker.test.mjs, openspec/specs/contained-independent-review/spec.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
priority: 11
depends_on: none
lane: shipped
status: shipped
stage: review
prs: "1306, 1307"
next_action: "R2 Claude Opus 5.6 exact-candidate review clean (Verdict: No findings); PR #1306 opened at 0c8dd33a; watching Ubuntu/macOS/Windows CI and Aikido checks."
worktree_head: 0c8dd33a7f24493f9d3b6c67bf770742a9ec207d
updated: 2027-01-01
shipped_date: 2027-01-01
shipped_commit: 26174fe9bddf5fddbe6a88de076bf50e1f18f04e
review_gates_required: none
receipt_sha256: f606d7ff4ea57e1b6c388386e19aa00fab914455cb9333a49cb23f08c011b33b
summary: Add bounded <=250ms post-leader grace (and clean-exit SIGPIPE handling) for Linux metadata capability probes; passes claude 2.1.358 live.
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
2. **Regression tests (`tests/review-direct-runtime.test.mjs`, `tests/bounded-worker.test.mjs`, `tests/review-direct-receipts.test.mjs`, `tests/review-candidate.test.mjs`):**
   - Reproduce a `metadata: true` probe whose leader exits `0` while a short-lived child exits ~50ms later, verifying it settles cleanly as completed/quiescent within the bounded grace window.
   - Verify a `metadata: true` probe whose child outlives the bounded grace window is still reaped and rejected fail-closed as `surviving-descendants`.
   - Verify non-metadata (`metadata: false`) runs retain zero post-leader grace.
3. **Pre-approved mechanical companions & spec sync:**
   - Update `openspec/specs/contained-independent-review/spec.md` for bounded metadata probe post-leader grace (`<= 250ms` on exit `0`).
   - Bump `autonomous-implementation-review` `0.44.0 -> 0.44.1` and `.claude-plugin/marketplace.json` `autonomous-orchestration` `1.34.0 -> 1.34.1` (leaving `openspec-development` and the 5 single-root mirrors untouched at `1.34.0`), synchronizing `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, and packaging/release/documentation tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`).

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
