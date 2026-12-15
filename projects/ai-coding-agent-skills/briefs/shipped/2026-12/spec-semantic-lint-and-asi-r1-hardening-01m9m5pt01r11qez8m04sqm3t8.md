---
title: Change Brief — Harden spec-semantic-lint switch-normative/markup scoping and ASI range precision (Wave 101-A R1)
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-and-asi-r1-hardening
change_id: spec-semantic-lint-and-asi-r1-hardening-01m9m5pt01r11qez8m04sqm3t8
github_issue: 777
lane: shipped
status: shipped
stage: merged
prs: "780, 781"
worktree_head: 68c351a4
next_action: "Merged PR #780 at 68c351a4; running batched OpenSpec archive with W102-B (#778)"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, scripts/recursive-cleanup-check.mjs, tests/openspec-metadata.test.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 68c351a4
receipt_sha256: none
summary: "Hardened scripts/spec-semantic-lint.mjs (5,664 B) with switch-normative opt-in, line-scoped inline code spans, and independent req/scenario drop-only scoping, and tightened ASI class-field method range starts in scripts/recursive-cleanup-check.mjs (19,065 B) (Issue #777, PR #780 at 68c351a4, Archive PR #781 at 983475d7)"
---

# Change Brief: Harden `spec-semantic-lint` (`switch-normative`, Inline Markup, `drop-only` Scoping) & ASI Range Precision (Wave 101-A R1)

## Goal

Close all 4 Wave 101-A (`#769`) Claude Opus 5.5 R1 low-severity advisories and prevent future cross-change `archive_projection` serialization friction (observed in Wave 101 when W101-A's new `MUST -> SHALL` guard tripped on unarchived sibling W101-C):

1. **Add explicit `<!-- switch-normative: <requirement> -->` opt-in (`scripts/spec-semantic-lint.mjs`):**
   - Allow an intentional normative keyword normalization (such as converting `MUST` -> `SHALL` across a requirement) to declare `<!-- switch-normative: <requirement-name> -->` in the delta spec, matching the existing `<!-- drop-scenario: ... -->` / `<!-- drop-only: ... -->` escape-hatch convention so unannounced switches remain rejected while deliberate normalizations pass `archive_projection` cleanly.
2. **Prevent unclosed backticks from failing open across lines/paragraphs (`scripts/spec-semantic-lint.mjs`):**
   - Restrict `inlineMarkup` backtick stripping so an unclosed backtick cannot pair across line breaks / paragraph breaks and hide `SHALL`, `MUST`, or `only` tokens from both new semantic guards.
3. **Disambiguate `drop-only` scoping between requirement statements and same-named scenarios (`scripts/spec-semantic-lint.mjs`):**
   - Scope requirement-body `drop-only` checks independently from scenario-block `drop-only` checks (or check block-local comments before falling back) so a single `<!-- drop-only: X -->` comment cannot inadvertently excuse an `only` drop in both a requirement and a same-named scenario.
4. **Tighten ASI class-field method-start range precision (`scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`):**
   - Fix `class X { y = async\n function(file) { return readFileSync(file); } }` so ASI after `async` starts the callback/method range at `function` (not the preceding class field's `async` token) while preserving `file` parameter binding, and update the test assertion in `tests/check-candidate.test.mjs` accordingly.
5. **Pin unit tests & OpenSpec change artifacts (`skip_specs: true`):**
   - Add regression tests in `tests/openspec-metadata.test.mjs` for `<!-- switch-normative: ... -->`, unclosed backtick fail-closed behavior across lines, and independent requirement vs. same-named scenario `drop-only` scoping.
   - Author `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`) under `openspec/changes/spec-semantic-lint-and-asi-r1-hardening-01m9m5pt01r11qez8m04sqm3t8/`.

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/openspec-metadata.test.mjs`
4. `tests/check-candidate.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics`, `recursive-cleanup-check`, and `check-candidate.mjs` checks, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep both scripts compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `openspec/specs/**`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint for parallel Wave 102).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/check-candidate.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
