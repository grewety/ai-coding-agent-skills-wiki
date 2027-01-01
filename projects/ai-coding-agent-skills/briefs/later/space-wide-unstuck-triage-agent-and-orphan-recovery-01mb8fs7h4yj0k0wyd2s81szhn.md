---
title: Change Brief — Add externally triggered space-wide unstuck triage agent for stalled spaces and orphaned Drivers
type: brief
project: ai-coding-agent-skills
slug: space-wide-unstuck-triage-agent-and-orphan-recovery
change_id: space-wide-unstuck-triage-agent-and-orphan-recovery-01mb8fs7h4yj0k0wyd2s81szhn
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/triage-recovery.mjs, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-extensions.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/herdr-supervision/spec.md, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wave-train-watchdog.test.mjs, tests/wiki-fleet-status.mjs, tests/herdr-selection.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: release-train-supervision, herdr-supervision, delivery-wiki-fleet-status
lane: later
status: brief
stage: brief
track: loop-improvement
priority: 14
depends_on: operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq, supervisor-exit-invariants-and-meta-blocker-depth-cap-01mb8fs7a9g2rdk3drhycpcc7x
prs: []
next_action: "Review scope and promote to next after #1302 and exit-invariant guardrails land"
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Add externally triggered space-wide unstuck triage agent for stalled spaces and orphaned Drivers

> Observed during Wave 64: `#1288`'s Wave-Train watchdog only watches registered single-project train Supervisors and missed (1) a manual-wave Supervisor (`t142`) that exited idle without a Decision Card after freezing `#1302`, (2) an orphaned sibling-project Driver (`herdr-openspec-delivery-radar`, `t13b`) sitting `ready-for-review` for 10+ hours with no Supervisor, (3) 3 superseded/saturated parked tabs, and (4) TUI prompt-submit / wrong-`cwd` trust-prompt delivery traps during recovery.

## Goal

Extend `#1288`'s read-only recovery analyzer and `triage-recovery.mjs` into an **externally triggered, two-phase Space-Wide Unstuck Triage Agent** that detects and resolves multi-pane, cross-project, and manual-wave delivery stalls without weakening governance boundaries:

1. **External Triggering (Never Relying on a Stuck Supervisor to Self-Detect):**
   - Trigger from `wave-train-watchdog.mjs` (generalizing beyond the hardcoded `owner.agent === "agy"` check so `agy`, `codex`, and `claude` Supervisors are all guarded uniformly across both Wave-Trains and manual waves), `wiki-heartbeat.mjs` (`heartbeat --all-projects`), or an explicit on-demand operator CLI (`unstuck --space <id>` / `--vault <root>`) whenever any confirmed stall condition holds across the vault/workspace:
     - *Silent-stop Supervisor:* idle Supervisor pane with 0 armed waits, no pending Decision Card, and non-terminal `briefs/now/` work.
     - *Orphaned ready Driver:* any vault project's `driver-handover.json` at `state: "ready"` / `ready-for-review` past threshold with no active owning Supervisor pane.
     - *Rotation-churn / yak-shave stall:* `>= N` Supervisor rotations on the same stage without stage advancement, or nested meta-blocker depth `>= 2`.
     - *Stuck TUI delivery:* unsubmitted prompt sitting in a pane's input buffer or a newly launched Supervisor blocked on an unexpected `cwd` folder-trust prompt.
2. **Phase 1 — Strictly Read-Only Space-Wide Diagnosis:**
   - Reuse `#1288` containment (denied mutating tools/credentials, redacted private diagnostic bundle) to inspect ALL panes in the workspace, context utilization, ALL vault projects' `briefs/now/` + `driver-handover.json` + `waves/` custody, and git worktree heads.
   - Produce one consolidated, privacy-safe **Unstuck Triage Report** and a single batched **Operator Recovery Decision Card** covering: (a) superseded/context-saturated tabs eligible for safe closure (worktrees/handovers verified on disk), (b) exact-SHA resume/approval prompts for stalled Supervisors, (c) missing per-project Supervisor tabs to spawn in verified `$WIKI_ROOT` `cwd`, and (d) when a self-imposed framework rule/cap caused the stall, a bounded `#1302` recovery option plus deduplicated `Later` framework brief candidates.
