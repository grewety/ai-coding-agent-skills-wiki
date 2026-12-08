---
title: Change Brief — ASCII Unknown-Status Hints, Byte-Exact Recap Idempotency Test, and Parallel Companions
type: brief
project: wiki
slug: wiki-ascii-unknown-hints-idempotency-bytes-and-companions
change_id: wiki-ascii-unknown-hints-idempotency-bytes-and-companions-01m9awc3rmyhh6xbjfvq5j2g8c
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: f3241daf0b6428e9a4c3297556709ac07570c4aa
next_action: Driver W27-C implementing wiki changes and dual-CWD tests in isolated worktree
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/wiki-overlap.mjs, scripts/wiki.test.mjs, projects/ai-coding-agent-skills/PROJECT.md
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 0d733acdd413ec4c48a5cd5aac20d76d983b0aea
receipt_sha256: none
summary: "Unified ASCII unknown-status hints, byte-exact recap idempotency + single-warning test, CWD-independent session-rotation fixture, and wiki companion paths in PROJECT.md (41/41 dual-CWD tests, Claude Opus 5.5 R1 approve)"
---

# Change Brief: ASCII Unknown-Status Hints, Byte-Exact Recap Idempotency Test, and Parallel Companions

## Goal

Close the remaining Wave 26-C Claude Opus 5.5 R1 low advisories and add the two `wiki-delivery-sync` companion paths observed in Wave 26-B to `projects/ai-coding-agent-skills/PROJECT.md`:

1. **Unify ASCII neutral unknown-status hints (`scripts/wiki-overlap.mjs`, closes W26-C R1 Low #2):**
   - Format missing-scope hints when Git inventory is unavailable using consistent ASCII parenthetical phrasing (`(directory, Git status unknown)` / `(file, Git status unknown)` or `(Git status unknown)`) without mixing a non-ASCII em dash `—` on directories and parentheses on files.
2. **Strengthen repeat full-write recap idempotency assertions (`scripts/wiki.test.mjs`, closes W26-C R1 Low #3):**
   - Assert byte-for-byte unchanged contents for `runbooks/pitfalls.md`, the written recap file, and any generated briefs plus single stderr warning emission on the repeat `--write-recap --write-briefs --prune-pitfalls` run, and update degraded-hint tests for the unified ASCII format.
   - Verify all tests pass from both worktree CWD and external CWD.
3. **Update `projects/ai-coding-agent-skills/PROJECT.md` `parallel_companions`:**
   - Add `tests/wiki-bootstrap-installers.test.mjs` and `packages/delivery-wiki-cli/package.json` to `parallel_companions` (and its Conflict Playbook row) so future parallel waves involving `wiki-delivery-sync` version bumps declare them deterministically.

## Problem Statement

Observed in Wave 26:
- W26-C Claude R1 Low #2 noted `scripts/wiki-overlap.mjs` used `" — directory (Git status unknown)"` (non-ASCII em dash) vs `" (Git status unknown)"`.
- W26-C Claude R1 Low #3 noted the repeat full-write recap idempotency test checked `commit_paths: []` without asserting byte-for-byte unchanged files or single warning output.
- Wave 26-B updated `tests/wiki-bootstrap-installers.test.mjs` and `packages/delivery-wiki-cli/package.json` during `wiki-delivery-sync` `1.10.2 -> 1.10.3`, neither of which was listed in `PROJECT.md` `parallel_companions`.

## Scope

1. Update `scripts/wiki-overlap.mjs` for unified ASCII unknown-status hints.
2. Strengthen `scripts/wiki.test.mjs` assertions (verified in both worktree CWD and external CWD).
3. Add `tests/wiki-bootstrap-installers.test.mjs` and `packages/delivery-wiki-cli/package.json` to `projects/ai-coding-agent-skills/PROJECT.md`.

## Hard Invariants

- Strictly backward compatible for `wave-plan`, `wave-recap`, `wave-close`, `overlap-check`, and `wiki-check`.
- Full `node --test scripts/*.test.mjs` (both CWDs) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- Unknown-status hints use consistent ASCII parenthetical formatting, repeat full-write recap idempotency verifies byte-exact stability and single warning output across both CWDs, `PROJECT.md` declares both wiki companion files, and all checks pass.
