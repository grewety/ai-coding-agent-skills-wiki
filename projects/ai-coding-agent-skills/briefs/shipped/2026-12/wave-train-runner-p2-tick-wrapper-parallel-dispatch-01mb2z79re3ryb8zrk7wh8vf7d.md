---
title: "Change Brief — Wave-train runner Phase 2: exclusive tick, detached wrapper, observe/reap, and parallel dispatch"
type: brief
project: ai-coding-agent-skills
slug: wave-train-runner-p2-tick-wrapper-parallel-dispatch
change_id: wave-train-runner-p2-tick-wrapper-parallel-dispatch-01mb2z79re3ryb8zrk7wh8vf7d
github_issue: "1234"
friction_id: parallel-reconcile-wave-train-runner-redesign-20261229-p2
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-pipeline/spec.md, openspec/specs/release-train-supervision/spec.md, tests/wave-train-runner-tick.mjs, tests/wave-train-runner-derivation.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: release-train-pipeline, release-train-supervision
lane: shipped
status: shipped
stage: review-passed
priority: 16
depends_on: wave-train-runner-p1-derivation-observability-01mb2z79gvqmy1dnsnk18radhj
prs: "1241, 1242"
next_action: "Passed AgY R3 at 1164ae5c; rebase onto origin/main (after PR #1238 merges, bumping delivery-operations 1.58.0->1.59.0), verify & push PR"
worktree_head: 1164ae5c7e9d53d93acfbf56292be13c68d7dc52
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 3ea70b82078932522cf822656cb771b065e4868d
review_gates_required: none
receipt_sha256: none
summary: "Wave-Train runner Phase 2: exclusive tick, detached wrapper, observe/reap, and parallel dispatch (#1234)"
---

# Change Brief: Wave-Train Runner Phase 2 — Exclusive Tick, Detached Wrapper, Observe/Reap, and Parallel Dispatch

> **Series Provenance:** Phase 2 of 3 split from superseded omnibus brief `parallel-reconcile-wave-train-runner-redesign-01mb1b07c12dksfgy4dg96cgvb`. Depends on [[wave-train-runner-p1-derivation-observability-01mb2z79gvqmy1dnsnk18radhj]]; followed by [[wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f]].

## Goal

Implement the active reconcile-and-tick execution engine (`tick --once`) on top of Phase 1's derivation matrix and checkpoint schemas so the runner safely executes **1..N disjoint parallel briefs** across Windows, Linux/WSL2, and macOS with crash-proof detached process supervision and governance-resilient reaping.

## Scope

- **Exclusive tick lock & bounded tick runtime:**
  - OS-backed exclusive-create lock per canonical `$RECORDS_ROOT` recording `host_id`, boot ID, PID, and opaque OS-native process start token.
  - Concurrent contender exits `0` with `{ status: "busy" }`; race-safe stale takeover permitted only after confirmed process death (verified by a two-contender test).
  - Short inline commands use `execute()` with hard `AbortSignal.timeout()` and `stdio: ["ignore", "pipe", "pipe"]` when no input is passed.
- **Phase A — Observe & Reap (ALWAYS runs, even when paused, grant-expired, or holding a Decision Card):**
  - Inspect every active slot's `runner-slot.json` owner lease and wrapper `result.json`.
  - Enforce `host_id` scoping (OS + machine/distro + boot ID): never judge or kill an owner from a different `host_id`.
  - Monotonic elapsed timing within a boot + conservative UTC deadlines across reboots; one bounded grace extension on inter-tick OS sleep gap; halt on material clock rollback.
  - Terminate past-`deadline_at` owners across the **entire contained workload** (Windows Job Object / `taskkill /t /f`, POSIX supervised process group `SIGKILL`, or verified Herdr Core `hc kill`), **prove full tree/group exit** before clearing the owner (or hold with a Decision Card), ingest completed `result.json` receipts, and update `last_tick_at`.
- **Phase B — Act (fully gated) & Pre-Spawn Launch Handshake:**
  - Check `wave-train.pause`, grant pause file, unexpired `grant.json` bounds (`max_waves`, `max_wall_hours`), and pending Decision Cards (`scope: "slot" | "wave"`, defaulting to `"wave"`). Recheck governance immediately before every dispatch or mutation.
  - **Pre-spawn `launching` handshake & detached wrapper:** increment cumulative `attempts` / reserve spend and write `owner: { launch_id, state: "launching", stage, head, host_id }` before spawn; detached wrapper exclusively claims `launch_id`, records PID + opaque OS start token + containment handle, stays alive until all descendants exit, streams logs privately, and atomically writes `result.json`. Unresolved `launching` entries are revoked after a bounded startup grace period before relaunch or Decision Card.
  - **Dirty-worktree recovery after dead owner:** read-only inspection (`scope_paths` conformance, branch, HEAD, index, untracked); immediate Decision Card if out-of-scope or ambiguous; otherwise private status + binary diff snapshot under `$RECORDS_ROOT/<change_id>/` and at most **one** same-stage recovery relaunch before Decision Card. **Runner never resets, cleans, stashes, or auto-commits.**
- **Frozen wave membership & parallel slot dispatch (`1..N` disjoint briefs):**
  - Write `$RECORDS_ROOT/waves/<wave_id>.json` (`grant_id`, `wave_ordinal`, `members[]`, `started_at`) before moving briefs to `now/`; waves consumed = count of wave files for that grant; partial claims resume deterministically from `members[]`.
  - Check candidates against all active/recovering slots on the same origin using case-normalized paths, serialize shared wiki checkout mutations, verify actual `git diff` against `scope_paths` before review, and enforce portfolio-wide `max_drivers`.
- **Spec & crash-injection tests:**
  - Update `openspec/specs/release-train-pipeline/spec.md` and `openspec/specs/release-train-supervision/spec.md` (also aligning the two Wave 55 post-ship Low spec drift notes: exhausted-grant `status` vs `explain-slot` slot visibility, and `UNKNOWN` mergeability hold precedence).
  - Crash-injection tests for faults before/after tick lock, `launching` write, wrapper spawn, dirty worktree crash, local gate run, independent review, simultaneous manual + scheduled ticks, and pause-while-hung reaping.
- **Pre-approved mechanical companions (per root `AGENTS.md`):**
  - `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.claude-plugin/marketplace.json`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Hard Invariants

- **Observe/Reap never stops on governance holds:** Pauses, expired grants, and Decision Cards halt Phase B immediately while Phase A still reaps hung processes past `deadline_at`.
- **No duplicate concurrent writers or unverified kills:** Tick lock, pre-spawn `launching` intent, `host_id` scoping, and proven full process-tree exit are mandatory before any replacement launch.
- **Runner never destroys dirty worktree edits:** Never auto-reset, clean, stash, or auto-commit.
- **Frozen wave membership:** No mid-wave backfill in v1; cumulative attempts/spend persist across crashes and retries.

## Non-Goals

- PR creation, Refinery conditional merges, idempotent wave closeout, built-in JSON host adapter, OS scheduler templates, or removing legacy journal modules (Phase 3).

## Done Looks Like

- `wave-train-runner.mjs tick --once` dispatches and supervises `1..N` disjoint parallel briefs safely with detached wrappers and proven process-tree reaping across Windows, Linux/WSL2, and macOS.
- All crash-injection, two-contender lock, pause-while-hung, and repository gates pass cleanly.
