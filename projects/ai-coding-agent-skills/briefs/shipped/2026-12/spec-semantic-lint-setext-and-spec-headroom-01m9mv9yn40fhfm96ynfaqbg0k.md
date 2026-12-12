---
title: Change Brief — Close CommonMark Setext Preamble Gap and Relieve native-test-scheduling & contained-independent-review Spec Headroom
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-setext-and-spec-headroom
change_id: spec-semantic-lint-setext-and-spec-headroom-01m9mv9yn40fhfm96ynfaqbg0k
github_issue: 803
prs: [805, 806]
lane: shipped
status: shipped
stage: archived
summary: "Close CommonMark Setext Preamble Gap and Relieve native-test-scheduling & contained-independent-review Spec Headroom"
track: loop-improvement
priority: 94
depends_on: none
worktree_head: 6d8ba1b6
next_action: Wave 107-B Driver implementing setext preamble lint fix and native-test-scheduling/contained-independent-review spec headroom
scope_paths: openspec/specs/native-test-scheduling, openspec/specs/contained-independent-review, scripts/spec-semantic-lint.mjs, tests/openspec-metadata.test.mjs
scope_specs: native-test-scheduling, contained-independent-review
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 59afad2b
receipt_sha256: none
---

# Change Brief: Close CommonMark Setext Preamble Gap and Relieve `native-test-scheduling` & `contained-independent-review` Spec Headroom

## Goal

Pair two 100%-disjoint Wave 106 retrospective follow-ups to relieve the last two `~32,000 B` OpenSpec headroom pinch points and close Wave 106-B's remaining CommonMark setext heading gap while staying 100% file-disjoint and spec-disjoint from Wave 107-A (`delivery-wiki-spec-and-package-headroom-01m9msv0sm9g7xpm5a39y3trbz`):

1. **Relieve `openspec/specs/native-test-scheduling/spec.md` (`31,999 B` — only `1 B` below `32,000 B`) and `openspec/specs/contained-independent-review/spec.md` (`31,865 B` — only `135 B` below `32,000 B`):**
   - Author concise `## MODIFIED Requirements` OpenSpec deltas tightening verbose prose in both specs without dropping any requirement, scenario, `SHALL` obligation, cadence bound, literal span, or `only` exclusivity constraint, bringing each projected spec strictly below `30,000 B` (`>= 2,000 B` headroom).
2. **Close Wave 106-B (`#798`) Claude Opus 5.5 R1 low-severity CommonMark setext heading gap in `scripts/spec-semantic-lint.mjs`:**
   - Update `preambleAnnotations` in `scripts/spec-semantic-lint.mjs` so a setext `===` underline (`/^ {0,3}=+([ \t]*)$/` immediately following a paragraph line, i.e., when `!canIndent`) sets `canIndent = true`, excluding a directly following indented code block (`Paragraph\n===\n    <!-- switch-normative: X -->`) from opt-in approval matching.
   - Add focused regression tests in `tests/openspec-metadata.test.mjs` covering both setext heading forms (`===` and `---` underlines) followed immediately by an indented code block, plus ensuring a standalone `===` after a blank line does not misclassify normal paragraph continuations.
3. **Author OpenSpec change artifacts** under `openspec/changes/spec-semantic-lint-setext-and-spec-headroom-01m9mv9yn40fhfm96ynfaqbg0k/` (`.openspec.yaml`, `proposal.md` with `github_issue`, `design.md`, `tasks.md`, and `specs/{native-test-scheduling,contained-independent-review}/spec.md` with NO YAML frontmatter).

## Scope

1. OpenSpec deltas for `openspec/specs/native-test-scheduling/spec.md` and `openspec/specs/contained-independent-review/spec.md`
2. `scripts/spec-semantic-lint.mjs`
3. `tests/openspec-metadata.test.mjs`
4. OpenSpec change artifacts under `openspec/changes/spec-semantic-lint-setext-and-spec-headroom-01m9mv9yn40fhfm96ynfaqbg0k/`

## Hard Invariants

- Do **NOT** edit `openspec/specs/**` directly (`main_spec_edits` rule); preserve all normative `SHALL` obligations, `0` standalone `\bMUST\b` tokens, `only` counts, post-heading blank lines, ASCII-only quotes, and scenario headings (`0` `spec-semantic-lint` errors).
- Keep projected `native-test-scheduling/spec.md` and `contained-independent-review/spec.md` strictly `< 30,000 B`.
- Do **NOT** touch `AGENTS.md`, `scripts/check-candidate-contracts.mjs`, `tests/check-candidate.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/claude-packaging.test.mjs`, `openspec/specs/delivery-wiki`, `skills/**`, `docs/**`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint with Wave 107-A).

## Non-Goals

- Changing `check-candidate-contracts.mjs` or `delivery-wiki/spec.md` (owned by Wave 107-A).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and both projected specs `< 30,000 B` with `0` standalone `\bMUST\b` tokens.
