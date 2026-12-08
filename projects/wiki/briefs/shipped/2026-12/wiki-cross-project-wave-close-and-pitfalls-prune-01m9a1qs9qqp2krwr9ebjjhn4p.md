---
title: Change Brief — Cross-Project Wave Close and Automatic Pitfalls Pruning
type: brief
project: wiki
slug: wiki-cross-project-wave-close-and-pitfalls-prune
change_id: wiki-cross-project-wave-close-and-pitfalls-prune-01m9a1qs9qqp2krwr9ebjjhn4p
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W20-C executing in linked worktree
track: loop-improvement
priority: 82
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki-wave.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 5c93d28
receipt_sha256: none
summary: "Wave 20 shipped macOS/Windows shard balance & Windows Claude review runner (#317), zero remaining script_bytes headroom alerts in wiki-delivery-sync (#318), combined archive (#319), and cross-project wave-close + pitfalls pruning (5c93d28)"
---

# Change Brief: Cross-Project Wave Close and Automatic Pitfalls Pruning

## Goal

Close the final control-plane ergonomics gap for cross-project Wave-Trains in `ai-coding-agent-skills-wiki`:
1. Extend `node scripts/wiki.mjs wave-close` so a wave that ships briefs across multiple projects (e.g., `ai-coding-agent-skills` AND `wiki`) can ship all briefs and emit a unified cross-project `wave-plan --project all --readiness-lint` summary in one command (supporting `--also-ship <project>:<change_id>@<sha>` or qualified `<project>/<change_id>` entries, plus `--plan-all` / cross-project post-close readiness planning while keeping single-project callers 100% backward-compatible).
2. Add optional `--prune-pitfalls` support to `wave-close` (and `wave-recap`) that automatically removes `runbooks/pitfalls.md` rules whose `[fix: [[<change_id>]]]` brief is already in `briefs/shipped/`, renumbers remaining rules cleanly (`1..N`), includes `runbooks/pitfalls.md` in `commit_paths` when modified, and previews removals safely in `--dry-run`.

## Problem Statement

Observed during Wave 19 closeout:
- Even after W19-C added native `--project all` support to `wave-plan` and `session-rotation.mjs rotate`, `wave-close` still required shipping the `wiki` brief in a separate manual `brief-ship` command and ran post-close `wave-plan` scoped only to `--project ai-coding-agent-skills` (missing `projects/wiki/briefs/next/`).
- `wave-recap` detects `shipped_fix_links` in `runbooks/pitfalls.md`, but pruning and renumbering those obsolete workaround rules still requires manual edits.

## Scope

1. **Cross-project `wave-close` (`scripts/wiki.mjs`, `scripts/wiki-wave.mjs`, `scripts/wiki-wave-recap.mjs`):**
   - Allow `wave-close` to accept `--also-ship <project>:<change_id>@<sha>` (repeatable or comma-separated) so sibling-project briefs shipped in the same wave are moved and stamped atomically alongside `--project` briefs (supporting `--dry-run` cleanly and returning all affected paths in `commit_paths`).
   - Run the post-close `wave_plan` check across **all projects** by default when `--project all` or `--plan-all` is passed (and keep single-project default backward-compatible for existing tests/callers).
2. **Automatic shipped-fix `pitfalls.md` pruning (`scripts/wiki-wave-recap.mjs`, `scripts/wiki.mjs`):**
   - When `--prune-pitfalls` is passed to `wave-close` (or `wave-recap`), detect active numbered rules in `runbooks/pitfalls.md` whose `[fix: [[<change_id>]]]` resolves to a shipped brief, remove only those resolved rules, renumber the remaining active rules sequentially (`1..N`), preserve all `[external]` and open `[fix: ...]` rules untouched, and report pruned rules in JSON output (without mutating files during `--dry-run`).
3. **Unit tests (`scripts/wiki.test.mjs`):**
   - Cover cross-project `wave-close --also-ship ... --plan-all` (both `--dry-run` and real execution) and `--prune-pitfalls` (pruning shipped fix links, renumbering remaining rules, preserving `[external]` rules, and no-op in `--dry-run`).

## Hard Invariants

- Strictly preserves backward compatibility for existing `wave-close`, `wave-recap`, and `wave-plan` CLI invocations and existing recap JSON files.
- Never removes `[external]` rules or rules linked to non-shipped briefs when pruning `runbooks/pitfalls.md`.
- Never writes machine-local absolute paths into tracked wiki files (`node scripts/wiki-check.mjs --strict` and full `node --test scripts/*.test.mjs` pass cleanly).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `node scripts/wiki.mjs wave-close` handles cross-project wave closeout (`--also-ship`, `--plan-all`) and `--prune-pitfalls` cleanly in both `--dry-run` and live modes.
- Full `node --test scripts/*.test.mjs` and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.
