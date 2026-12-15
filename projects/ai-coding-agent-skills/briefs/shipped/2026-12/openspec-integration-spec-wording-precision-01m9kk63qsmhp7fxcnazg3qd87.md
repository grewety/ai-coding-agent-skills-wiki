---
title: Change Brief — Restore openspec-integration Spec Wording Precision
type: brief
project: ai-coding-agent-skills
slug: openspec-integration-spec-wording-precision
change_id: openspec-integration-spec-wording-precision-01m9kk63qsmhp7fxcnazg3qd87
github_issue: 730
lane: shipped
status: shipped
stage: shipped
prs: "731, 734"
next_action: "Shipped via PR #731 (be658b91) and batched Archive PR #734 (ae0b5977)"
worktree_head: ae0b59770733574dbc2df640bebecde4711ca089
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: openspec-integration
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: be658b9193e660868967058bfb17661724f5c416
receipt_sha256: none
summary: "Restored all six Wave 94-C R2 wording-precision qualifiers in openspec/specs/openspec-integration/spec.md (30,552 B)"
---

# Change Brief: Restore `openspec-integration` Spec Wording Precision

## Goal

Close all six low wording-precision advisories from Wave 94-C R2 Claude Opus 5.5 review on `openspec/specs/openspec-integration/spec.md` (currently `30,499 / 34,500 B`, `+4,001 B` headroom) via a minimal, surgical OpenSpec delta spec (`## MODIFIED Requirements`, ONLY the 6 affected requirements) while keeping the projected spec cleanly `< 30,650 B` (`> 3,850 B` below the `34,500 B` ceiling):

1. **`Scenario list bullets`:** Restore `"malformed"` and the separate `- **AND** skip archived deltas` clause so the prohibition scope is explicit.
2. **`Configured harness for the committed SHA`:** Restore `"candidate"` in `"clean standalone detached candidate clone"`.
3. **`Missing or exceeded automatic bounds`:** Restore `"cap"` in `"eligible cap increases"` inside the `SHALL NOT ... except ...` carve-out.
4. **`Migration blocks admission/finish`:** Restore `"document where used"` (instead of `"document use"`).
5. **`Invalid repository`:** Restore `"worktree"` in `"--repo fails worktree root check"`.
6. **`Any unproved edge`:** Restore `"or"` in `"or missing/stale parent proof"` so the disjunctive trigger list is unambiguous.
7. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/openspec-integration-spec-wording-precision-01m9kk63qsmhp7fxcnazg3qd87/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-11`, do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/openspec-integration/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` containing ONLY the 6 affected requirements verbatim from `openspec/specs/openspec-integration/spec.md` with those 6 targeted wording fixes).

## Scope

1. `openspec/changes/openspec-integration-spec-wording-precision-01m9kk63qsmhp7fxcnazg3qd87/**` (including `specs/openspec-integration/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/openspec-integration/spec.md` (`main_spec_edits` rule).
- Include ONLY the 6 modified requirements in the delta spec (do NOT rewrite the other 40 requirements).
- Preserve 100% of requirement headings, scenario headings, backticked identifiers, numeric thresholds/cadences, and normative polarity (`scripts/spec-semantic-lint.mjs` 0 failures, 0 warnings); projected `openspec/specs/openspec-integration/spec.md` MUST stay `< 30,650 B`.
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 95 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and projected `openspec/specs/openspec-integration/spec.md < 30,650 B`.
