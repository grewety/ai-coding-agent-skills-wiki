---
title: Change Brief — Overlap Fallback Diagnostics, Recap Idempotency Test, and Fast-Rebase Playbook
type: brief
project: wiki
slug: wiki-overlap-fallback-detail-and-recap-idempotency-tests
change_id: wiki-overlap-fallback-detail-and-recap-idempotency-tests-01m9ardkms439266j8cnf4xqnm
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W26-C implementing wiki control-plane fixes in linked worktree
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/wiki-overlap.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki.test.mjs, runbooks/supervisor-dispatch.md
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: c6514ba
receipt_sha256: none
summary: "Enriched degraded Git-inventory fallback step/hint diagnostics, self-contained auditPitfalls contract, repeat full-write recap idempotency test, and fast parallel-PR rebase + worktree-lifecycle playbook"
---

# Change Brief: Overlap Fallback Diagnostics, Recap Idempotency Test, and Fast-Rebase Playbook

## Goal

Close all four low-severity advisories from Wave 25-C Claude Opus 5.5 R1 review (`80fb83d`) and codify Wave 25's 6-minute CI speedup in the Supervisor dispatch runbook:

1. **Enrich degraded Git-inventory readiness diagnostics (`scripts/wiki-overlap.mjs`, closes W25-C R1 Lows #1–#2):**
   - Preserve the failing Git step (`rev-parse`, `ls-files`, or spawn error) in `loadProjectRepoContext` readiness fallback and include that cause (plus `repoRoot` / basename context) in the degraded Git-inventory diagnostic so degraded environments are immediately triageable.
   - Keep a neutral kind-aware hint (e.g., `directory (Git status unknown)` / `Git status unknown`) on missing scopes when Git inventory is unavailable so declared directories remain clearly identified without claiming they are typos or planned new files.
2. **Self-contained `auditPitfalls` JSDoc contract (`scripts/wiki-wave-recap.mjs`, closes W25-C R1 Low #4):**
   - State explicitly on `auditPitfalls` that any caller-supplied `shippedIds` Set MUST match the same vault root and shipped-brief set and is treated as read-only (matching `auditWave`).
3. **Assert BOTH full-write idempotency AND standalone `--prune-pitfalls` dedup (`scripts/wiki.test.mjs`, closes W25-C R1 Low #3):**
   - Restore the repeat full `--write-recap --write-briefs --prune-pitfalls` idempotency check (`commit_paths: []` when recap and briefs already exist) alongside the standalone `--prune-pitfalls` single-warning dedup check, plus unit tests covering the enriched Git-inventory failure cause and neutral kind-aware missing-scope hint, passing from both worktree CWD and external CWD.
4. **Codify immediate parallel-PR rebase & worktree-lifecycle hygiene (`runbooks/supervisor-dispatch.md` §2.3 & §7):**
   - Document in §2.3 Finish / §7 Parallel Driver Slots: (a) on strict-up-to-date repositories running 2+ parallel PRs, rebase PR 2 onto `origin/main` immediately after PR 1 merges instead of waiting for PR 2's stale-base CI run to finish (saving ~6m/wave), and (b) create archive/change worktrees via `scripts/worktree-lifecycle.mjs` (when available) so `node_modules` stays linked for `archive-change.mjs` and `check:candidate`.

## Problem Statement

Observed in Wave 25:
- W25-C Claude R1 Lows #1–#4 flagged missing kind-aware neutral hint and failing Git step in degraded `wiki-overlap.mjs`, dropped full-write idempotency assertion in `wiki.test.mjs:1167`, and pointer-only JSDoc on `auditPitfalls`.
- Waiting for PR `#343`'s stale-base CI run before rebasing onto PR `#342` cost an extra ~5m43s CI cycle, and creating the archive worktree with raw `git worktree add` missed `node_modules`.

## Scope

1. Update `scripts/wiki-overlap.mjs` and `scripts/wiki-wave-recap.mjs`.
2. Expand `scripts/wiki.test.mjs` verified from both worktree CWD and external CWD.
3. Add concise Finish/Parallel guidance in `runbooks/supervisor-dispatch.md`.

## Hard Invariants

- Strictly backward compatible for `wave-plan`, `wave-recap`, `wave-close`, `overlap-check`, and `wiki-check`.
- Never removes `[external]` rules or rules linked to non-shipped briefs.
- Full `node --test scripts/*.test.mjs` (both worktree and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `wiki-overlap.mjs` surfaces the failing Git step and neutral kind-aware `(Git status unknown)` hint, `auditPitfalls` JSDoc is self-contained, `wiki.test.mjs` verifies both full-write idempotency and standalone `--prune-pitfalls` dedup in both CWDs, `supervisor-dispatch.md` documents immediate parallel-PR rebase + `worktree-lifecycle.mjs`, and all checks pass cleanly.
