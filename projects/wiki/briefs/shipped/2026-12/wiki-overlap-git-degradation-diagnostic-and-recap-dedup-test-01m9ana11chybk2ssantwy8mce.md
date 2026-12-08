---
title: Change Brief — Overlap Git-Fallback Diagnostic, Shipped-ID Contract, and Recap Dedup Test
type: brief
project: wiki
slug: wiki-overlap-git-degradation-diagnostic-and-recap-dedup-test
change_id: wiki-overlap-git-degradation-diagnostic-and-recap-dedup-test-01m9ana11chybk2ssantwy8mce
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W25-C implementing & verifying locally
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/wiki-overlap.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 80fb83da6b4fe8cae8ee25a9683ce47604279418
receipt_sha256: none
summary: "Surface degraded Git-inventory fallback in wiki-overlap readiness lint, clarify planned-directory guidance, document auditWave shippedIds contract, and verify wave-recap --prune-pitfalls warning dedup (41/41 tests in worktree + 34/34 external CWD, Claude Opus 5.5 R1 approve 80fb83d)."
---

# Change Brief: Overlap Git-Fallback Diagnostic, Shipped-ID Contract, and Recap Dedup Test

## Goal

Close all four low-severity advisories from Wave 24-C Claude Opus 5.5 R1 review (`58d23ae`):

1. **Surface degraded Git-inventory fallback visibly in `scripts/wiki-overlap.mjs` (closes W24-C R1 Low #2):**
   - When `loadProjectRepoContext` falls back to filesystem-only mode in readiness lint because `git rev-parse` / `git ls-files` failed or spawning git threw, emit an explicit readiness diagnostic noting that the Git inventory is unavailable (instead of silently misclassifying tracked-but-deleted paths as possible typos / planned new files).
2. **Keep planned-directory readiness warnings crisp and unambiguous (`scripts/wiki-overlap.mjs`, closes W24-C R1 Low #1):**
   - Verify planned new directories vs. typos in `lintNextBriefs` so readiness guidance stays accurate without introducing unnecessary `doctor` / `wave-close` noise when git inventory is available.
3. **Document `shippedIds` caller contract (`scripts/wiki-wave-recap.mjs`, closes W24-C R1 Low #3):**
   - Add a concise JSDoc note on `auditWave` (and `auditPitfalls` if applicable) documenting that an explicit caller-supplied `shippedIds` Set MUST match the same vault root and shipped-brief set (and is treated as read-only).
4. **Add `wave-recap --prune-pitfalls` dedup unit test (`scripts/wiki.test.mjs`, closes W24-C R1 Low #4):**
   - Add a unit test verifying that `wave-recap --prune-pitfalls` emits the malformed shipped-brief diagnostic stderr warning exactly once per run (matching the existing `wave-close` dedup assertion), plus unit test coverage for the Git-inventory fallback diagnostic, passing from both worktree CWD and external CWD.

## Problem Statement

Observed in Wave 24-C Claude Opus 5.5 R1 review (`58d23ae`):
- `loadProjectRepoContext` silently degraded to filesystem-only checks on git failure without emitting a diagnostic.
- `auditWave` trusted caller-supplied `shippedIds` without an explicit contract comment.
- `scripts/wiki.test.mjs` verified `shippedIds` warning dedup on `wave-close` but not on `wave-recap --prune-pitfalls`.

## Scope

1. Update `scripts/wiki-overlap.mjs` for visible Git-inventory fallback diagnostics and clean planned-directory readiness guidance.
2. Add concise JSDoc contract note in `scripts/wiki-wave-recap.mjs`.
3. Add unit test coverage in `scripts/wiki.test.mjs` verified from both worktree CWD and external CWD plus `node scripts/wiki-check.mjs --strict`.

## Hard Invariants

- Strictly backward compatible for `wave-plan`, `wave-recap`, `wave-close`, `overlap-check`, and `wiki-check`.
- Never removes `[external]` rules or rules linked to non-shipped briefs.
- Full `node --test scripts/*.test.mjs` (both worktree and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `wiki-overlap.mjs` emits an explicit diagnostic whenever Git inventory degrades, `wiki-wave-recap.mjs` documents the `shippedIds` contract, `scripts/wiki.test.mjs` proves `shippedIds` dedup on both `wave-recap --prune-pitfalls` and `wave-close`, and all tests + `wiki-check --strict` pass cleanly.