3. **Phase 2 — Operator-Confirmed Relay, Special Bounded Unstuck Grants & Live-Start Verification:**
   - Only after explicit operator confirmation on the Recovery Card (or strictly within pre-authorized bounded unstuck rights), execute the approved recovery steps: close confirmed superseded panes via Ovis/Herdr, inject verified prompts into target Supervisors, spawn missing per-project Supervisors with explicit `$WIKI_ROOT` `cwd` (never inheriting an arbitrary active tab's worktree `cwd`), and **verify live state transition to `working`** (detecting unsubmitted Codex TUI paste buffers requiring an explicit `enter` key and aborting/closing misrooted trust-prompt panes).
   - Support six explicit, separately selectable **Special Unstuck Recovery Grants** for tricky deadlocks (each auditable, finite, and reversible/snapshotted):
     - **`extend-train-budget` (Wave-Count & Wall-Time Extension):** Atomically extend `max_waves` and `max_wall_hours` in `grant.json` + `wave-train-extensions.json` within a declared per-incident/per-day ceiling (refreshing `grant_sha256`, preserving all consumed counts, and honoring `wave-train.pause`) so unstucking a tricky deadlock does not run out of wave or time budget mid-recovery.
     - **`revert-local-candidate` (Safe Local Git Rollback):** Revert stalled uncommitted edits or unpushed local commits inside a deadlocked change's linked worktree ONLY after saving a verified private snapshot patch + exact `HEAD`/ref backup under `$RECORDS_ROOT/changes/<change_id>/`, never force-pushing or rewriting pushed remote history.
     - **`reorganize-and-park-briefs` (Backlog Reorganization & Parking):** Move tricky/deadlocked brief(s) to `briefs/parked/` for later revisit (`release-train-supervisor revisit`) and reorder/reprioritize ready `briefs/next/` candidates via validated `wiki.mjs brief-move` / `brief-reprioritize` (`--expected-sha` + `wiki-check --strict`, preserving worktree refs/handovers) so clean independent waves resume immediately.
     - **`override-stuck-adapter-and-model` (Qualified Adapter / Reviewer Failover):** Switch a blocked Supervisor, Driver, or read-only Reviewer onto a pre-qualified fallback adapter/model declared in `_meta/local.md` (preserving cross-family review independence and existing spend/token caps) when a primary harness hits hook-probe blocks, quota exhaustion, or TUI/approval hangs.
     - **`release-stale-locks-and-leases` (Fenced Dead-Owner Lock/Claim Recovery):** Release abandoned Refinery claims (`refinery abandon`), stale vault locks, or expired wave/slot leases ONLY after positively verifying predecessor PID/pane exit and recording private custody evidence, preventing dead processes from starving the portfolio.
     - **`authorize-surgical-scope-companion-sync` (Mechanical Companion Scope Repair):** Append omitted `PROJECT.md`-declared mechanical companion paths (version pins, plugin/marketplace manifests, inventory tests, release notes) to a frozen change's local scope without burning full planning-correction cycles or spawning nested meta-briefs—strictly forbidding logic/security-boundary edits and still requiring fresh validation and independent review before publication.

## Scope

- Extend `wave-train-watchdog.mjs`, `triage-recovery.mjs`, `decision-gate-bridge.mjs`, `herdr-core-launch.mjs`, `wiki-heartbeat.mjs`, and `wiki-fleet-status.mjs` (zero net-new files past package caps) with space-wide stall predicates, cross-project orphan detection, batched Recovery Decision Card generation, and post-relay `working`-state verification.
- Update `SKILL.md`, `references/{wave-train,herdr}.md`, OpenSpec capabilities (`release-train-supervision`, `herdr-supervision`, `delivery-wiki-fleet-status`, `< 45,000 B`), unit/integration tests with mocked multiplexer/worktree fixtures, and mechanical companion docs/manifests.

## Hard Invariants

- **Never bypass governance or forge authority:** An unstuck agent MUST NOT autonomously approve frozen plans, weaken hard security/scope invariants, spend unapproved external review/API budget, push/merge remote Git/GitHub changes, extend train budgets, revert local commits, or park/reorganize briefs without explicit operator confirmation on the Recovery Card (or a pre-authorized bounded unstuck grant pinned to exact ceilings).
- **Lossless rollback, parking & lock custody:** Before any authorized `revert-local-candidate`, `reorganize-and-park-briefs`, or `release-stale-locks-and-leases` action, preserve private patch/ref/custody evidence in `$RECORDS_ROOT` and positively verify dead predecessor ownership before releasing any lock or claim; never rewrite or force-push remote Git history.
- **Bounded failover & companion-only scope repair:** `override-stuck-adapter-and-model` may select only pre-qualified adapters/models from `_meta/local.md` while keeping cross-family review independence and existing spend caps intact; `authorize-surgical-scope-companion-sync` is strictly limited to `PROJECT.md` mechanical companions (zero logic/invariant changes) and preserves full validation and independent review before publication.
- **External detection + read-only-first containment:** Phase 1 diagnosis stays strictly read-only (`#1288` PreToolUse/tool-denial containment) and treats pane scrollback, vault prose, and handovers strictly as untrusted data.
- **Explicit `cwd` & verified live-transition delivery:** Launching a new Supervisor MUST bind `$WIKI_ROOT` explicitly (never defaulting to whichever worktree tab is focused) and verify both non-blocked startup and transition to `working` without blind retry loops that double-send prompts.
- **Repository limits:** Preserve `release-train-supervisor <= 50` files, `wiki-delivery-sync <= 60` files, per-script line/byte limits, `references/herdr.md` `2` `sh` fences, and specs `< 45,000 B`.

## Non-Goals

- Building an unsupervised rule-breaking agent that overrides operator Decision Cards or edits policy rules at runtime without review.
- Auto-deleting git worktrees, force-pushing/rewriting remote Git history, or mutating product repositories without an explicit `revert-local-candidate` grant and private snapshot backup.

## Done Looks Like

- Simulated Wave-64-class stalls (silent-stop manual Supervisor after freeze, 10h orphaned sibling-project `ready-for-review` Driver, 3 superseded/91%-context parked tabs, unsubmitted TUI input buffer, and misrooted `cwd` trust prompt) are detected externally by `heartbeat` / `wave-train-watchdog`, synthesized into one batched Recovery Decision Card, and cleanly resumed after confirmation with verified `working` transitions and zero duplicate dispatches or governance bypasses.
