---
title: Change Brief — Tighten check-candidate Class-Field ASI Boundary and Pin for-await/.of Fixtures
type: brief
project: ai-coding-agent-skills
slug: check-candidate-class-field-asi-and-for-await-fixtures
change_id: check-candidate-class-field-asi-and-for-await-fixtures-01m9kxnmng0hhdrrrszjdeb14z
github_issue: 756
lane: shipped
status: shipped
stage: merged
prs: "758, 761"
worktree_head: 08a6fc3b888663a9d8d1a0ba20a448ce36661281
next_action: "PR #758 merged at 08a6fc3b; awaiting batched Wave 99 archive PR and brief-ship"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 08a6fc3b888663a9d8d1a0ba20a448ce36661281
receipt_sha256: none
summary: "Narrowed class-body newline ASI boundary in scripts/recursive-cleanup-check.mjs (18,853 B) and pinned for-await, .of/?.of, relational, and multiline class-field initializer fixtures in tests/check-candidate.test.mjs (Issue #756, PR #758 at 08a6fc3b, Archive PR #761 at 3baec22c)"
---

# Change Brief: Tighten `check-candidate` Class-Field ASI Boundary and Pin `for-await`/`.of` Fixtures

## Goal

Close all three Wave 98-B R1 Claude Opus 5.5 advisories (#1, #2, #3) on `scripts/recursive-cleanup-check.mjs` and `tests/check-candidate.test.mjs`:

1. **Narrow the class-body newline ASI boundary (`scripts/recursive-cleanup-check.mjs`):**
   - Prevent expression-leading keywords (such as `function`, `async`, `return`, `new`, `typeof`, `void`, `delete`, `await`, `yield`, `in`, `instanceof`, `of`, `throw`, `case`, `else`, `do`) on an earlier line from being misclassified as a terminated class-field end so multi-line class-field initializers like `class X { x = function\n name(file) { return readFileSync(file); } }` stay parsed as function expressions rather than synthetic method starts.
2. **Pin `for await`, `.of`/`?.of`, relational, and multi-line field-initializer fixtures (`tests/check-candidate.test.mjs`):**
   - Extend the packaged skill sink fixture coverage in `tests/check-candidate.test.mjs` to cover:
     (a) positive `for await (const k of { m(file) { return readFileSync(file); } })` detection,
     (b) negative quiet cases for property access ending in `.of` and `?.of` followed by a block/statement so `.of` / `?.of` exclusion is regression-pinned,
     (c) explicit coverage distinguishing `<` / `>` from `<=` / `>=` (whose penultimate token is `=`), and
     (d) multi-line class-field initializer `x = function\n name(file) { return readFileSync(file); }` pinning exact range/sink behavior without false method-start registration.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-class-field-asi-and-for-await-fixtures-01m9kxnmng0hhdrrrszjdeb14z/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/recursive-cleanup-check.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `check-candidate.mjs` check names, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/recursive-cleanup-check.mjs` well below `49,500 B`.
- Zero external npm dependencies; preserve the 75-file `tests/` inventory.
- Do NOT touch `scripts/spec-semantic-lint.mjs`, `tests/openspec-metadata.test.mjs`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 99).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
