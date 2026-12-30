---
title: "Change Brief — Wave-train runner Phase 1: read-only derivation and observability"
type: brief
project: ai-coding-agent-skills
slug: wave-train-runner-p1-derivation-observability
change_id: wave-train-runner-p1-derivation-observability-01mb2z79gvqmy1dnsnk18radhj
github_issue: "1231"
friction_id: parallel-reconcile-wave-train-runner-redesign-20261229-p1
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-pipeline/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: release-train-pipeline
lane: shipped
status: shipped
stage: pr-open
priority: 15
depends_on: none
prs: "1232, 1233"
next_action: "Watch PR #1232 CI checks and merge"
worktree_head: 20da417571dad419ca408746e243e588a1c75cde
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 3e903c6fd65ad8168e0f3338f7615b2c8ca273e7
review_gates_required: none
receipt_sha256: none
summary: "Wave-Train runner Phase 1: read-only slot derivation, single-writer checkpoints, cross-OS custody, and timer-context doctor (#1231, PRs #1232/#1233)"
---

# Change Brief: Wave-Train Runner Phase 1 — Read-Only Derivation and Observability

> **Series Provenance:** Phase 1 of 3 split from superseded omnibus brief `parallel-reconcile-wave-train-runner-redesign-01mb1b07c12dksfgy4dg96cgvb` (originally drafted by AgY Gemini Neon High and independently reviewed by Claude Opus 5.6 High and Codex Astra 6.3 High). Followed by [[wave-train-runner-p2-tick-wrapper-parallel-dispatch-01mb2z79re3ryb8zrk7wh8vf7d]] and [[wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f]].

## Goal

Establish the zero-side-effect foundation for the cross-platform (Windows, Linux/WSL2 native ext4, macOS) reconcile-and-tick Wave-Train runner:
1. Define and validate the **two minimal, pretty-printed, single-writer, runner-owned plain-JSON checkpoint schemas** (`$RECORDS_ROOT/<change_id>/runner-slot.json` and `$RECORDS_ROOT/waves/<wave_id>.json`) alongside cross-OS safe file custody helpers (same-directory temp + `fsync` + atomic rename with bounded Windows `EPERM`/`EBUSY` retry, symlink/junction rejection, POSIX `0700`/`0600` or private NTFS ACL checks, and fail-fast rejection of WSL2 `/mnt/c` DrvFs private roots).
2. Implement the **ordered, mutually exclusive, fail-closed prerequisite decision matrix** that derives per-slot execution state purely from existing authorities on disk/Git/GitHub (wiki briefs, Git worktrees, OpenSpec `tasks.md`, PR snapshot state, Refinery lock state) plus runner-owned checkpoints—treating `driver-handover.json` strictly as untrusted advisory data.
3. Expose human-readable observability and timer-context diagnostics (`wave-train-runner.mjs status`, `explain-slot <change_id>`, and `doctor --timer-context`) that shadow-validate against real or fixture waves with zero mutations.

## Scope

- **Checkpoint schemas & cross-OS file custody module(s)** under `skills/delivery-operations/release-train-supervisor/scripts/`:
  - `runner-slot.json`: authoritative runner-written lease (`host_id`, boot ID, PID, opaque OS start token, `launch_id`, `state`, `stage`, `head`, `deadline_at`), cumulative attempt & spend counters, frozen plan digest (`planCommit`, `planDigest`), and runner-captured gate/review receipts.
  - `waves/<wave_id>.json`: frozen wave membership (`grant_id`, `wave_ordinal`, `members[]`, `started_at`, idempotent closeout checklist pointers).
  - Cross-OS custody & I/O guards: single-writer atomic rename with bounded `EPERM`/`EBUSY` retry on `win32`, symlink/junction refusal, owner-only permissions check, and WSL2 `/mnt/c` DrvFs fail-fast rejection.
- **Read-only ordered prerequisite decision matrix** (pure/injectable derivation engine):
  - **Safety & custody guards first** (any match -> `running` or `hold`, NEVER dispatch): corrupt/unreadable JSON, identity conflict, `host_id` mismatch, live owner or unresolved `launching` intent, unproven exit or exhausted attempt/spend cap, GitHub API/snapshot error (`unknown -> hold`, never interpreted as "no PR"), in-progress Git op (`rebase`/`merge`/`cherry-pick`/`index.lock`), dirty worktree after dead owner (`inspect-and-recover` vs immediate `hold` on out-of-scope/ambiguous diff).
  - **Exact-SHA prerequisite transitions**: merged PR (via PR merged state + merge commit, not ancestry), open PR (`CLEAN` + 0 unresolved threads, `BEHIND`, pending/`RUNNING`, failed/`REQUEST_CHANGES`, closed/draft/`CONFLICTING`/`BLOCKED`), confirmed no-PR across all states (`push-and-pr`, `review-fix`, `dispatch-review`, `run-gates`, `phase2-apply`, `phase1-propose`), and fail-closed `unknown -> hold` for any contradictory/unmatched state.
- **Read-only CLI subcommands** in `wave-train-runner.mjs` (coexisting cleanly with legacy runner commands until Phase 3 cutover):
  - `status` and `explain-slot <change_id>`: print exact evidence supporting each slot's derived state, `HEAD`, owner PID/age/deadline, `last_tick_at`, and next action (plus `--json`).
  - `doctor --timer-context`: verify `PATH`, `gh` auth, SSH/keychain access, WSL2 DrvFs check, and private custody from the scheduler environment.
- **Spec & tests:**
  - Add normative Phase 1 requirements to `openspec/specs/release-train-pipeline/spec.md`.
  - Add deterministic unit & cross-OS fixture tests covering every row of the decision matrix, untrusted `driver-handover.json` rejection, corrupt/missing/ambiguous fail-closed cases, WSL2 DrvFs guard, and `status`/`explain-slot`/`doctor --timer-context` output.
- **Pre-approved mechanical companions (per root `AGENTS.md`):**
  - `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.claude-plugin/marketplace.json`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Hard Invariants

- **Zero database / zero opaque event-cursor journal:** Checkpoint schemas consist strictly of pretty-printed `runner-slot.json` and `waves/<wave_id>.json`.
- **Zero side effects in Phase 1 commands:** `status`, `explain-slot`, and `doctor --timer-context` are strictly read-only and never mutate worktrees, wiki briefs, GitHub, or runner leases.
- **Strict single-writer trust boundary:** `driver-handover.json` is strictly advisory/untrusted and must never authorize merges, gate passes, review approvals, deadlines, or PID termination.
- **Fail closed on uncertainty:** Corrupt JSON, API/snapshot errors, `host_id` mismatches, or contradictory states always derive `hold`/`unknown`—never silent dispatch or Phase 1 restart.
- **Keep scripts modular & well inside headroom caps:** Split new derivation/schema/custody logic into focused helper modules rather than bloating `wave-train-runner.mjs`.

## Non-Goals

- Mutating tick loop, detached wrapper process spawning, or process-tree reaping (Phase 2).
- PR creation, Refinery merges, idempotent wave closeout, built-in JSON host adapter, or retiring legacy `state.json`/event-cursor code (Phase 3).

## Done Looks Like

- `wave-train-runner.mjs status`, `explain-slot <change_id>`, and `doctor --timer-context` work cleanly (human-readable + `--json`) with zero side effects.
- Exhaustive table-driven unit tests cover every decision-matrix transition, fail-closed guard, untrusted-handover boundary, and cross-OS custody check.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run check:candidate -- --base origin/main --json`) pass cleanly on Linux, macOS, and Windows.
