---
title: Change Brief — Harden Windows Direct-Reviewer Supervisor Help Settlement
type: brief
project: ai-coding-agent-skills
slug: harden-windows-direct-reviewer-help-settlement
change_id: harden-windows-direct-reviewer-help-settlement-01m9qjqx6fg1crswba79btm0gc
github_issue: 918
prs: "919, 921"
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.py, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, AGENTS.md, CHANGELOG.md, README.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/environment-preparation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/review-direct-runtime.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: contained-independent-review
next_action: "PR #919 merged at b782797f; queued for batched Wave 130 Archive PR"
worktree_head: b782797f5c357cb52ef23b93549dc2f7dcdab26e
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: b782797f
receipt_sha256: none
summary: Hardened Windows Direct-CLI metadata Job-snapshot settlement and supervisor-failed diagnostics with offline regressions and autonomous-implementation-review 0.38.25
---

# Change Brief: Harden Windows Direct-Reviewer Supervisor Help Settlement

## Goal

Eliminate the intermittent Windows CI flake observed in Wave 129 PR #914 (`tests/review-direct-runtime.test.mjs:543`, `native synthetic review and offline replay with ok`: `claude did not settle successfully while reporting native help (outcome=supervisor-failed, quiescent=false, code=null)`), consolidating and superseding `wave-ci-failure-01m9pb60005k6nq8hscnw008ej`.

## Scope

1. **Root-Cause Diagnosis & Hardening (`review-direct-supervisor.mjs`, `review-direct-supervisor.py`, `review-runtime.mjs`):**
   - Inspect why `runSupervisedProcess` returns `{ code: null, signal: null, outcome: "supervisor-failed", quiescent: false }` during short Windows native-help probes under CI load (e.g. Python supervisor pipe-drain/exit race, Job-object / process-handle cleanup timing, stdout JSON framing or parent timeout headroom between `review-direct-supervisor.mjs` and `review-direct-supervisor.py`).
   - Fix the underlying race or timing bug cleanly while preserving 100% fail-closed quiescence, surviving-descendant detection, capture quotas, and process-tree containment semantics (never silently weakening `quiescent === true` or `code === 0` assertions, and never adding blind sleeps).
   - Ensure structured diagnostics report the exact supervisor failure reason (`stderr`/exit status/timeout cause) when `outcome === "supervisor-failed"` occurs so future failures are immediately actionable.
2. **Offline Regression Tests (`tests/review-direct-runtime.test.mjs`):**
   - Add deterministic unit/regression tests covering the diagnosed Windows supervisor settlement edge case and diagnostic reporting without slowing the suite or introducing new uncalibrated `tests/*.test.mjs` files.
3. **Pre-Approved Mechanical Companions & Spec:**
   - Bump `autonomous-implementation-review` `0.38.24 -> 0.38.25` and `autonomous-orchestration` `1.28.24 -> 1.28.25` across all root `AGENTS.md` `openspec-mechanical-companions` (`.claude-plugin/marketplace.json`, `AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `CHANGELOG.md`, `README.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/environment-preparation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`).
   - Update `contained-independent-review` delta spec cleanly within all caps (`autonomous-implementation-review <= 45` packaged files, `SKILL.md <= 5,800` warning / `6,499` hard chars, all scripts `<= 46,000 B`, `0` `headroomAlerts`).

## Hard Invariants

- Zero weakening of fail-closed `quiescent`, surviving-descendant, capture-quota, or read-only containment guarantees.
- Keep `README.md <= 300` lines / `<= 16,000` bytes and preserve OpenSpec `2.4.1` baseline updates from parallel Wave 130 `upgrade-openspec-2-4-1-prerequisites-01m9qjqx02dc4fbx49z5dfmf83`.

## Non-Goals

- Modifying `.github/workflows/ci.yml`, `skills/software-development/**`, `skills/delivery-operations/**`, or OpenSpec CLI version pins (owned by parallel Wave 130 `upgrade-openspec-2-4-1-prerequisites-01m9qjqx02dc4fbx49z5dfmf83`).

## Done Looks Like

- The Windows `review-direct-supervisor` help-settlement race is fixed with deterministic regression tests, actionable `supervisor-failed` diagnostics, synchronized `0.38.25` / `1.28.25` companions, and `0` `headroomAlerts`.
