---
title: "Change Brief — Redesign wave-train-runner for parallel reconcile-and-tick resume across Windows, Linux, and macOS"
type: brief
project: ai-coding-agent-skills
slug: parallel-reconcile-wave-train-runner-redesign
change_id: parallel-reconcile-wave-train-runner-redesign-01mb1b07c12dksfgy4dg96cgvb
github_issue: null
friction_id: parallel-reconcile-wave-train-runner-redesign-20261229
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner-stages.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, openspec/specs/release-train-pipeline/spec.md, openspec/specs/release-train-supervision/spec.md, tests/
scope_specs: release-train-pipeline, release-train-supervision
lane: next
status: brief
stage: brief
priority: 15
depends_on: none
prs: []
next_action: Confirm planning authority
worktree_head: null
updated: 2026-12-29
---

# Change Brief: Redesign `wave-train-runner.mjs` for Parallel Reconcile-and-Tick Resume Across Windows, Linux (WSL2), and macOS

> **Design Provenance:** Drafted by AgY Gemini Neon (High); independently reviewed (read-only) by **Claude Opus 5.6 (High)** (20 findings) and **Codex Astra 6.3 (High)** (21 findings). All findings were ranked by consensus and severity (`P0`–`P2`) and incorporated below.

## Goal

Redesign the deterministic Wave-Train runner (`wave-train-runner.mjs` + `wave-train-watchdog.mjs`) into a **simple, human-readable, cross-platform reconcile-and-tick engine with two minimal runner-owned plain-JSON checkpoints** (no database, no event-cursor ledger, no opaque `effects` journal) that:
1. Executes **multiple disjoint briefs in parallel** (`1..N` slots per wave, matching `wave-plan --max-drivers N`, including cross-project portfolios) instead of forcing `1` sequential brief per wave.
2. **Resumes cleanly where execution stopped** after any unknown interruption (crash, hang, OS/WSL2 reboot, OOM, killed pane, stalled CLI) by reconciling existing plain-text authorities on disk + Git + GitHub alongside two small, human-readable JSON checkpoints.
3. Remains **simple to control, inspect, pause, and debug** identically on **Windows (`win32`), Linux / WSL2 (native ext4), and macOS (`darwin`)**, with a SHA-pinned built-in JSON host adapter so operators do not have to hand-write a ~15-method `runner-host.mjs`.

## Problem Context

- Today `wave-train-runner.mjs` (42.4 KB) + `wave-train-runner-stages.mjs` (38.4 KB) + `wave-train-watchdog.mjs` (31.7 KB) implement a heavy single-brief journaled state machine (`state.json` generation counters + per-effect `effects` journal + `parentRunId`/`children` event-cursor ledger) that:
  1. Rejects any plan other than `mode: "sequential"` with `briefs.length === 1`, while live waves run 2–4+ parallel disjoint Drivers.
  2. Requires specialized journal reconciliation when a process hangs or dies mid-step rather than inspecting plain Git/handover files.
  3. Requires every adopter to hand-author and maintain a custom ~15-method `runner-host.mjs`, blocking real-world adoption.

## Ranked Design Principles (Incorporating Independent Reviews)

1. **Reconciliation with Bounded Plain-JSON Checkpoints (Zero DB / Zero Event-Cursor Journal):** Derive execution progress primarily from existing authorities (wiki briefs, Git worktrees, OpenSpec `tasks.md`, GitHub PR state, Refinery locks), supplemented by **exactly two small, pretty-printed, single-writer, runner-owned JSON files** for facts Git/GitHub cannot prove:
   - `$RECORDS_ROOT/<change_id>/runner-slot.json` — authoritative runner-written lease, launch intent, cumulative attempt & spend counters, frozen plan digest, and runner-captured gate/review receipts.
   - `$RECORDS_ROOT/waves/<wave_id>.json` — frozen wave membership, grant ID, wave ordinal, start timestamp, and idempotent closeout checklist pointers.
2. **Strict Single-Writer Trust Boundary:**
   - `driver-handover.json` is **Driver-written and strictly advisory/untrusted** — it must NEVER authorize merges, gate passes, review approvals, deadlines, or PID termination.
   - `runner-slot.json` is **Runner-written only**, stored outside every Git worktree and Driver sandbox writable root. (Document explicitly that under the same OS user this provides structural separation and tamper detection, not kernel sandbox isolation.)
   - Terminal stdout/stderr is strictly **diagnostic only**; completions and holds commit durably via wrapper `result.json` and structured Decision Card / `runner-slot.json` records bound to `(grant, change_id, launch_id, head/planDigest)`.

