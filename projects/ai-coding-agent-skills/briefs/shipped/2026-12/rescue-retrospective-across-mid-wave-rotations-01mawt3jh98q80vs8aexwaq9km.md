---
title: "Change Brief — Rescue retrospective data across mid-wave session rotations"
type: brief
project: ai-coding-agent-skills
slug: rescue-retrospective-across-mid-wave-rotations
change_id: rescue-retrospective-across-mid-wave-rotations-01mawt3jh98q80vs8aexwaq9km
github_issue: "1117"
scope_paths: skills/delivery-operations/wiki-delivery-sync/, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: finish
track: loop-improvement
priority: 12
depends_on: none
prs: "1120, 1121"
next_action: "Watch PR #1120 CI and Aikido checks then merge"
worktree_head: b86322be
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 9702ce5487c80d1d9ec3166e9f1eae38b1094579
review_gates_required: none
receipt_sha256: none
summary: "Added private incremental Q1-Q7 retrospective-notes.jsonl ledger, --mid-wave rotation carryover digest, and deduplicated wave-recap merge (wiki-delivery-sync 1.39.15, delivery-operations 1.49.20)"
---

# Change Brief: Rescue retrospective data across mid-wave session rotations

## Goal

Ensure mid-wave Supervisor session rotations (triggered by `>= 65%` context utilization or context compaction before a wave finishes) never lose accumulated retrospective telemetry: capture structured Q1–Q7 observations incrementally during the wave in `$WAVE_DIR/retrospective-notes.jsonl`, surface a distilled interim digest inside rotation handovers (`session-rotation.mjs`), and automatically merge all rotated sessions' notes into end-of-wave `wave-recap` (`wiki-wave-recap.mjs`).

## Problem Context (Sanitized)

- During long waves (e.g., multiple review rounds or cross-OS CI debugging), Supervisor context can cross `65%` or compact mid-wave and trigger a rotation to a fresh 0%-context successor before `wave-recap` runs.
- Currently, observations about slow stages, preventable roundtrips, token waste, footguns, headroom pressure, and interruptions live only inside the retiring session's ephemeral context unless manually remembered at wave close.
- Writing incremental notes into an append-only private JSONL ledger in `$WAVE_DIR/` and carrying a concise digest across rotations keeps full wave-wide evidence intact with negligible context overhead.

## Scope

1. **Incremental Append-Only Retrospective Ledger (`$WAVE_DIR/retrospective-notes.jsonl`):**
   - Add a `wiki.mjs` / `wiki-wave-recap.mjs` helper (e.g., `retro-note` or exported ledger writer) that validates and appends newline-delimited JSON records (`schema_version: 1`, `ts`, `wave_id`, `change_id`, `phase`, `session_id`, `category` mapped to Q1–Q7 retrospective keys, `summary`, optional `metrics`) to `$WAVE_DIR/retrospective-notes.jsonl`.
   - Keep entries bounded, atomic/line-safe, and sanitized (reject/strip secret patterns and enforce no machine-local paths before surfacing into tracked recaps).
2. **Mid-Wave Rotation Integration (`session-rotation.mjs`):**
   - Extend `session-rotation.mjs` `rotate` (e.g., `--mid-wave` and/or automatic detection when `$WAVE_DIR/retrospective-notes.jsonl` exists) to summarize accumulated Q1–Q7 entries into a compact **Carried Wave Observations** section in `$WAVE_DIR/handover.md` (and reference the ledger path cleanly in `rotation-prompt.md` without bloating prompt length).
   - Optionally accept `--retro-note <category>=<summary>` (or read staged handover notes) during emergency/compaction rotation so final observations from the retiring session are flushed before retiring the pane.
3. **End-of-Wave Merge & Validation (`wiki-wave-recap.mjs`):**
   - Update `wave-recap` so when `$WAVE_DIR/retrospective-notes.jsonl` is present under `--evidence-root` (or `$WAVE_DIR`), `wave-recap` merges/deduplicates accumulated entries into the recap output and validates/enriches `--retrospective` answers (`retrospective_notes_count` / pre-filled Q1–Q7 draft sections when generating without losing operator/explicit `--retrospective` text).
4. **Tests & Mechanical Companions:**
   - Add deterministic tests in `tests/delivery-operations-wave-train.mjs` and/or `tests/delivery-operations-briefs.test.mjs` / `tests/delivery-operations.test.mjs` covering: multi-session mid-wave append -> `session-rotation.mjs rotate` carrying observations into `handover.md` -> second session appending final notes -> `wave-recap` merging all sessions' notes into the final wave recap without data loss.
   - Include `wiki-delivery-sync` version/inventory companions (`SKILL.md`, `package.json`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`, installer/packaging tests) and note `delivery-wiki upgrade --replace-runtime` after ship.

## Hard Invariants

- Never add new files inside `skills/delivery-operations/wiki-delivery-sync/` unless within package file limits (keep `wiki-delivery-sync <= 50/60` files by adding helpers to existing modules such as `wiki-wave-recap.mjs` and `session-rotation.mjs`).
- Keep `retrospective-notes.jsonl` append-only in `$RECORDS_ROOT` (`$WAVE_DIR`)—never commit raw logs or machine-local paths/secrets to tracked wiki files.
- Preserve existing `session-rotation.mjs` handover/prompt byte limits and fail-closed validation contracts.

## Non-Goals

- Changing CI workflow YAML or `release-train-supervisor` runner scripts (owned by sibling Wave-32 brief `ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1`).
- Replacing explicit human/Supervisor retrospective synthesis at wave close (this rescues raw and structured evidence across rotations to feed it).

## Done Looks Like

- Mid-wave observations written to `$WAVE_DIR/retrospective-notes.jsonl` are distilled cleanly into `handover.md` on `session-rotation.mjs rotate`.
- End-of-wave `wave-recap` automatically reads and merges notes across all rotated sessions in the wave.
- `wiki-delivery-sync` file count does not exceed `50` files, runtime parity tests and all new multi-rotation integration tests pass.
