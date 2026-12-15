---
title: Change Brief — Canonical Read-Only Review Runner with Deterministic Pre-Digest and Delta Follow-Ups
type: brief
project: ai-coding-agent-skills
slug: readonly-review-predigest-and-runner
change_id: readonly-review-predigest-and-runner-01m993ak2kj1tr1jsc1qn27j2h
github_issue: 279
prs: "280, 281, 282, 283"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: 75f713f03e90317b163f6054ba90cbe407b32819
next_action: "Watching rebased PR #280 sharded CI + Aikido checks on 6d802fb"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs, docs/claude-reviewer.md
scope_specs: worktree-readonly-review
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 29c0fbdd12917bb0a5a9869d55d1534d348e855b
receipt_sha256: none
summary: Canonical Read-Only Review Runner with Deterministic Pre-Digest and Delta Follow-Ups
---

# Change Brief: Canonical Read-Only Review Runner with Deterministic Pre-Digest and Delta Follow-Ups

## Goal

Promote the ad-hoc local review launcher into a canonical repo script (`scripts/run-readonly-review.mjs`) that attaches a deterministic **pre-digest** of mechanical invariants and generates minimal delta prompts for R2/R3 follow-ups, cutting cross-family reviewer turns and token spend by ~30%.

## Problem Statement

During Waves 11–13:
- Supervisors relied on an untracked helper in `$RECORDS_ROOT/tools/run-claude-review.mjs` and hand-wrote `review-r1-prompt.md` / `review-r2-prompt.md` / `review-r3-prompt.md` every round.
- `claude-opus-5-5` spent ~5–7 of its 14–20 turns per round (~30% of cost/tokens) re-checking file counts, `SKILL.md` length, byte limits, version pins, and `git diff --stat`.
- Follow-up rounds (R2/R3) re-read the entire change without a structured incremental diff + prior-findings checklist.

## Scope

1. Implement `scripts/run-readonly-review.mjs` supporting:
   - Deterministic **Pre-Digest generation** (base/target SHAs, `git diff --stat`, package file counts, `SKILL.md` char counts, script byte sizes, version-pin summary, and optional `check:candidate` JSON output) injected directly into the reviewer prompt so the model spends zero turns on routine inventory commands,
   - Automatic **R2+ Delta Follow-Up prompt generation** accepting `--prior-review <out.json>` and `--prior-head <sha>` to focus re-review on prior findings + incremental diff + regression check,
   - Strict read-only execution (`--permission-mode plan` / read-only adapter flags), exact-HEAD pinning, strict JSON schema parsing/validation of the verdict (`target`, `verdict`, `findings`, `coverage_limitations`), and clean non-zero exit on schema or transport failure.
2. Add deterministic unit tests (`tests/run-readonly-review.test.mjs`) with mocked CLI subprocesses covering R1 pre-digest assembly, R2 delta prompt generation, strict JSON validation, and HEAD-mismatch rejection.
3. Document usage in `docs/claude-reviewer.md`.

## Hard Invariants

- Never weakens read-only containment or allows mutations in the target worktree.
- Never embeds machine-local absolute paths into tracked files; reads output paths from CLI flags.
- Preserves strict exact-candidate HEAD verification (`result.target === expectedHead`).

## Non-Goals

- Replacing the sealed `review-candidate.mjs` packet pipeline; this standardizes the worktree read-only cross-family review runner introduced in Wave 11A.

## Done Looks Like

- `node scripts/run-readonly-review.mjs` builds R1 pre-digest and R2+ delta prompts automatically, validates strict verdict JSON, and passes unit tests across all 3 OSes.
