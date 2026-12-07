---
title: Change Brief — One-Command wiki wave-close with Mandatory 7-Question Self-Improvement Loop
type: brief
project: wiki
slug: wiki-wave-close-and-retro-loop
change_id: wiki-wave-close-and-retro-loop-01m993akfdb8bqvvev2bqf33z9
github_issue: null
lane: shipped
status: shipped
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki.test.mjs
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 6c7e916260e05470196d4a64a0926239a4b91576
receipt_sha256: none
summary: "Added one-command wiki wave-close with 7-question retrospective schema, dry-run, wiki-check, wave-plan, and tests"
---

# Change Brief: One-Command `wiki wave-close` with Mandatory 7-Question Self-Improvement Loop

## Goal

Replace the manual 6-step end-of-wave wiki closeout ceremony with a single deterministic command (`node scripts/wiki.mjs wave-close`) that records the mandatory **7-Question Wave Improvement Retrospective**, ships the wave's briefs, runs `wave-recap` + `pitfalls.md` audit, validates `wiki-check --strict`, and runs `wave-plan --readiness-lint` to overhaul/re-prioritize `briefs/next/` automatically.

## Problem Statement

Across Waves 10–13, closing every wave required manually crafting `waves/wave-...-friction.json`, hashing it with SHA-256, crafting `waves/wave-...-verification.json`, calling `brief-ship`, calling `wave-recap`, checking `pitfalls.md`, running `wiki-check --strict`, and manually auditing what briefs to mint or re-rank — burning 3–5 Supervisor tool turns and risking CLI flag mismatches (`--month`/`--verification`).

## Scope

1. Extend `scripts/wiki-wave-recap.mjs` schema (`schema_version: 1` backwards-compatible optional `retrospective` object) to support structured answers to all 7 default self-improvement questions (`speed_critical_path`, `preventable_roundtrips`, `token_efficiency`, `unexpected_footguns`, `headroom_pressure`, `unnecessary_interruptions`, `plan_overhaul_actions`).
2. Add `node scripts/wiki.mjs wave-close --project <name> --wave-id <id> --evidence-root <abs-dir> --ship <change_id,...> --commit <sha> --prs <...> [--retro-file <json>] [--dry-run]` that atomically:
   - Generates `friction.json` + SHA-256 + `verification.json` under `<evidence-root>/waves/`,
   - Runs `brief-ship` for each shipped change in the wave,
   - Runs `wave-recap --write-recap --write-briefs` (embedding the 7-question retrospective when provided and flagging missing answers as a structured prompt),
   - Runs `wiki-check --strict` and `wave-plan --project <name> --readiness-lint --json` so any plan overhaul/re-prioritization is surfaced immediately,
   - Emits the exact `git commit --only -- <files>` path list cleanly.
3. Add comprehensive unit tests in `scripts/wiki.test.mjs` covering `wave-close` dry-run, real run, retrospective schema validation, and backwards compatibility with existing `logs/wave-recaps/**/*.json`.

## Hard Invariants

- Never writes machine-local absolute paths into tracked wiki files (`wiki-check --strict` must pass).
- Preserves backwards compatibility with all existing wave recaps (`wave-2026-12-07-w10.json` through `w13.json`).
- Never runs `git commit` or `git push` silently unless explicitly invoked; keeps atomic commit boundaries explicit and verifiable.

## Non-Goals

- Mutating target product repositories or GitHub issues/PRs.

## Done Looks Like

- `node scripts/wiki.mjs wave-close` collapses end-of-wave closeout + 7-question retrospective + `wave-plan` overhaul into one fast command.
- `node --test scripts/wiki.test.mjs` and `node scripts/wiki-check.mjs --strict` pass cleanly.
