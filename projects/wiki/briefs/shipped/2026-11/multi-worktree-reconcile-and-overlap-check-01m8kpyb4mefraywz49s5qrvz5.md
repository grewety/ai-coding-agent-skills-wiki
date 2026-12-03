---
title: Change Brief — Multi-Worktree Reconcile, Disjoint-Scope Overlap Check, and Parallel Driver Slots
type: brief
project: wiki
slug: multi-worktree-reconcile-and-overlap-check
change_id: multi-worktree-reconcile-and-overlap-check-01m8kpyb4mefraywz49s5qrvz5
github_issue: null
lane: shipped
status: shipped
stage: verified
next_action: Verified (17/17 tests, wiki-check --strict, doctor, reconcile); awaiting commit + brief-ship confirmation
updated: 2026-11-29
shipped_date: 2026-11-29
shipped_commit: d782a82
receipt_sha256: none
summary: "Added multi-worktree reconcile/doctor discovery, read-only overlap-check CLI, parallel Driver slot runbook, and unit tests"
---

# Change Brief: Multi-Worktree Reconcile, Disjoint-Scope Overlap Check, and Parallel Driver Slots

## Goal

Enable one Supervisor session to safely reconcile, validate, and monitor 2+ concurrent Driver sessions across disjoint changes (`briefs/now/<change_id>.md`) without false worktree-drift errors, overlapping file/spec edits, or worker-slot lock contention. **Fail-closed alternative:** reject parallel dispatch whenever scope/spec overlap is detected, a prerequisite is unmerged, or a worktree/slot mapping is ambiguous, sequencing those changes onto single-Driver execution.

## Scope

1. **Multi-Worktree Discovery & Per-Brief Reconciliation (`scripts/wiki.mjs reconcile` & `doctor`):**
   - Replace the single-worktree assumption in `reconcileProject` with `git -C $REPO_ROOT worktree list --porcelain` discovery (plus optional explicit per-change worktree bindings in `_meta/local.md`).
   - Match each active brief in `briefs/now/<change_id>.md` individually to its corresponding linked worktree (`change/<change_id>` or `closure/<change_id>`) and verify its `worktree_head`, cleanliness, and open GitHub issue/PR set without false `not_ancestor` drift when 2+ briefs are active.
2. **Read-Only Disjoint-Scope & Spec Overlap Check (`scripts/wiki.mjs overlap-check` — Stage 2 Milestone 1):**
   - Add a deterministic read-only subcommand (`node scripts/wiki.mjs overlap-check --project <name> <change_id_a> <change_id_b> [...]`) that inspects declared target paths, capability specs, and prerequisite wikilinks across candidate briefs (and frozen OpenSpec `openspec/changes/<change_id>/` inventories when present).
   - Exit `0` with a structured summary only when path prefixes and capability specs are strictly disjoint and no prerequisite brief is still unshipped; exit non-zero naming every conflicting path, spec, or unmet dependency. Selection and checking never mutate state or launch work.
3. **Parallel Driver Slot & Handover Runbook Alignment (`runbooks/supervisor-dispatch.md` & `_meta/local.md` convention):**
   - Document per-Driver worker-slot isolation (`codex-worker-home-1`, `codex-worker-home-2`, or heterogeneous `codex` + `agy` slots) in `runbooks/supervisor-dispatch.md` so `run-implementer.mjs` `slot-<hash>` reservations never serialize concurrent Drivers.
   - Document multiplexed reactive timer wakeups: read `$RECORDS_ROOT/<change_id>/driver-handover.json` for every brief in `briefs/now/` on each check, emit Decision Cards for any Driver at a governance gate without suspending timer chaining for sibling Drivers still `working`.
4. **Tests & Validator Coverage (`scripts/wiki.test.mjs` & `scripts/wiki-check.mjs`):**
   - Add unit/integration fixtures covering 2+ concurrent `briefs/now/` changes with separate linked worktrees, dirty/ahead/missing worktree detection per brief, disjoint vs. overlapping scope/spec checks, and public-repo hygiene (`wiki-check.mjs`).

## Hard Invariants

- Never turn this wiki into a second mutable task list; each Driver's native OpenSpec `tasks.md` remains the sole task authority for its change.
- Approving, unblocking, or finishing Change A never grants plan approval, spend budget, or `finish` authority to Change B; each change binds its own `supervisor-decision.json` to its full `<slug>-<ulid>`.
- Keep all machine-local paths, worker-home directories, and pane IDs exclusively in gitignored `_meta/local.md` (`node scripts/wiki-check.mjs` must pass with zero leaks).

## Non-Goals

- Adding a 4th headless LLM tier between the Supervisor chat and Drivers, or introducing background daemons/databases.
- Replacing target-repo rebase-safe Goal Contract digests (`[[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]]`) or Driver `handover-write` packaging (`[[delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3]]`).

## Done Looks Like

- `node scripts/wiki.mjs reconcile` cleanly validates 0, 1, or 2+ concurrent `briefs/now/` briefs against their respective linked Git worktrees and GitHub issues/PRs.
- `node scripts/wiki.mjs overlap-check` deterministically passes disjoint brief pairs and fails closed on shared file prefixes, shared capability specs, or unshipped prerequisites.
- `node --test scripts/wiki.test.mjs` and `node scripts/wiki-check.mjs` pass with zero failures or warnings.
