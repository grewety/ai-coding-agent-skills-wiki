---
title: Change Brief — Multi-Operator Reconcile Scoping and Git/Ticket Activity Sync
type: brief
project: ai-coding-agent-skills
slug: multi-operator-reconcile-and-ticket-sync
change_id: multi-operator-reconcile-and-ticket-sync-01m8y79d532knt17qt9msxd44y
github_issue: null
lane: parked
status: superseded
superseded_by: "[[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]]"
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-05
---

# Change Brief: Multi-Operator Reconcile Scoping and Git/Ticket Activity Sync

## Superseded Notice

Superseded and delivered by [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]] (shipped 2026-12-05 via [#194](https://github.com/grewety/ai-coding-agent-skills/issues/194), PR #195, and archive PR #196), which implemented scoped local/online `reconcile` (`--change-id`, `--owner` / `WIKI_OPERATOR`, `owner` frontmatter), `overlap-check --online`, multi-OS CI, and native-Windows runtime hardening in `wiki-delivery-sync` `1.8.0`. Retained in `parked/` with `status: superseded` to preserve historical wikilinks.

## Activation Trigger (Historical — Superseded)

Keep this brief **parked** until 2+ independent operators are actively pushing concurrent changes to the same target repository and shared wiki remote and hit real coordination friction (`missing_worktree` drift in `wiki.mjs reconcile` or overlapping scope claims) that cannot be handled cleanly by the lightweight zero-code workflow (per-change wiki branches + GitHub Issues/PRs for in-flight visibility).

## Goal

Enable 2+ independent operators on separate machines to work concurrently on disjoint topics against the same remote target repository and shared delivery wiki without false local worktree drift in `wiki.mjs reconcile`, using Git and ticket links (`github_issue` / PRs) as the lightweight synchronization layer rather than introducing a second task tracker.

## Problem Context

- Today, ADR 004's directory-based lanes and `<slug>-<ulid>` brief identities already allow concurrent brief creation, moves, and closeouts with zero shared-file merge conflicts.
- However, `scripts/wiki.mjs reconcile` validates local linked Git worktrees on the current machine against **every** brief in `projects/<name>/briefs/now/`. When Operator A pushes an active brief with `worktree_head` set to wiki `main`, Operator B's local `reconcile` flags `missing_worktree` drift because Operator A's worktree exists only on Operator A's host.

## Scope (Evaluate Lightweight Option First Upon Promotion)

1. **Option A — Git + Ticket-Synchronized In-Flight Convention (Preferred If Sufficient):**
   - Formalize and document a Git-native convention where active `briefs/now/` live on per-ticket / per-change wiki branches (`change/<change_id>` or `issue-<n>`) while GitHub Issues (`github_issue`) and draft PRs serve as the shared live-claim signal across operators; wiki `main` holds `next/` (with `scope_paths` for `overlap-check`) and `shipped/YYYY-MM/` on closeout.
   - Optionally teach `wiki.mjs overlap-check` / `reconcile --online` to inspect open ticket-linked remote branches or PRs so operators detect overlapping claims without merging unfinished `briefs/now/` states onto `main`.
2. **Option B — Scoped `wiki.mjs reconcile` for Shared `briefs/now/` on `main` (Only If Shared `now/` Is Required):**
   - Support explicit `--change-id <id>` and/or optional public operator scoping (`owner` GitHub handle or ticket assignment) in `wiki.mjs reconcile`, so local worktree verification (`worktree_head` / `missing_worktree`) applies strictly to the current operator's active changes while remote-owned `briefs/now/` entries remain visible to `view` and `overlap-check` and are reconciled online via `github_issue` / `prs` only.
3. **Tests & Documentation:**
   - Add offline fixture tests covering multi-operator `briefs/now/` reconciliation (local vs. remote-owned changes, zero false `missing_worktree` drift, preserved fail-closed drift detection for local changes).
   - Synchronize `wiki-delivery-sync`, `release-train-supervisor`, `docs/delivery-operations.md`, and companion wiki runbooks (`projects/wiki` closeout).

## Hard Invariants

- **Do not build before needed:** Do not promote or implement until real multi-operator concurrency demonstrates that the existing Git branch + GitHub Issue convention is insufficient.
- **Single mutable task authority:** Native OpenSpec `tasks.md` inside each target repository remains the sole mutable task authority; GitHub issues/tickets and wiki briefs never become a second task list.
- **Fail-closed single-operator default:** Default single-operator `reconcile` behavior remains strictly fail-closed on local `missing_worktree` and `orphan_worktree` drift.
- **Public-repo hygiene:** Never store machine names, OS paths, or private usernames in tracked brief frontmatter; any ownership identifier must be a public GitHub handle or ticket/branch reference.

## Non-Goals

- Running a central coordination daemon, lock server, or custom ticket-sync database.
- Replacing GitHub Issues/PRs or Git branches as the cross-operator transport.

## Done Looks Like

- Two independent operators on separate machines can run `node scripts/wiki.mjs reconcile`, `overlap-check`, and `brief-ship` against the same remote wiki and product repository with zero false `missing_worktree` drift and zero conflicting edits on shared wiki files.
- All offline tests and packaging/doc validation gates pass (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`).
