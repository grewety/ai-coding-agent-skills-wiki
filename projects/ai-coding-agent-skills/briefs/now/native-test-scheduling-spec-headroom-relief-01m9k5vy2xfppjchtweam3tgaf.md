---
title: Change Brief — Relieve native-test-scheduling Spec Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: native-test-scheduling-spec-headroom-relief
change_id: native-test-scheduling-spec-headroom-relief-01m9k5vy2xfppjchtweam3tgaf
github_issue: 709
lane: now
status: in-progress
stage: implementing
worktree_head: e94a3101
next_action: Driver W92-C authoring native-test-scheduling delta spec relieving projected size <35,000 B
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: native-test-scheduling
updated: 2026-12-11
---

# Change Brief: Relieve `native-test-scheduling` Spec Byte Headroom

## Goal

Relieve byte-cap headroom pressure on the largest OpenSpec capability spec in the repository (`openspec/specs/native-test-scheduling/spec.md`, currently `37,707 B` — only `543 B` below the `38,250 B` headroom warning threshold enforced by `scripts/check-candidate-contracts.mjs`):

1. **Author a clean OpenSpec delta spec (`openspec/changes/native-test-scheduling-spec-headroom-relief-01m9k5vy2xfppjchtweam3tgaf/specs/native-test-scheduling/spec.md`) using `## MODIFIED Requirements`:**
   - Tighten verbose, redundant prose in long requirement and scenario descriptions inside `openspec/specs/native-test-scheduling/spec.md` so the projected post-archive size (`check-candidate.mjs` `archive_projection`) drops cleanly `< 35,000 B` (reclaiming `>= 2,707 B`, giving `>= 3,250 B` headroom below the `38,250 B` warning threshold and `>= 10,000 B` below the `45,000 B` cap).
   - Preserve 100% of existing requirement headings, 100% of existing scenario headings, every backticked code/CLI/file/flag/metric identifier, every numeric threshold/cadence, and every polarity invariant checked by `scripts/spec-semantic-lint.mjs`.
2. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/native-test-scheduling-spec-headroom-relief-01m9k5vy2xfppjchtweam3tgaf/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-11` — do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md`.

## Scope

1. `openspec/changes/native-test-scheduling-spec-headroom-relief-01m9k5vy2xfppjchtweam3tgaf/**` (including `specs/native-test-scheduling/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/native-test-scheduling/spec.md` (enforce `main_spec_edits` rule — the delta spec syncs into `openspec/specs/native-test-scheduling/spec.md` when archived via `openspec archive`).
- Do NOT drop or weaken any requirement, scenario, backticked identifier, numeric threshold, cadence, or normative polarity; `scripts/spec-semantic-lint.mjs` and `archive_projection` in `node scripts/check-candidate.mjs` MUST pass with `0` failures, `0` warnings, `0` `headroomAlerts`, and projected `native-test-scheduling` size `< 35,000 B`.
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 92 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and projected `openspec/specs/native-test-scheduling/spec.md < 35,000 B`.
