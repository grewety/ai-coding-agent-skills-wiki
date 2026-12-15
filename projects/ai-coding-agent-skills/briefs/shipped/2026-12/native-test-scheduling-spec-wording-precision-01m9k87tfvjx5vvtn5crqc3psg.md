---
title: Change Brief — Restore Precision in native-test-scheduling Spec Wording
type: brief
project: ai-coding-agent-skills
slug: native-test-scheduling-spec-wording-precision
change_id: native-test-scheduling-spec-wording-precision-01m9k87tfvjx5vvtn5crqc3psg
github_issue: 716
prs: "717, 720"
lane: shipped
status: shipped
stage: merged
next_action: "Merged as PR #717 (3634d8aa); awaiting Wave 93 batched Archive PR"
worktree_head: 3634d8aa3f7064a6b8a017b45a01f3ca535df1d3
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 3634d8aa3f7064a6b8a017b45a01f3ca535df1d3
receipt_sha256: f61122d65d65c81a6b08a96906b67a24c5a327c7
summary: "Closed all 4 Wave 92-C wording advisories on native-test-scheduling/spec.md via delta spec (synced to 35,037 B < 35,100 B)."
---

# Change Brief: Restore Precision in `native-test-scheduling` Spec Wording

## Goal

Close all four Wave 92-C R1 Claude Opus 5.5 low wording advisories on `openspec/specs/native-test-scheduling/spec.md` (currently `34,986 B`) via an OpenSpec delta spec (`## MODIFIED Requirements`) while keeping the projected spec cleanly `< 35,100 B`:

1. **Restore `"separate hosted and Blacksmith weights"` wording (W92-C R1 low #1):**
   - Replace `"distinct hosted and Blacksmith weights"` with `"separate hosted and Blacksmith weights"` so the spec requires separate weight records without implying their numeric values must differ.
2. **Clarify per-test assignment across three workers (W92-C R1 low #2):**
   - Replace `"assign each suite and imported workflow test once across three workers"` with `"assign each suite test and imported workflow test once across three workers"` so it unambiguously spreads individual suite tests rather than whole suites.
3. **Clarify worker-load `1.05` ratio comparison (W92-C R1 low #3):**
   - Restore explicit worker-load subject on both `1.05` ratio clauses (`"heaviest/lightest at most 1.05"` -> `"heaviest worker at most 1.05 times the lightest"`) so the ratio clearly compares worker totals rather than individual fixtures.
4. **Restore explicit SHALL NOT carve-out on per-file shard concurrency bound (W92-C R1 low #4):**
   - Re-join `"Effective concurrency bounds effective per-file shards."` as an explicit exception clause (`", except that effective concurrency bounds effective per-file shards."`) on the preceding `SHALL NOT` requirement so normative carve-out structure is preserved.
5. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/native-test-scheduling-spec-wording-precision-01m9k87tfvjx5vvtn5crqc3psg/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-11` — do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md` containing ONLY the 4 modified requirements under `## MODIFIED Requirements`.

## Scope

1. `openspec/changes/native-test-scheduling-spec-wording-precision-01m9k87tfvjx5vvtn5crqc3psg/**` (including `specs/native-test-scheduling/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/native-test-scheduling/spec.md` (`main_spec_edits` rule).
- Preserve 100% of requirement headings, scenario headings, backticked identifiers, numeric thresholds, cadences, and normative polarity (`scripts/spec-semantic-lint.mjs` 0 failures, 0 warnings); projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `< 35,100 B` (`> 3,150 B` below the `38,250 B` warning threshold).
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 93 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and projected `openspec/specs/native-test-scheduling/spec.md < 35,100 B`.
