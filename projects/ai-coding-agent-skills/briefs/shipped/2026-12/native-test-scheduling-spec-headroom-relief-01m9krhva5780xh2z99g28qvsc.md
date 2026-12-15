---
title: Change Brief — Relieve native-test-scheduling Spec Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: native-test-scheduling-spec-headroom-relief
change_id: native-test-scheduling-spec-headroom-relief-01m9krhva5780xh2z99g28qvsc
github_issue: 743
lane: shipped
status: shipped
stage: merged
prs: "745, 747"
next_action: "PR #745 merged at e5878e78; awaiting batched Wave 97 archive PR"
worktree_head: e5878e7863cdee99b28f53a004f893b32c54d977
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: native-test-scheduling
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: e5878e7863cdee99b28f53a004f893b32c54d977
receipt_sha256: none
summary: "Reclaimed 3,070 B on openspec/specs/native-test-scheduling/spec.md (35,037 B -> 31,967 B) via clean OpenSpec delta preserving all 20 requirement headings, 80 scenario headings, and scenario list bullets (Issue #743, PR #745 at e5878e78, Archive PR #747 at 9bcc48b8)"
---

# Change Brief: Relieve `native-test-scheduling` Spec Byte Headroom

## Goal

Reclaim `>= 3,000 B` of byte-cap headroom on `openspec/specs/native-test-scheduling/spec.md` (`35,037 B` — the largest spec in the repository, verified full multi-sentence English prose with generous prose-tightening room) via a clean OpenSpec delta spec (`## MODIFIED Requirements`) so the projected spec drops strictly `< 32,000 B`:

1. **Tighten verbose prose in the largest requirement blocks (`openspec/changes/native-test-scheduling-spec-headroom-relief-01m9krhva5780xh2z99g28qvsc/specs/native-test-scheduling/spec.md`):**
   - Measure requirement sizes first and tighten the largest multi-sentence requirement blocks in incremental batches under `## MODIFIED Requirements` without dropping or weakening any normative obligation, platform bound, override/fallback rule, carve-out, or scenario assertion.
   - Preserve exact OpenSpec formatting (`- **WHEN**` / `- **THEN**` / `- **AND**` list bullets — never strip `- ` bullets!) and exact wording precision: keep every requirement heading, scenario heading (character-for-character match), backticked identifier, numeric threshold/limit/shard count, carve-out, and normative polarity intact.
2. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/native-test-scheduling-spec-headroom-relief-01m9krhva5780xh2z99g28qvsc/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` only).

## Scope

1. `openspec/changes/native-test-scheduling-spec-headroom-relief-01m9krhva5780xh2z99g28qvsc/**` (including `specs/native-test-scheduling/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/native-test-scheduling/spec.md` (`main_spec_edits` rule).
- Preserve 100% of requirement headings, scenario headings (exact character-for-character match), `- **WHEN**` / `- **THEN**` / `- **AND**` list bullets (`openspec_metadata` `Scenario list bullets`), backticked identifiers, numeric thresholds/shard counts, and normative polarity (`scripts/spec-semantic-lint.mjs` 0 failures, 0 warnings); projected `openspec/specs/native-test-scheduling/spec.md` MUST be strictly `< 32,000 B`.
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 97 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and projected `openspec/specs/native-test-scheduling/spec.md < 32,000 B`.
