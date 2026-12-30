---
title: Change Brief — Isolate default standalone records_root per vault for self-referential projects/wiki
type: brief
project: ai-coding-agent-skills
slug: vault-scoped-wiki-records-root
change_id: vault-scoped-wiki-records-root-01mb3nwb13v6tyf7k6e977w46p
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, openspec/specs/xdg-records-layout/spec.md, openspec/specs/delivery-wiki-fleet-status/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, tests/wiki-fleet-status.mjs, tests/xdg-records.test.mjs, packages/delivery-wiki-cli/package.json, README.md, CHANGELOG.md
scope_specs: xdg-records-layout, delivery-wiki-fleet-status, delivery-wiki-onboarding
lane: later
status: brief
stage: brief
priority: 30
depends_on: none
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Isolate default standalone records_root per vault for self-referential projects/wiki

> Cross-wiki feedback submitted from a downstream delivery-wiki vault after `fleet-status` surfaced another vault's `wiki` inbox note as `pending_notes: 1`.

## Goal

Eliminate cross-vault private state collisions for the self-referential `projects/wiki/` (`project_key: wiki`) project across multiple delivery-wiki vaults on the same host by scoping default `standaloneRoots` (and/or `_meta/local.md` scaffolding + collision detection) by canonical vault identity rather than the bare literal string `"wiki"`.

### Observed Problem

- Every delivery-wiki vault uses `projects/wiki/` (`project_key: wiki`) as a self-link representing *that* vault's own control-plane work.
- In `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs` (`recordsDirectory()`), `wiki-env-probe.mjs`, and `wiki-contribution-intake.mjs`, when `_meta/local.md` omits an explicit `records_root` binding for `project_key: wiki`, resolution falls back to `standaloneRoots("wiki", ...)` → `<state-base>/openspec-delivery/wiki`.
- Because that fallback path is keyed solely by `"wiki"` with no vault discriminator, **every** delivery-wiki vault on the same machine without an explicit per-vault `records_root` binding silently shares the same `wiki/inbox/`, `wiki/waves/`, and `wiki/budget` directories.
- Consequence: a pending inbox note written for Vault A's self-referential `wiki` project appears as `inbox.pending_notes: 1` on Vault B in `fleet-status --json` (and train/budget/handover files can collide across unrelated vaults).

### Preferred Resolution Precedence (operator-agreed)

Resolve `records_root` for the self-referential `project_key: wiki` in strict precedence order:
1. **Explicit `_meta/local.md` override:** Honor `records_root_<platform>` / `records_root` when declared for `project_key: wiki` (highest precedence).
2. **Stable vault identity (`vault_id` or `repository` in `projects/wiki/PROJECT.md`):** Derive a deterministic, vault-unique slug/hash from the vault's declared identity so default state survives local directory renames and stays consistent across linked worktrees with zero cross-vault coordination.
3. **Canonical vault path hash fallback (`<vault-basename>-<short-sha256(canonicalPath)>`):** Fall back to a canonical-path hash (matching `.vault-state-<hash>`) for newly initialized local-only vaults that do not yet declare a `vault_id` or `repository`.

### Companion Guardrails

- **Collision detection (`fleet-status` / `doctor`):** Emit an actionable, privacy-safe diagnostic whenever two registered vaults resolve to the same `records_root` path.
- **Backward-compatible migration / readback:** Detect and report legacy notes or state under unscoped `<state-base>/openspec-delivery/wiki/` without silently dropping or misattributing pending inbox notes.

## Scope

- `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs`, `scaffold-paths.mjs`, `wiki-fleet-status.mjs`, `wiki-env-probe.mjs`, `wiki-contribution-intake.mjs` — vault-scope default `standaloneRoots` for `project_key: wiki` (or require/resolve vault-qualified key consistently across all readers/writers) and detect cross-vault `records_root` collisions in `fleet-status` / `doctor`.
- `openspec/specs/xdg-records-layout/spec.md`, `openspec/specs/delivery-wiki-fleet-status/spec.md`, `openspec/specs/delivery-wiki-onboarding/spec.md` — specify multi-vault isolation for self-referential `projects/wiki` records roots and legacy-directory migration/diagnostics.
- `tests/xdg-records.test.mjs`, `tests/wiki-fleet-status.mjs` — add deterministic multi-vault tests verifying two distinct delivery-wiki vaults with `projects/wiki/` never share `inbox.pending_notes`, `train`, or `budget` state when using default `records_root`, while explicit overrides and legacy diagnostics behave predictably.

## Hard Invariants

- Never break explicit per-project `records_root` / `records_root_<platform>` bindings declared in `_meta/local.md`.
- Never silently delete, overwrite, or hide existing pending notes under legacy `<state-base>/openspec-delivery/wiki/inbox/`.
- Preserve `fleet-status` schema v1 backward compatibility and zero private-path disclosure in diagnostics.
- Keep cross-platform path derivation deterministic across Linux, macOS, and Windows (case-insensitive path normalization where applicable).

## Non-Goals

- Renaming `projects/wiki/` inside tracked delivery-wiki vaults (keep the portable `projects/wiki` self-project convention intact).
- Changing non-`wiki` project default `standaloneRoots(<project>)` layout unless needed for consistency.

## Done Looks Like

- Two separate delivery-wiki vaults on the same host both containing `projects/wiki/` resolve distinct default `records_root` directories; a pending note in Vault A's `wiki` inbox never appears as `pending_notes` on Vault B in `fleet-status --json`.
- `doctor` and `fleet-status` surface an actionable, privacy-safe diagnostic if two vaults explicitly bind the same `records_root` or if legacy unscoped `wiki/` state still exists.
- `tests/xdg-records.test.mjs` and `tests/wiki-fleet-status.mjs` pass on Linux, macOS, and Windows with full `openspec validate --strict` and `npm test` green.
