---
title: "Change Brief — Wave-train runner Phase 3: PR/Refinery, idempotent closeout, built-in host, and legacy cutover"
type: brief
project: ai-coding-agent-skills
slug: wave-train-runner-p3-refinery-closeout-host-cutover
change_id: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
github_issue: "1244"
friction_id: parallel-reconcile-wave-train-runner-redesign-20261229-p3
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-pipeline/spec.md, openspec/specs/release-train-supervision/spec.md, tests/wave-train-runner-tick.mjs, tests/wave-train-runner-derivation.mjs, tests/wave-train-watchdog.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-pipeline-policy.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/delivery-operations-supervisor-lifecycle.test.mjs, tests/delivery-operations-supervisor-runner-boundary.test.mjs, tests/delivery-operations-supervisor-runner-preclaim.test.mjs, tests/delivery-operations-supervisor-runner-recovery.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: release-train-pipeline, release-train-supervision
lane: shipped
status: shipped
stage: review
priority: 17
depends_on: wave-train-runner-p1-derivation-observability-01mb2z79gvqmy1dnsnk18radhj, wave-train-runner-p2-tick-wrapper-parallel-dispatch-01mb2z79re3ryb8zrk7wh8vf7d
prs: "1247, 1250"
next_action: "Watch PR #1247 CI (0bcd6689, delta APPROVE, Windows teardown grace aligned with observationMs) and merge via Refinery"
worktree_head: 0bcd6689c6c4b6c83b79aaa38586779627f85489
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: b71799db2a08c88772b78f1d23c5b856c7b397e9
review_gates_required: none
receipt_sha256: none
summary: "Wave-Train runner Phase 3: exact-SHA PR/Refinery integration, idempotent closeout, built-in JSON host, and legacy cutover (#1244)"
---

# Change Brief: Wave-Train Runner Phase 3 — PR/Refinery, Idempotent Closeout, Built-In Host, and Legacy Cutover

> **Series Provenance:** Phase 3 of 3 split from superseded omnibus brief `parallel-reconcile-wave-train-runner-redesign-01mb1b07c12dksfgy4dg96cgvb`. Depends on [[wave-train-runner-p2-tick-wrapper-parallel-dispatch-01mb2z79re3ryb8zrk7wh8vf7d]].

## Goal

Complete the reconcile-and-tick Wave-Train runner with exact-SHA PR & Refinery integration, idempotent wave closeout, a zero-JS SHA-pinned built-in JSON host adapter, 3-OS detached-safe scheduler templates, and clean mutually exclusive cutover retiring the legacy journal/event-cursor engine.

## Scope

- **Lookup-before-act PR & exact-SHA Refinery integration:**
  - Confirm no existing PR across **all** PR states (open, draft, closed, merged) on deterministic branch `change/<change_id>` before push/PR create; verify `HEAD`, all tasks checked, runner-captured gates + independent `APPROVE` at exact `HEAD`, and diff within `scope_paths`.
  - Under canonical repo Refinery lock, re-refresh PR head/base/checks/threads/governance; require `PR head == worktree HEAD == runner-gated SHA == runner-captured independent APPROVE SHA == frozen plan/scope` (including actual-diff `scope_paths`); execute conditional merge (`--match-head-commit <sha>`). If `BEHIND` at the front of the Refinery queue, rebase **once** there, then re-gate and re-review before merging.
  - Support `merge_authority: external` clean handoff to `contributed/` instead of Refinery merge; verify merged state from PR merged state + merge commit (not Git ancestry, which misses squash merges).
  - Pass GitHub PR/review/CI text strictly as delimited untrusted data when dispatching bounded fix turns.
- **Wave settlement & idempotent closeout:**
  - Settle each wave member as `shipped`, `contributed-external`, or operator-`parked`.
  - Once all members settle, run an idempotent closeout checklist keyed by `wave_id` (archive, `brief-ship`, mandatory 7-question `wave-recap`, pitfalls audit, friction-key deduplicated inbox relay), skipping already-verified artifacts and blocking new wave claims until closeout validates.
- **Built-in SHA-pinned JSON host adapter & 3-OS scheduler templates:**
  - Configure standard hosts via owner-private `host.json` + `pipeline.json` outside all worktrees with **SHA-256 digests bound in `grant.json`**; allow approved executables + structured **argv arrays only** (zero interpolated shell strings, controlled env/cwd allowlists). Preserve optional SHA-pinned custom `runner-host.mjs`.
  - Ship 3-OS scheduler templates enforcing detached child survival (`KillMode=process` for `systemd --user` + `loginctl enable-linger` guidance, `AbandonProcessGroup=true` for macOS `launchd`, overlap-skip + Job Object containment + WSL2 wake guidance for Windows Task Scheduler).
- **Mutually exclusive legacy cutover & cleanup:**
  - New `tick` detects and refuses any change with an active legacy `state.json` or legacy `runner.lock` until finished or explicitly abandoned.
  - Cleanly retire superseded legacy journal/event-cursor code (`wave-train-runner-stages.mjs` / `wave-train-watchdog.mjs` obsolete journal paths) and obsolete tests; include `REMOVED`/`MODIFIED` deltas for `openspec/specs/release-train-supervision/spec.md` (reclaiming byte headroom) alongside updated requirements in `openspec/specs/release-train-pipeline/spec.md`.
- **Crash-injection & end-to-end tests:**
  - Crash-injection tests across push, PR create, Refinery merge, brief move, and wave closeout across Linux, macOS, and Windows.
- **Wave 56 Recap Headroom & Cross-OS Constraints (from `logs/wave-recaps/ai-coding-agent-skills/wave-56.md`):**
  - `skills/delivery-operations/release-train-supervisor` is currently at **`50/50 files`** (hard limit) and both `openspec/specs/release-train-pipeline/spec.md` (`40,372 B`) and `openspec/specs/release-train-supervision/spec.md` (`40,685 B`) exceed the `38,250 B` spec warning threshold. Retire/consolidate legacy files so `release-train-supervisor` stays `<= 50` files and prune obsolete legacy spec clauses via `REMOVED`/`MODIFIED` deltas to reclaim headroom.
  - Preserve Wave 56 Windows fixes (`< /dev/null` on WSL2-to-Windows probes, detached Node parent for hidden PowerShell Job monitors, isolated Windows profile env).
- **Pre-approved mechanical companions (per root `AGENTS.md`):**
  - `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.claude-plugin/marketplace.json`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Hard Invariants

- **Exact-SHA verification on every privileged transition:** Never push, create PR, merge, archive, or ship without verifying exact `HEAD` + runner-captured gates + independent `APPROVE` + governance checks.
- **Zero shell-string interpolation in built-in host adapter:** Structured argv arrays and SHA-pinned config digests only.
- **Fail-closed legacy cutover:** Never silently mix legacy `state.json` / `runner.lock` with new `runner-slot.json` ticks.
- **Preserve all `charter-v1`, independent review, CI, untrusted-data, and 7-question wave-recap invariants.**

## Non-Goals

- Building a web UI or centralized multi-machine orchestrator server.
- Changing OpenSpec's `tasks.md` format or supporting WSL2 Linux processes writing directly to `/mnt/c` DrvFs vaults.

## Done Looks Like

- End-to-end `wave-train-runner.mjs tick --once` runs parallel waves from claim through PR/Refinery merge and idempotent closeout using the built-in JSON host adapter across Windows, Linux/WSL2, and macOS.
- Superseded legacy journal/event-cursor modules, tests, and spec clauses are cleanly retired and all repository gates pass on Linux, macOS, and Windows.
