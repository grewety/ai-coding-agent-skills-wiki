---
title: Change Brief — Restore native-test-scheduling Spec Precision Qualifiers and Formatting Under 32 KB
type: brief
project: ai-coding-agent-skills
slug: native-test-scheduling-spec-precision-and-formatting
change_id: native-test-scheduling-spec-precision-and-formatting-01m9kvqm4hfms0mxrhw2yhykhn
github_issue: 750
lane: shipped
status: shipped
stage: merged
prs: "752, 754"
next_action: "Merged at b824a476; awaiting W98-A PR #753 merge for batched Wave 98 archive PR"
worktree_head: b824a476a83f655ae881ce20c94fbe6ddf17fc1e
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: native-test-scheduling
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: b824a476
receipt_sha256: none
summary: "Restored all Wave 97-C R1/Archive R1 wording precision qualifiers, canonical blank lines after all 80 Scenario headings, and ASCII apostrophes on openspec/specs/native-test-scheduling/spec.md (31,999 B < 32,000 B) via clean OpenSpec delta (Issue #750, PR #752 at b824a476, Archive PR #754 at 8f56ad1f)"
---

# Change Brief: Restore `native-test-scheduling` Spec Precision Qualifiers and Formatting Under 32 KB

## Goal

Close all Wave 97-C R1 and Archive R1 Claude Opus 5.5 low advisories on `openspec/specs/native-test-scheduling/spec.md` (`31,967 B` currently) via a clean OpenSpec delta spec (`## MODIFIED Requirements`) while keeping the projected spec strictly `< 32,000 B` (and ideally `<= 31,500 B` by tightening untouched verbose multi-sentence clauses):

1. **Restore exact wording precision qualifiers flagged in Wave 97-C R1 & Archive R1 (`specs/native-test-scheduling/spec.md`):**
   - In `'Report full macOS CI timings'`, restore `'only macOS sets \`TEST_SHARD_TIMINGS=1\` for \`npm test\`'` (not `'only macOS runs \`npm test\` with ...'`).
   - In `'Same-runner performance evidence'`, restore `'by measured runner class'` and `'Sharded completion times SHALL cover every required platform shard'`.
   - Restore `'exactly'` in worker/file partitioning obligations (`'each test runs in exactly one of three worker processes'`, `'each top-level fixture runs on exactly one worker'`, `'each discovered file occurs exactly once'`), `'existing'` before guards, `'all'` in `'bounded replay preserves all separations'`, and `'in that file'` after `'all seven tests'`.
   - In `'Measured shard file durations'`, restore `'select discovered basenames'` (instead of `'known basenames'`).
   - Restore explicit subject `'the child emits a framed fixture inventory'` and `'The required \`verify\` check'`.
2. **Restore canonical formatting and ASCII punctuation while staying `< 32,000 B`:**
   - Restore the blank line between every `#### Scenario:` heading and its first `- **WHEN**` bullet so formatting is 100% consistent with the rest of the repository.
   - Replace every typographic apostrophe (`’`) with an ASCII apostrophe (`'`).
   - Offset the added bytes cleanly by tightening verbose multi-sentence filler prose in untouched requirement blocks so projected `openspec/specs/native-test-scheduling/spec.md` stays strictly `< 32,000 B` (without dropping any normative clause, identifier, or qualifier).
3. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/native-test-scheduling-spec-precision-and-formatting-01m9kvqm4hfms0mxrhw2yhykhn/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/native-test-scheduling/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` only).

## Scope

1. `openspec/changes/native-test-scheduling-spec-precision-and-formatting-01m9kvqm4hfms0mxrhw2yhykhn/**` (including `specs/native-test-scheduling/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/native-test-scheduling/spec.md` (`main_spec_edits` rule).
- Preserve 100% of requirement headings, scenario headings (exact character-for-character match), `- **WHEN**`/`- **THEN**`/`- **AND**` list bullets, blank lines after `#### Scenario:` headings, ASCII-only apostrophes, backticked identifiers, numeric thresholds/shard counts, and normative polarity (`scripts/spec-semantic-lint.mjs`: `0` failures, `0` warnings).
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST be strictly `< 32,000 B`.
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 98 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/spec-semantic-lint.mjs`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, zero non-ASCII apostrophes, blank lines preserved after `#### Scenario:`, and projected `openspec/specs/native-test-scheduling/spec.md < 32,000 B`.
