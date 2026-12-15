---
title: Change Brief — Enforce ASCII Quotes and Preserved Scenario Blank Lines in spec-semantic-lint
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-ascii-quotes-and-scenario-blanks
change_id: spec-semantic-lint-ascii-quotes-and-scenario-blanks-01m9kxnmr6gcrvcfr9kfaanrxf
github_issue: 757
lane: shipped
status: shipped
stage: merged
prs: "759, 761"
worktree_head: edc899320beba9dff35bf4e387ced972e43f46da
next_action: "PR #759 merged at edc89932; awaiting batched Wave 99 archive PR and brief-ship"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: edc899320beba9dff35bf4e387ced972e43f46da
receipt_sha256: none
summary: "Extended checkModifiedSpecSemantics in scripts/spec-semantic-lint.mjs (4,208 B) to reject newly introduced typographic quotes and stripped scenario blank lines on active deltas, with regression tests in tests/openspec-metadata.test.mjs (Issue #757, PR #759 at edc89932, Archive PR #761 at 3baec22c)"
---

# Change Brief: Enforce ASCII Quotes and Preserved Scenario Blank Lines in `spec-semantic-lint`

## Goal

Eliminate the Wave 97-C spec-tightening formatting and punctuation footgun offline in `< 1s` before independent review by extending `checkModifiedSpecSemantics` in `scripts/spec-semantic-lint.mjs` (and pinning unit tests in `tests/openspec-metadata.test.mjs`):

1. **Reject newly introduced typographic quotes/apostrophes (`scripts/spec-semantic-lint.mjs`):**
   - Inside `checkModifiedSpecSemantics`, fail if a `MODIFIED` requirement introduces any typographic quote or apostrophe (`\u2018`, `\u2019`, `\u201C`, `\u201D`) that was absent from the corresponding base requirement (0 of 22 existing main specs contain typographic quotes).
2. **Reject stripped blank lines after `#### Scenario:` headings (`scripts/spec-semantic-lint.mjs`):**
   - Inside `checkModifiedSpecSemantics`, when a base scenario block starts with a blank line between `#### Scenario:` and its first `- **WHEN**` bullet, fail if the modified scenario strips that blank line (preserving backward compatibility for base scenarios that already omitted it while preventing regressions like Wave 97-C).
3. **Pin unit regression tests (`tests/openspec-metadata.test.mjs`):**
   - Import `checkModifiedSpecSemantics` in `tests/openspec-metadata.test.mjs` and test:
     (a) rejection when a modified requirement introduces `\u2019` or `\u201C`/`\u201D` absent from base,
     (b) rejection when a modified scenario strips the blank line after `#### Scenario:` that was present in base, and
     (c) pass cases when ASCII quotes and existing blank lines are preserved, or when a base scenario without a blank line stays unchanged.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/spec-semantic-lint-ascii-quotes-and-scenario-blanks-01m9kxnmr6gcrvcfr9kfaanrxf/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `tests/openspec-metadata.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics` checks, signatures, and behavior (`Dropped scenario`, `Cadence inversion`, `Merged literal span`, `Fail-closed conflation`); `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/spec-semantic-lint.mjs` compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 99).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/check-candidate.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
