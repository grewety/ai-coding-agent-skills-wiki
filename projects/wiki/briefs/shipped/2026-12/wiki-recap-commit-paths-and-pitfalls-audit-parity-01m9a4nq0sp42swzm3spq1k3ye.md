---
title: Change Brief — Wave Recap Commit Paths and Pitfalls Audit Parity
type: brief
project: wiki
slug: wiki-recap-commit-paths-and-pitfalls-audit-parity
change_id: wiki-recap-commit-paths-and-pitfalls-audit-parity-01m9a4nq0sp42swzm3spq1k3ye
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W21-C executing in linked worktree
track: loop-improvement
priority: 82
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 931e394
receipt_sha256: none
summary: "Wave 21 shipped 6-shard Windows/3-shard macOS CI + 3-way delivery-operations test split (#322), zero repo headroom alerts + CLI --help + review guards (#323), combined archive (#324), and wiki wave-recap commit_paths + pitfalls audit parity (931e394)"
---

# Change Brief: Wave Recap Commit Paths and Pitfalls Audit Parity

## Goal

Close the two low-severity correctness/ergonomics advisories flagged during Wave 20-C independent Claude Opus 5.5 review in `ai-coding-agent-skills-wiki`:
1. **Complete `commit_paths` in `wave-recap` (`scripts/wiki.mjs`):** When `wave-recap` runs with `--write-recap`, `--write-briefs`, and/or `--prune-pitfalls`, include ALL written/modified tracked wiki paths (`logs/wave-recaps/...`, newly written `briefs/later/...`, and `runbooks/pitfalls.md` when pruned) in the returned `commit_paths` array so callers passing `commit_paths` to `git commit --only` never leave written recap or brief files uncommitted.
2. **Cross-project parity & safe continuation handling in `auditPitfalls` / `planPitfallsPrune` (`scripts/wiki-wave-recap.mjs`):**
   - Align shipped-brief discovery between `auditPitfalls` and `planPitfallsPrune` so both inspect valid project directories consistently without throwing on an unrelated invalid directory name under `projects/` (matching `auditPitfalls`'s resilience while keeping cross-project coverage).
   - Handle blank-line-separated indented continuation paragraphs cleanly when pruning a shipped-fix rule from `runbooks/pitfalls.md` so no orphaned paragraph remains.

## Problem Statement

Observed in Wave 20-C Claude Opus 5.5 R1 review of `5c93d28`:
- `wave-recap --prune-pitfalls --write-recap --write-briefs` emitted `commit_paths` containing only `runbooks/pitfalls.md`, omitting the written recap JSON and generated `briefs/later/` files.
- `planPitfallsPrune` called `projectNames(root)` (which throws on any invalid directory name under `projects/`) and checked all projects, whereas `auditPitfalls` checked only the primary project plus `wiki`, allowing `shipped_fix_links` and pruned rules to disagree.
- Indented continuation lines separated by a blank line under a pruned rule could survive as an orphaned paragraph.

## Scope

1. **Unified `wave-recap` `commit_paths` (`scripts/wiki.mjs`):**
   - Collect all tracked paths written by `--write-recap`, `--write-briefs`, and `--prune-pitfalls` (deduplicated and sorted, empty/preview-only during `--dry-run`) into `commit_paths`.
2. **Pitfalls audit/prune parity & continuation-block cleanup (`scripts/wiki-wave-recap.mjs`):**
   - Share a safe valid-project shipped-ID lookup across `auditPitfalls` and `planPitfallsPrune` so `shipped_fix_links`, `needs_pruning`, and `--prune-pitfalls` always agree across all valid projects.
   - Extend rule-block parsing in `planPitfallsPrune` to consume indented continuation paragraphs separated by blank lines when removing a rule (while leaving subsequent numbered rules, headings, and `[external]` rules untouched).
3. **Unit tests (`scripts/wiki.test.mjs`):**
   - Test `wave-recap --write-recap --write-briefs --prune-pitfalls` `commit_paths` completeness, cross-project audit/prune parity (including graceful handling of non-project subdirectories), and blank-line indented continuation removal.

## Hard Invariants

- Strictly preserves backward compatibility for existing `wave-recap`, `wave-close`, and `wave-plan` CLI invocations.
- Never removes `[external]` rules or rules linked to non-shipped briefs.
- Full `node --test scripts/*.test.mjs` and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `wave-recap` `commit_paths` includes all written recap, brief, and pruned `pitfalls.md` paths.
- `auditPitfalls` and `planPitfallsPrune` agree 100% across all valid projects and handle continuation paragraphs cleanly.
- `node --test scripts/*.test.mjs` and `node scripts/wiki-check.mjs --strict` pass cleanly.
