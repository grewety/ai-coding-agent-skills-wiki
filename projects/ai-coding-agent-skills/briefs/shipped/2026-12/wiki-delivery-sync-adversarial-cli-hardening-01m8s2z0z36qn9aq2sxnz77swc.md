---
title: Change Brief — Wiki Delivery Sync Adversarial Local-CLI Hardening
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-adversarial-cli-hardening
change_id: wiki-delivery-sync-adversarial-cli-hardening-01m8s2z0z36qn9aq2sxnz77swc
github_issue: 138
lane: shipped
status: shipped
stage: finishing
prs: "145, 146"
worktree_head: e4de1dd
next_action: "Waiting for archive closure PR #146 checks to settle and merge"
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: 48722e0
receipt_sha256: none
summary: "Hardened wiki-delivery-sync local-CLI edge cases (scaffold.mjs, wiki-overlap.mjs, wiki.mjs, lib.mjs, wiki-check.mjs) + 32/32 tests"
---

# Change Brief: Wiki Delivery Sync Adversarial Local-CLI Hardening

## Goal
Harden local-CLI edge cases in `skills/delivery-operations/wiki-delivery-sync/scripts/` deferred from Issue `#133` (`[[starter-vault-scaffolder-and-onboarding-guide-01m8kdw9z0gexgz5gxfarpajpj]]`, PR `#134`, operator decisions `I1` and `J1`).

## Scope
- `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`:
  1. Bind `init` to its collision-checked snapshot and `upgrade` to verified manifest + source hashes under `.wiki-scaffold.lock` so concurrent user edits cannot be overwritten.
  2. Compare effective host + `owner/name` together when checking repository uniqueness so one vault can register two distinct providers with the same `owner/name`.
  3. Preserve customized `PROJECT.md` and `TRAIN.md` bytes when migrating a hostless legacy binding to a host-qualified private binding.
  4. Validate `repository_host` whenever the property is present (reject explicit `null`/empty instead of falling back to `github.com`).
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs`:
  1. Require `PROJECT.md` and cross-check its identity against any existing private binding in `_meta/local.md` before allowing a vault-only scope check (preventing a deleted `repository:` field from bypassing native proposal inspection).
  2. Inspect all distinct matching verified worktrees for a change and reject conflicting proposal evidence (or require an explicitly selected authoritative worktree) so Git inventory order cannot hide a conflict.
  3. Include each declared `scope_specs` capability's canonical `openspec/specs/<capability>/` directory in path-overlap comparisons so a spec-only brief conflicts with an explicit path edit to that spec.
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs`:
  1. Pass the verified host through `ghNumbers` / remote queries using a host-qualified repository selector (and leave verification pending for unsupported providers).
  2. Track verified checkout availability separately from primary-branch `HEAD` so an unborn primary branch still enumerates linked worktrees and flags `worktree_head` drift.
- `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs`: validate enumerated `projects/` directory names against the single-component project-key grammar before accepting them (preventing POSIX directory names with literal backslashes from resolving to nested paths).
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs`: report tracked symlinks as structured `unsafe-path` findings inside `checkVault` rather than throwing immediately before remaining checks complete (deferred Low Aikido thread from PR `#134`, `K1`).
- Documentation version references: synchronize remaining `1.2.0` example version strings for `delivery-operations` / `wiki-delivery-sync` with the current package version (deferred Low Aikido thread from PR `#134`, `K1`).
- `tests/delivery-operations.test.mjs`: add focused regression coverage for all deferred hardening cases.

## Hard Invariants
- Keep every script in `skills/delivery-operations/wiki-delivery-sync/scripts/` `<= 55,000` bytes.
- Preserve existing cross-platform (`linux`, `darwin`, `win32`) behavior and zero-finding `opengrep` / `skills-guard` status.

## Non-Goals
- No changes to vault layout, starter zip schema, or OpenSpec delivery control plane.

## Done Looks Like
- All four deferred hardening cases fail closed with deterministic errors and focused regression tests.
- All repository verification gates pass with zero new findings.
