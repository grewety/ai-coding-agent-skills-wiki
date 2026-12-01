---
title: Change Brief — Wiki Delivery Sync Adversarial Local-CLI Hardening
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-adversarial-cli-hardening
change_id: wiki-delivery-sync-adversarial-cli-hardening-01m8s2z0z36qn9aq2sxnz77swc
github_issue: null
lane: later
status: brief
updated: 2026-12-01
---

# Change Brief: Wiki Delivery Sync Adversarial Local-CLI Hardening

## Goal
Harden four local-CLI edge cases in `skills/delivery-operations/wiki-delivery-sync/scripts/` deferred from Issue `#133` (`[[starter-vault-scaffolder-and-onboarding-guide-01m8kdw9z0gexgz5gxfarpajpj]]`, PR `#134`, operator decision `I1`).

## Scope
- `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`: bind `init` to its collision-checked snapshot and `upgrade` to verified manifest + source hashes under `.wiki-scaffold.lock` so concurrent user edits cannot be overwritten.
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs`:
  1. Require `PROJECT.md` and cross-check its identity against any existing private binding in `_meta/local.md` before allowing a vault-only scope check (preventing a deleted `repository:` field from bypassing native proposal inspection).
  2. Inspect all distinct matching verified worktrees for a change and reject conflicting proposal evidence (or require an explicitly selected authoritative worktree) so Git inventory order cannot hide a conflict.
- `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs`: validate enumerated `projects/` directory names against the single-component project-key grammar before accepting them (preventing POSIX directory names with literal backslashes from resolving to nested paths).
- `tests/delivery-operations.test.mjs`: add focused regression coverage for all four hardening cases.

## Hard Invariants
- Keep every script in `skills/delivery-operations/wiki-delivery-sync/scripts/` `<= 55,000` bytes.
- Preserve existing cross-platform (`linux`, `darwin`, `win32`) behavior and zero-finding `opengrep` / `skills-guard` status.

## Non-Goals
- No changes to vault layout, starter zip schema, or OpenSpec delivery control plane.

## Done Looks Like
- All four deferred hardening cases fail closed with deterministic errors and focused regression tests.
- All repository verification gates pass with zero new findings.
