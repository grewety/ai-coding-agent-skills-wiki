---
title: Change Brief — Wiki Readiness Missing-File Warnings, Pitfalls Resilience, and CWD-Independent Tests
type: brief
project: wiki
slug: wiki-readiness-missing-file-lint-and-pitfalls-resilience
change_id: wiki-readiness-missing-file-lint-and-pitfalls-resilience-01m9a8hrrty8s1pzbq49fv2py6
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W22-C implementing missing-file readiness lint, pitfalls resilience, and CWD-independent tests in w22-c
track: loop-improvement
priority: 82
depends_on: none
scope_paths: scripts/wiki-overlap.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 8dbc3c8
receipt_sha256: none
summary: "Warn on missing concrete scope_paths in lintNextBriefs, harden shippedPitfallIds and code-aware fenced/lazy-continuation pitfall pruning, make wiki.test.mjs CWD-independent (31/31 tests, Claude Opus 5.5 R2 approve)."
---

# Change Brief: Wiki Readiness Missing-File Warnings, Pitfalls Resilience, and CWD-Independent Tests

## Goal

Eliminate two Wave 21 wiki control-plane blind spots and close W21-C Claude Opus 5.5 R1 low advisories:
1. **Warn on nonexistent concrete `scope_paths` in `lintNextBriefs` (`scripts/wiki-overlap.mjs`):** Emit a clear readiness warning when a `next/` brief declares a concrete file path (like `.github/workflows/verify-skills.yml`) that does not exist in the target repository checkout (even when its parent directory exists), so misspelled workflow/script paths are caught before wave dispatch rather than silently skipped.
2. **Pitfalls resilience & Markdown lazy-continuation pruning (`scripts/wiki-wave-recap.mjs`):**
   - Restore defensive `try/catch` resilience around per-project `readShippedBriefs` in `shippedPitfallIds` so a malformed file in one project's `briefs/shipped/` lane surfaces a diagnostic without crashing cross-project `wave-recap`.
   - Handle Markdown lazy-continuation lines directly beneath a pruned numbered rule in `planPitfallsPrune` so wrapped prose under a removed rule is cleanly removed alongside indented continuations (while preserving subsequent numbered rules, headings, and `[external]` rules).
3. **CWD-independent `wiki.test.mjs` runner & `untracked_count` coverage (`scripts/wiki.test.mjs`):**
   - Resolve `scripts/wiki.mjs` relative to `import.meta.url` (instead of `process.cwd()`) in `scripts/wiki.test.mjs` `run()` helper so running `node --test <worktree>/scripts/*.test.mjs` from another working directory never silently executes the primary checkout's `scripts/wiki.mjs`.
   - Restore explicit non-zero `untracked_count` assertion coverage in the `wave-recap` pitfalls test alongside the new readiness and continuation tests.

## Problem Statement

Observed during Wave 21:
- `lintNextBriefs` silently skipped nonexistent concrete files whenever their parent directory existed (`scripts/wiki-overlap.mjs:710`), allowing `.github/workflows/verify-skills.yml` (instead of `.github/workflows/ci.yml`) in W21-A's `scope_paths` to pass `wave-plan --readiness-lint` with zero warnings.
- Running `node --test "<worktree>/scripts/*.test.mjs"` from the primary wiki checkout executed the primary checkout's `scripts/wiki.mjs` instead of the worktree's `scripts/wiki.mjs`, causing a false test failure until re-run from the worktree CWD.
- W21-C Claude Opus 5.5 R1 flagged two low advisories in `scripts/wiki-wave-recap.mjs`: `shippedPitfallIds` dropped the old per-project `try/catch`, and `planPitfallsPrune` did not consume unindented lazy-continuation lines directly under a pruned rule.

## Scope

1. Update `lintNextBriefs` in `scripts/wiki-overlap.mjs` to emit a clear readiness warning for nonexistent concrete files under existing directories (while keeping planned directories and explicitly valid existing files clean).
2. Harden `shippedPitfallIds` and `planPitfallsPrune` in `scripts/wiki-wave-recap.mjs` for per-project error resilience and lazy-continuation cleanup.
3. Make `scripts/wiki.test.mjs` CWD-independent via `import.meta.url` and add unit tests covering missing concrete `scope_paths` warnings, resilient `shippedPitfallIds`, lazy-continuation pruning, and non-zero `untracked_count`.

## Hard Invariants

- Strictly preserves backward compatibility for `wave-plan`, `wave-recap`, `wave-close`, `overlap-check`, and `wiki-check`.
- Never removes `[external]` rules or rules linked to non-shipped briefs.
- Full `node --test scripts/*.test.mjs` (from BOTH worktree CWD and an external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `wave-plan --readiness-lint` warns on misspelled nonexistent concrete file paths in `scope_paths`.
- `scripts/wiki-wave-recap.mjs` survives malformed shipped-lane entries and cleanly strips lazy continuations on pruned rules.
- `node --test <path>/scripts/*.test.mjs` passes identically from any working directory, and `node scripts/wiki-check.mjs --strict` passes cleanly.
