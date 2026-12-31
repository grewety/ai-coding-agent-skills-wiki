---
title: "Change Brief — Enforce 0600 modes on rotation handover files and clarify fleet-status diagnostics & idle provenance"
type: brief
project: ai-coding-agent-skills
slug: rotation-handover-private-modes-and-fleet-status
change_id: rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz
github_issue: 1292
track: loop-improvement
priority: 16
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation-adapters.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/delivery-operations.md, docs/claude-installation.md, docs/environment-preparation.md, docs/openspec-installation.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki-fleet-status
lane: shipped
status: shipped
stage: pr-open
prs: "1294"
next_action: "Watch PR #1294 3-OS CI and merge when green"
worktree_head: 0473d3db077c223b63d895bf2db02107141d63c2
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 46f9798488c90c11557c127418c93f0fb7e8fac0922c2a21e7eb831fc214de8f
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 46f9798488c90c11557c127418c93f0fb7e8fac0922c2a21e7eb831fc214de8f
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 22ae0901f07e6e85659870473ef0a0fe18cf7c42
review_gates_required: none
receipt_sha256: none
summary: "PR #1294 merged (22ae0901) and archived (PR #1295, fd7ef4dc); wiki-delivery-sync 1.49.0 shipped across clean vaults."
---

# Change Brief: Enforce 0600 Modes on Rotation Handover Files & Clarify `fleet-status` Diagnostics and Idle Provenance

> Consolidates `fleet-status-idle-records-provenance-01mb33xkkj6r4gzqvrrejfcfd5` into `rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz` (same owning file `wiki-fleet-status.mjs`, same spec `delivery-wiki-fleet-status`, same test `tests/wiki-fleet-status.mjs`).
> Observed live during Wave 57: `wiki-wave.mjs` `emitWave` used `lib.mjs` `atomicWrite` to write `waves/wave-*/handover.md` and `rotation-prompt.md` with permissive `0664` modes under `umask 002`, triggering `Unsafe record permissions` in `wiki-fleet-status.mjs`.

## Goal

1. Place a private atomic write helper in `session-rotation-adapters.mjs` (composing existing `record-io.mjs` `publishBytes` / `verifyPrivateDirectory` without mutating byte-identical `record-io.mjs` or adding bloat to `lib.mjs`) and use it in `wiki-wave.mjs` `emitWave` (supporting explicit CLI output paths by checking `0700`/owner-private mode on the target parent dir plus `waves/` when writing under `waves/<wave>/`, while preserving `assertUnlinkedPath` across the full path). Also close the intermediate `waves/` `verifyPrivateDirectory` gap and pre-existing unsafe destination mode check in `session-rotation.mjs:668-677`, applying POSIX modes on POSIX and verified ACL privacy on Windows.
2. Enhance `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs` (and `openspec/specs/delivery-wiki-fleet-status/spec.md`) with backward-compatible schema-v1 additive diagnostics:
   - Emit validated sanitized relative identifiers covering all private `records_root` entries (e.g., `"."` / `"records_root"` for root, validated POSIX relative paths for `inbox/<note>`, `portfolio-<project>-budget.json`, `waves/wave-*/handover.md`, redacting untrusted control/path characters) and actionable remediation hints on `Unsafe record permissions` while preserving the existing schema-v1 `vault` identifier contract and never disclosing private `records_root`, binding paths, or record contents (preserving subprocess-free Windows fleet inspection).
   - Preserve `train.state: "unverified"`, `train.reason: "handover-without-grant"`, existing train-state precedence (`invalid-evidence` on ungranted `waves/wave-*/state.json`, `runner.lock`, claim/settlement/extension/receipt conflicts, and newly checked `<change_id>/runner-slot.json` and `waves/<wave_id>.json`), null bounds, and independent pause observations, while emitting an explicit additive advisory classification on clean `handover-without-grant` (absent runner mutation artifacts).
   - Use the resolved ADR 005 project root (`standaloneRoots` / `recordsDirectory`) without appending another component, preserve explicit/platform-specific binding provenance and verified optional-lane absence, and retain `null` `train`/`budget`/`inbox.pending_notes` while attaching an additive provenance/severity field distinguishing uninitialized default `$RECORDS_ROOT/<project>` `ENOENT` on a verified idle project (`lanes.now === 0`) from an unavailable parent or explicit missing `records_root` override.

## Scope

- Update `session-rotation-adapters.mjs`, `wiki-wave.mjs`, `session-rotation.mjs`, `wiki-fleet-status.mjs` (registering any extracted helper in `wiki-runtime.mjs` only if needed within `<= 60` files, or keeping extraction within `session-rotation-adapters.mjs` and existing files `<= 900` lines / `<= 50,000` B hard cap), `lib.mjs`, `scaffold.mjs`, `wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `openspec/specs/delivery-wiki-fleet-status/spec.md`, `tests/wiki-fleet-status.mjs`, and synchronized tests/companions (`delivery-operations.test.mjs`, `delivery-operations-env-probe.test.mjs`, `delivery-operations-portfolio.test.mjs`, `delivery-operations-wave-train.mjs`, `wiki-oss-pr-lifecycle.mjs`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `docs/*`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, packaging/installer/doc/release-notes tests).

## Hard Invariants

- Never weaken `privateEntry` `(mode & 0o077) === 0` enforcement, symlink rejection, or Windows ACL checks, and never disclose private `records_root` paths or record contents in diagnostics output.
- Never synthesize or infer a `grant.json` from a `handover.md` file; preserve schema-v1 compatibility (`null` vs `0`, unverified status on missing grant) and subprocess-free Windows fleet inspection.
- Only classify idle default `ENOENT` as benign advisory when lane inventory is verified and `lanes.now === 0`; explicit missing overrides, symlinks, unsafe modes, ungranted runner mutations (`runner-slot.json`, `state.json`, `runner.lock`, `waves/<wave>.json`), and corrupt evidence always remain errors / `invalid-evidence`.
- Sequence after `default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc` merges, preserving its policy/isolation/all-project-planning behavior and keeping `record-io.mjs` byte-identical unless updated across both packages.

## Non-Goals

- Auto-repairing permissions on read-only `fleet-status` inspection or changing `release-train-supervisor` tick/grant schemas.

## Done Looks Like

- `wave-plan --emit-rotation` and `session-rotation.mjs` always write `0600` files in `0700` directories across `umask 002/022/077` (and verified Windows ACLs), `fleet-status` emits validated relative identifiers, additive clean-handover advisory classification, `runner-slot.json`/`waves/<wave>.json` conflict checks, and default-idle `ENOENT` provenance under schema v1, and all tests + `check:candidate` pass cleanly across Linux, macOS, and Windows.
