---
title: "Change Brief — Enforce 0600 modes on rotation handover files and clarify fleet-status diagnostics & idle provenance"
type: brief
project: ai-coding-agent-skills
slug: rotation-handover-private-modes-and-fleet-status
change_id: rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz
github_issue: null
track: loop-improvement
priority: 16
depends_on: dual-model-brief-review-and-dedupe-gate-01mb3r948353jpwdqk2qchv5pz
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki-fleet-status
lane: later
status: brief
stage: brief
prs: []
next_action: "Dual-model verify rewritten brief for Wave 59"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Enforce 0600 Modes on Rotation Handover Files & Clarify `fleet-status` Diagnostics and Idle Provenance

> Consolidates `fleet-status-idle-records-provenance-01mb33xkkj6r4gzqvrrejfcfd5` into `rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz` (same owning file `wiki-fleet-status.mjs`, same spec `delivery-wiki-fleet-status`, same test `tests/wiki-fleet-status.mjs`).
> Observed live during Wave 57: `lib.mjs` `atomicWrite` wrote `waves/wave-*/handover.md` and `rotation-prompt.md` with permissive `0664` modes under `umask 002`, triggering `Unsafe record permissions` in `wiki-fleet-status.mjs`.

## Goal

1. Add a dedicated private-write helper in `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs` (used explicitly by `wiki-wave.mjs` and `session-rotation.mjs` without altering non-private `atomicWrite` callers) so all `waves/<wave>/` artifacts (`handover.md`, `rotation-prompt.md`) are created atomically with `0700` directories and `0600` files from initial temp-file creation—failing closed if existing parents/files have unsafe modes or symlinks.
2. Enhance `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs` (and `openspec/specs/delivery-wiki-fleet-status/spec.md`) with backward-compatible schema-v1 additive diagnostics:
   - Emit validated relative identifiers (e.g., `waves/wave-57/handover.md`) and actionable remediation hints on `Unsafe record permissions` without exposing absolute `$RECORDS_ROOT` paths.
   - Preserve `handover-without-grant` unverified status and zero inferred grant authority (matching the existing contract), while emitting an additive advisory classification distinguishing clean rotation handovers (absent runner mutation artifacts `state.json`/`runner.lock`/`runner-slot.json`) from ungranted runner mutations.
   - Emit an explicit backward-compatible provenance/severity classification distinguishing an uninitialized default `$RECORDS_ROOT/<project>` `ENOENT` on a verified idle project (`lanes.now === 0`) from a missing explicitly configured `records_root` (which must remain an actionable error).

## Scope

- Update `lib.mjs`, `wiki-wave.mjs`, `session-rotation.mjs`, `wiki-fleet-status.mjs`, `wiki-delivery-sync/SKILL.md`, `openspec/specs/delivery-wiki-fleet-status/spec.md`, `tests/wiki-fleet-status.mjs`, and `tests/delivery-operations.test.mjs` (extracting a small helper if needed to stay `<= 900` lines/file and `<= 60` files in `wiki-delivery-sync`), plus pre-approved mechanical companions.

## Hard Invariants

- Never weaken `privateEntry` `(mode & 0o077) === 0` enforcement, symlink rejection, or Windows ACL checks, and never disclose machine-local absolute paths in diagnostics output.
- Never synthesize or infer a `grant.json` from a `handover.md` file; preserve schema-v1 compatibility (`null` vs `0`, unverified status on missing grant).
- Only classify idle default `ENOENT` as benign when lane inventory is verified and `lanes.now === 0`; explicit missing overrides, symlinks, unsafe modes, and corrupt evidence always remain actionable errors.

## Non-Goals

- Auto-repairing permissions on read-only `fleet-status` inspection or changing `release-train-supervisor` tick/grant schemas.

## Done Looks Like

- `wave-plan --emit-rotation` and `session-rotation.mjs` always write `0600` files in `0700` directories across `umask 002/022/077`, `fleet-status` emits validated relative identifiers, advisory rotation provenance, and default-idle `ENOENT` provenance under schema v1, and all tests + `check:candidate` pass cleanly.