## Architecture & Scope

### 1. Tick Lifecycle: Lock + Split Observe/Reap vs. Act
Every invocation of `wave-train-runner.mjs tick --project <p> --records-root <dir> --once --json` (whether manual or triggered every 1–2 min by `systemd --user`, macOS `launchd`, or Windows Task Scheduler) executes in three strict phases:
1. **Exclusive Tick Lock:** Acquire an OS-backed exclusive-create lock per canonical `$RECORDS_ROOT` recording `host_id`, boot ID, PID, and opaque OS-native process start token. If another tick is live, exit `0` with `{ status: "busy" }`. Stale takeover is permitted only after confirmed process death via a race-safe protocol (verified by a two-contender test). Every tick also has an externally bounded maximum runtime.
2. **Phase A — Observe & Reap (ALWAYS runs, even when paused, grant-expired, or holding a Decision Card):**
   - Inspect every active slot's `runner-slot.json` owner lease and wrapper `result.json`.
   - Enforce `host_id` scoping (OS + machine/distro + boot ID): **never** judge or kill an owner belonging to a different `host_id`.
   - Use monotonic elapsed time within a boot and conservative UTC deadlines across reboots; if inter-tick gap indicates OS sleep, grant one bounded grace extension; halt on material clock rollback.
   - If an owner is past `deadline_at`, terminate the **entire contained workload** (Windows Job Object / `taskkill /t /f`, POSIX supervised process group `SIGKILL`, or verified Herdr Core `hc kill`), **prove full group/tree exit** before clearing the owner, and record a timeout event. If exit cannot be proven, hold the slot with a Decision Card.
   - Ingest completed wrapper `result.json` receipts (updating runner-captured gate/review/stage outcomes) and record `last_tick_at` for `status`.
3. **Phase B — Act (Fully Gated):**
   - Check `wave-train.pause`, grant pause file, unexpired `grant.json` bounds (`max_waves`, `max_wall_hours`), and pending Decision Cards (cards carry explicit `scope: "slot" | "wave"`, defaulting to `"wave"`). Recheck governance immediately before every dispatch, push, PR create, merge, or destructive cleanup.

### 2. Detached Process Supervision & Pre-Spawn Launch Handshake
Clearly separate two process classes so Drivers and long gates survive `--once` tick exit without being killed by OS schedulers:
- **Short inline commands** (Git inspection, `wiki.mjs`, `pr-watch-snapshot.mjs`): run via `execute()` with hard `AbortSignal.timeout()` and `stdio: ["ignore", "pipe", "pipe"]` when no input is passed.
- **Long-running detached jobs** (Drivers, independent reviewers, long test gates): launched through a **thin runner-owned detached wrapper**:
  1. Before spawning, Runner increments cumulative `attempts` / reserves spend in `runner-slot.json` and writes `owner: { launch_id, state: "launching", stage, head, host_id }`.
  2. The wrapper receives `launch_id`, exclusively creates its own launch claim, records its PID + opaque OS start token + containment handle (Windows Job Object / POSIX dedicated process group), stays alive as the tree root until all descendants exit, streams logs to a private log file, and atomically writes `result.json` (`launch_id`, exit code, finish time, observed head).
  3. An unresolved `launching` entry is **never** treated as free; after a bounded startup grace period, Runner revokes `launch_id` (so a late wrapper refuses to start) before allowing relaunch or escalating to a Decision Card.
  4. OS scheduler templates enforce survival of detached children (`KillMode=process` for `systemd --user`, `AbandonProcessGroup=true` for macOS `launchd`, overlap skip + Job Object containment on Windows Task Scheduler).

### 3. Exhaustive, Prerequisite-Verified Decision Matrix (Per Slot)
Replace heuristic "highest milestone wins" logic with an **ordered, mutually exclusive, fail-closed decision table** evaluated per active slot:
1. **Safety & Custody Guards First (any match -> `running` or `hold`, NEVER dispatch):**
   - Unreadable/corrupt JSON, missing/conflicting identity, or `host_id` mismatch -> `unknown -> hold`.
   - Active/live owner or unresolved `launching` intent -> `running` (or reap if past deadline).
   - Unproven process-tree exit or exhausted per-stage/total retry/spend cap -> `hold` (Decision Card).
   - GitHub API error / rate limit / incomplete snapshot -> `unknown -> hold` (NEVER interpret API error as "no PR").
   - In-progress Git operation (rebase/merge/cherry-pick/`index.lock`) -> `hold` (Decision Card).
   - Dirty worktree after confirmed dead owner: run read-only inspection first (repo, branch, HEAD, index, untracked, `scope_paths` conformance). Escalate immediately if out-of-scope or ambiguous; otherwise snapshot status + binary diff privately into `$RECORDS_ROOT/<change_id>/` and allow at most **one** recovery relaunch of the same stage before Decision Card. **Runner never resets, cleans, stashes, or auto-commits.**
