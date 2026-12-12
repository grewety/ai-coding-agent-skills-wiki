---
title: Change Brief — Polish spec-semantic-lint Explicit Formatting Option and check-candidate of/async ASI Boundary
type: brief
project: ai-coding-agent-skills
slug: check-candidate-and-spec-lint-r1-polish
change_id: check-candidate-and-spec-lint-r1-polish-01m9kzh3cy7xzm6p7eymy3ecv6
github_issue: 764
lane: now
status: active
stage: implementing
worktree_head: 3baec22c158f261be913f74939e184b3eccc8a15
next_action: Running Wave 100-C Codex Driver in isolated worktree
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
---

# Change Brief: Polish `spec-semantic-lint` Explicit Formatting Option and `check-candidate` `of`/`async` ASI Boundary

## Goal

Close all Wave 99-B (#756) and Wave 99-C (#757) Claude Opus 5.5 R1 low-severity advisories cleanly in one file-disjoint polish pass:

1. **Replace path-regex `archived` exemption with explicit `{ fail, formatting = true }` option (`scripts/spec-semantic-lint.mjs`):**
   - Remove the regex path sniff (`const archived = ...`) inside `checkModifiedSpecSemantics` so production callers always run quote + blank-line checks unless an explicit `formatting: false` option is passed.
   - Update the archive-replay caller in `tests/check-candidate.test.mjs` to pass `{ fail, formatting: false }`.
   - Pin unit tests in `tests/openspec-metadata.test.mjs` covering: (a) `formatting: false` opt-out, (b) renamed / delta-only scenarios skipped cleanly without false formatting rejections, and (c) active relative paths starting with `YYYY-MM-DD-` still enforced when `formatting` is omitted/true.
2. **Tighten `of`/`async` in `classFieldContinuations` and restore relational key-form coverage (`scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`):**
   - Ensure `of` and `async` used as ordinary identifier values at the end of a class-field initializer line (e.g., `class X { y = of\n "k"(file) { return readFileSync(file); } }` and `class X { y = async\n "k"(file) { return readFileSync(file); } }`) do NOT suppress detection of a following newline string-keyed or computed-keyed method start (while preserving genuine expression continuations like `async\n function` or `for await (... of\n ...)`).
   - Restore string-key and computed-key shorthand method fixtures after `<`, `>`, and `>=` alongside the existing `if(file)` relational fixtures in `tests/check-candidate.test.mjs`.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-and-spec-lint-r1-polish-01m9kzh3cy7xzm6p7eymy3ecv6/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/check-candidate.test.mjs`
4. `tests/openspec-metadata.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics` and `check-candidate.mjs` checks, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep both `scripts/spec-semantic-lint.mjs` and `scripts/recursive-cleanup-check.mjs` compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `openspec/specs/**`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 100).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
