---
title: Change Brief — Explicit Shipped-ID Dedup, Overlap Scope Hint, and Companion Registry
type: brief
project: wiki
slug: wiki-explicit-shipped-ids-dedup-and-scripts-agents-companion
change_id: wiki-explicit-shipped-ids-dedup-and-scripts-agents-companion-01m9ahkvd9z5j0h8q9hm34hsy0
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W24-C implementing explicit shippedIds dedup, overlap scope hint, and PROJECT.md companion registration
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/wiki-wave-recap.mjs, scripts/wiki-overlap.mjs, scripts/wiki.mjs, scripts/wiki.test.mjs, projects/ai-coding-agent-skills/PROJECT.md
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 58d23ae
receipt_sha256: none
summary: "Pass shippedIds explicitly across wiki-wave-recap/wiki.mjs (removing WeakMap cache and unused param), refine wiki-overlap missing-scope readiness hints, and register scripts/AGENTS.md in ai-coding-agent-skills parallel_companions (33/33 tests in both CWDs, Claude Opus 5.5 R1 approve)."
---

# Change Brief: Explicit Shipped-ID Dedup, Overlap Scope Hint, and Companion Registry

## Goal

Close all four low-severity advisories from Wave 23-C Claude Opus 5.5 R1 review (`45c617a`) and register `scripts/AGENTS.md` in `projects/ai-coding-agent-skills/PROJECT.md` `parallel_companions`:

1. **Replace hidden `WeakMap` buffer-identity cache with explicit `shippedIds` passing (`scripts/wiki-wave-recap.mjs`, `scripts/wiki.mjs`):**
   - Return `shippedIds` explicitly from `planPitfallsPrune` and accept an explicit optional `shippedIds` option in `auditWave` / `auditPitfalls`, removing both the hidden module-level `WeakMap` keyed by `Buffer` identity and the unused `sharedShippedIds` third parameter (closes W23-C R1 Claude Lows #1–#2).
   - Keep the no-prune return shape clean and explicitly covered by unit tests (closes W23-C R1 Claude Low #3).
2. **Refine missing-scope readiness hint (`scripts/wiki-overlap.mjs`):**
   - Apply clear missing-scope guidance consistently (distinguishing tracked-in-git-but-deleted paths from untracked planned new files / typos where cheap and deterministic; closes W23-C R1 Claude Low #4).
3. **Register `scripts/AGENTS.md` in `projects/ai-coding-agent-skills/PROJECT.md` `parallel_companions`:**
   - Wave 23-A and Wave 23-B both updated `scripts/AGENTS.md` (clean auto-merge on rebase); listing `scripts/AGENTS.md` in `parallel_companions` makes companion-rebase expectations explicit in `overlap-check`.
4. **Unit tests (`scripts/wiki.test.mjs`):**
   - Verify explicit `shippedIds` dedup across both `wave-recap` and `wave-close`, no-prune return shape, and refined missing-scope warning wording (from both worktree CWD and external CWD).

## Problem Statement

Observed in Wave 23-C Claude Opus 5.5 R1 review (`45c617a`) and Wave 23 parallel integration:
- `wiki-wave-recap.mjs` hid `shippedPitfallIds` dedup behind a `Buffer`-identity `WeakMap` while leaving an unused `sharedShippedIds` parameter.
- `wiki-overlap.mjs` only attached `(possible typo or planned new file)` to declared file scopes and showed `planned new file` even for tracked-in-git missing paths.
- `scripts/AGENTS.md` was edited by both parallel Wave 23 product PRs and is not yet listed in `projects/ai-coding-agent-skills/PROJECT.md` `parallel_companions`.

## Scope

1. Update `scripts/wiki-wave-recap.mjs` and `scripts/wiki.mjs` for explicit `shippedIds` passing.
2. Update `scripts/wiki-overlap.mjs` for consistent missing-scope readiness guidance.
3. Add `scripts/AGENTS.md` to `projects/ai-coding-agent-skills/PROJECT.md` `parallel_companions` and conflict playbook row.
4. Add unit tests in `scripts/wiki.test.mjs` verified from both worktree CWD and external CWD plus `node scripts/wiki-check.mjs --strict`.

## Hard Invariants

- Backward compatible for `wave-plan`, `wave-recap`, `wave-close`, `overlap-check`, and `wiki-check`.
- Never removes `[external]` rules or rules linked to non-shipped briefs.
- Full `node --test scripts/*.test.mjs` (both worktree and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `wiki-wave-recap.mjs` passes `shippedIds` explicitly with zero hidden `WeakMap` or dead parameters, `wiki-overlap.mjs` emits accurate missing-scope hints, `scripts/AGENTS.md` is listed in `parallel_companions`, and all `scripts/*.test.mjs` tests + `wiki-check --strict` pass cleanly.