2. **Exact-SHA Prerequisite Transitions (every privileged action verifies ALL prerequisites):**
   - **Merged PR** (verified from PR merged state + merge commit, NOT Git ancestry which misses squash merges; worktree clean with no unpushed commits): run archive/closure + `brief-ship` + worktree retirement.
   - **Open PR, `CLEAN` checks & `0` unresolved threads:** Acquire canonical repo Refinery lock, **re-refresh** PR head/base/checks/threads/governance under the lock, require `PR head == worktree HEAD == runner-gated SHA == runner-captured independent APPROVE SHA == frozen plan/scope` (including actual-diff `scope_paths` verification), and execute conditional merge (`--match-head-commit <sha>`). If `BEHIND` at the front of the Refinery queue, rebase **once** there, then re-gate and re-review before merging. (For `merge_authority: external`, hand off cleanly to `contributed/` instead of Refinery merge.)
   - **Open PR, pending checks / `RUNNING`:** wait (no dispatch).
   - **Open PR, failed checks or `REQUEST_CHANGES`:** dispatch one bounded fix turn (within cumulative retry/spend cap; passing GitHub text strictly as delimited untrusted data).
   - **Open PR closed unmerged / draft / `CONFLICTING` / `BLOCKED`:** explicit non-dispatch disposition (`park` or Decision Card).
   - **No existing PR (confirmed by lookup across ALL PR states — open, draft, closed, merged — on deterministic branch `change/<change_id>`):**
     - Clean worktree `HEAD`, all tasks checked, runner-captured passing gates + independent `APPROVE` at exact `HEAD`, diff within `scope_paths` -> push & open PR (lookup-before-act).
     - Clean worktree `HEAD`, all tasks checked, runner-captured passing gates, pre-PR review `REQUEST_CHANGES` -> bounded fix turn.
     - Clean worktree `HEAD`, all tasks checked, runner-captured passing gates, unreviewed at `HEAD` -> dispatch independent read-only review (reserving budget/attempt first; ambiguous paid call fails closed for reconciliation).
     - Clean worktree `HEAD`, all tasks checked, gates missing or failed at `HEAD` -> run runner-owned local gates (or bounded fix if gates failed).
     - Frozen plan (`planCommit` + `planDigest` verified) with unchecked tasks in `tasks.md` -> dispatch/resume Phase 2 Driver (`openspec-apply-change`).
     - No frozen plan yet -> dispatch Phase 1 propose/freeze Driver (creating linked worktree if absent).
   - **Any unmatched or contradictory state** -> `unknown -> hold` (NEVER implicitly restart Phase 1 or publish).

### 4. Frozen Wave Membership, Parallel Scope Isolation & Idempotent Closeout
- **Frozen wave membership (no mid-wave backfill in v1):** Before moving briefs to `now/`, write `$RECORDS_ROOT/waves/<wave_id>.json` with `grant_id`, `wave_ordinal`, `members[]`, and `started_at`. Waves consumed = count of wave files for that grant (counting interrupted waves). A partial claim resumes deterministically from `members[]`.
- **Parallel overlap & shared-checkout isolation:** Check candidates against **all active/recovering** slots on the same origin using case-normalized paths (Windows/macOS safety), serialize shared wiki checkout mutations, verify actual `git diff` against declared `scope_paths` before review, and enforce portfolio-wide `max_drivers` across the grant.
- **Wave settlement & idempotent closeout:** A member settles as `shipped`, `contributed-external` (verified handoff to `contributed/`), or operator-`parked`. Once all members settle, run an **idempotent closeout checklist** keyed by `wave_id` (archive, ship, mandatory 7-question `wave-recap`, pitfalls audit, friction-key deduplicated inbox relay), skipping steps whose verified artifacts already exist and blocking any new wave claim until closeout validates.

