---
title: Change Brief — Offline local skill-doctor transcript grader and feedback-to-skill loop
type: brief
project: ai-coding-agent-skills
slug: offline-local-skill-doctor-transcript-grader
change_id: offline-local-skill-doctor-transcript-grader-01maye6m0n2jgck9nqt98j4mer
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1159
scope_paths: skills/delivery-operations/wiki-delivery-sync/, tests/wiki-skill-doctor.mjs, tests/delivery-operations.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 85
depends_on: none
prs: "1163, 1164"
next_action: none
worktree_head: 4ba46e06b9bc6f604cbf17323ac295e868c969bc
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: c235f545
review_gates_required: none
receipt_sha256: none
summary: Added offline local skill-doctor transcript grader and privacy-safe 4-dimension feedback loop to wiki-delivery-sync 1.40.0 (@grewety/delivery-wiki 1.40.0, delivery-operations 1.50.0) (PR 1163, 1164)
---

# Change Brief: Offline local skill-doctor transcript grader and feedback-to-skill loop

## Goal

Add an offline, local-only **`skill-doctor`** diagnostic command to `wiki-delivery-sync` inspired by [[warp-evaluation]] (`warpdotdev/common-skills/skill-doctor` + scheduled feedback-to-skill loops):
- Grade installed skills empirically from recent local agent conversation transcripts and wave evidence across **efficiency**, **code/output quality**, **procedure compliance**, and **verbosity/bloat**.
- Propose concrete, reviewable skill-edit suggestions (or sanitized `later/` observation briefs) while **never uploading transcripts** or auto-mutating `AGENTS.md` / `SKILL.md` without operator/wave governance.

## Problem Context (Sanitized)

- `wave-recap` captures wave failures and friction, but skills can still accumulate silent verbosity, ambiguous instructions, or skipped procedures across normal runs that never fail hard.
- Operators currently lack a deterministic local collector and grading report that ties real session transcripts (Claude Code, Codex, Antigravity) back to which installed skills helped vs. caused friction.

## Scope

1. **Local transcript collector & privacy-safe redactor (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki-skill-doctor.mjs`):**
   - Implement a read-only local collector supporting `--repo <path>` / `--project <name>`, `--since <days>`, `--include-global-skills`, `--json`, and `--report <dir>` (defaulting to a collision-free scratch directory outside Git; never writing raw artifacts into the repo).
   - Parse local session metadata/transcripts read-only across supported harnesses (`claude`, `codex`, `agy`), scrubbing machine-local paths, usernames, tokens, and secrets before emitting any summary.
   - Compute deterministic structural & behavioral signals per invoked skill: invocation count, retry/rework correlation, procedure-step compliance markers, command failure rates, and `SKILL.md` byte/section bloat metrics.
2. **CLI integration & report renderer (`wiki.mjs skill-doctor`):**
   - Wire `skill-doctor` into `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs` and `wiki-help.mjs` with `--dry-run`, `--json`, and Markdown report output.
   - Emit actionable, evidence-linked skill-edit proposals (and optional sanitized observation brief drafts via `--emit-observations` into a staging/scratch path, never mutating `AGENTS.md` or `SKILL.md` directly).
3. **Reference doc, offline fixture tests, & packaging sync:**
   - Document usage, supported harnesses, and strict local-only privacy boundaries in `skills/delivery-operations/wiki-delivery-sync/references/skill-doctor.md`.
   - Add offline deterministic fixture tests in `tests/wiki-skill-doctor.mjs` imported by `tests/delivery-operations.test.mjs` (preserving the calibrated 84-file `tests/*.test.mjs` shard inventory) covering synthetic Claude/Codex/AGY transcripts, secret/path redaction, scoring metrics, missing/unreadable session graceful degradation (`unavailable`), and zero-mutation safety.
   - Synchronize `wiki-delivery-sync`, `@grewety/delivery-wiki`, and bundle version metadata.

## Hard Invariants

- **100% local & offline:** Never upload transcripts, session excerpts, or telemetry to any remote endpoint.
- **Zero silent self-mutation:** Never edit `SKILL.md`, `AGENTS.md`, or `runbooks/pitfalls.md` in place; output proposals only for explicit review or brief creation.
- **Public-repo hygiene:** Scrub all host paths, usernames, and secrets before generating any shareable report or observation draft.

## Non-Goals

- Public-OSS GitHub issue/PR readiness labels or stale-PR automation (handled in a sequenced follow-up brief).
- Cloud-hosted eval pipelines or third-party dependencies.

## Done Looks Like

- The new `skill-doctor --json` subcommand of `wiki.mjs` grades local fixture transcripts across `claude`, `codex`, and `agy` with scrubbed summaries, deterministic metrics, and zero repo mutations.
- All unit, installer, packaging, and `check-candidate.mjs` checks pass cleanly.