### 5. Built-In SHA-Pinned Host Adapter, Diagnostics & Clean Legacy Cutover
- **Built-in host adapter (zero custom JS required for standard setups):** Configured via owner-private `host.json` + `pipeline.json` outside all worktrees, with their **SHA-256 digests bound in `grant.json`** (preserving pin integrity). Allow approved executables + structured **argv arrays only** (zero interpolated shell strings, controlled env/cwd allowlists). Optional custom `runner-host.mjs` remains supported and SHA-pinned.
- **Human-readable CLI & timer-context diagnostics:**
  - `wave-train-runner.mjs status` and `explain-slot <change_id>`: print exact evidence supporting each slot's derived state, `HEAD`, owner PID/age/deadline, `last_tick_at`, and next action.
  - `doctor --timer-context`: verify `PATH`, `gh` auth, SSH/keychain access, and private custody from the actual scheduler environment (documenting `loginctl enable-linger` and Windows Task Scheduler WSL2 wake).
- **Mutually exclusive cutover (clean replacement):** New tick detects and refuses any change with an active legacy `state.json` or legacy `runner.lock` until finished or explicitly abandoned. Retire superseded journal/event-cursor code and tests cleanly, and include `REMOVED`/`MODIFIED` deltas for `openspec/specs/release-train-supervision/spec.md` (reclaiming byte headroom) alongside new requirements in `openspec/specs/release-train-pipeline/spec.md`.
- **Cross-OS file safety:** Single-writer per file, same-directory temp + `fsync` + atomic rename with bounded `EPERM`/`EBUSY` retry on Windows, symlink/junction rejection, POSIX `0700`/`0600` or verified private NTFS ACL on root, and fail-fast rejection of WSL2 custody on `/mnt/c` DrvFs mounts.

## Recommended 3-Phase Incremental Rollout

To keep each OpenSpec change compact, strictly testable, and well inside script (`<= 46,000 B`), skill (`<= 50` files), and spec (`<= 38,250 B`) headroom caps:
- **Phase 1 (Read-Only Derivation & Observability):** Implement the ordered prerequisite matrix, `runner-slot.json` / `waves/<wave_id>.json` schemas, `status`, `explain-slot`, and `doctor --timer-context`; shadow-validate against live waves with zero side effects.
- **Phase 2 (Exclusive Tick, Detached Wrapper, Observe/Reap & Parallel Dispatch):** Implement tick lock, pre-spawn `launching` handshake, detached wrapper + `result.json`, OS-native tree containment/exit proof, Observe/Reap-under-hold, dirty-worktree recovery, cumulative attempt/spend counters, and frozen-membership parallel slot dispatch.
- **Phase 3 (PR/Refinery Integration, Idempotent Closeout, Built-In Host & Legacy Cutover):** Implement lookup-before-act PR creation, merge-front rebase + conditional Refinery merge, idempotent wave closeout, SHA-pinned built-in JSON host adapter, 3-OS timer templates (`systemd --user`, `launchd`, Task Scheduler), mutually exclusive cutover guard, and retirement of legacy journal/event-cursor modules & superseded spec sections.

## Hard Invariants

- **Zero database / zero opaque journal:** State consists strictly of existing authorities (wiki briefs, Git worktrees, OpenSpec `tasks.md`, GitHub PRs, Refinery locks) plus two small, pretty-printed, single-writer, runner-owned JSON files (`runner-slot.json` and `waves/<wave_id>.json`).
- **Driver hints never grant authority:** `driver-handover.json` is strictly advisory; only runner-captured evidence at exact verified SHAs can authorize review progression, push, merge, or PID termination.
- **Observe/Reap never stops on governance holds:** Pauses, expired grants, and Decision Cards halt Phase B (Act) immediately while Phase A (Observe/Reap) still terminates hung processes past `deadline_at`.
- **No duplicate concurrent writers or unverified kills:** Tick lock, pre-spawn `launching` intent, `host_id` scoping, and full process-tree exit verification are mandatory before any replacement launch.
- **Same-OS custody discipline:** Fail fast on WSL2 `/mnt/c` DrvFs private roots; preserve all existing `charter-v1`, independent review, CI, untrusted-data, and 7-question wave-recap invariants.

## Non-Goals

- Building a web UI or centralized multi-machine orchestrator server.
- Changing OpenSpec's `tasks.md` format or weakening `charter-v1` / independent review rules.
- Supporting WSL2 Linux processes writing directly to `/mnt/c` DrvFs vaults.

## Done Looks Like

- `wave-train-runner.mjs tick --once` runs up to `N` disjoint briefs in parallel across Windows, Linux (WSL2 native ext4), and macOS with zero database or event-cursor journal.
- Crash-injection tests across all three OSes pass cleanly for faults before/after: tick lock acquisition, `launching` write, wrapper spawn, worktree edit (dirty crash), local gate run, independent review, push, PR create, Refinery merge, brief move, and wave closeout (including simultaneous manual + scheduled ticks and pause-while-hung).
