---
title: Change Brief — Harden check-candidate Skill Sink Object-Literal Expression Context and Class ASI
type: brief
project: ai-coding-agent-skills
slug: check-candidate-skill-sink-expr-context-and-asi
change_id: check-candidate-skill-sink-expr-context-and-asi-01m9kvqm2ajhh8ayfyqtyt26pw
github_issue: 749
lane: shipped
status: shipped
stage: merged
prs: "751, 754"
next_action: Merged at 26ad76df; awaiting W98-C and W98-A merges for batched Wave 98 archive PR
worktree_head: 26ad76dff2f2cf7d262b84fad88cc86952a6ec33
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 26ad76df
receipt_sha256: none
summary: "Broadened check-candidate object-literal expression context after spread, for-of, and relational operators, handled class-body ASI after un-semicoloned class fields, and pinned positive/negative fixtures in tests/check-candidate.test.mjs (Issue #749, PR #751 at 26ad76df, Archive PR #754 at 8f56ad1f)"
---

# Change Brief: Harden `check-candidate` Skill Sink Object-Literal Expression Context and Class ASI

## Goal

Close all three Wave 97-B R1 Claude Opus 5.5 advisories (#1, #2, #3) on `scripts/recursive-cleanup-check.mjs` and `tests/check-candidate.test.mjs`:

1. **Broaden object-literal expression-position classification (`scripts/recursive-cleanup-check.mjs`):**
   - Classify `{` as an object literal (not a statement block) after spread (`...{`), `of` (`for (const k of {...})`), and relational/comparison operators (`<`, `>`, `<=`, `>=`) so keyword-named, computed-key, and quoted-key shorthand methods inside such object literals are recognized by `scriptCallbackRanges` (`includeFunctions: true`).
2. **Handle class-body ASI after un-semicoloned class fields (`scripts/recursive-cleanup-check.mjs`):**
   - Recognize keyword-named, computed-key, and quoted-key methods in class bodies even when the preceding class field omits a trailing semicolon and relies on newline ASI (for example `class X { x = 1\nif(file) { return readFileSync(file); } }` or `class X { x = 1\n"q"(file) { return readFileSync(file); } }`).
3. **Pin regression coverage for expression positions, class ASI, and method-body control flow (`tests/check-candidate.test.mjs`):**
   - Extend the packaged skill sink fixture coverage in `tests/check-candidate.test.mjs` to cover:
     (a) object literals after spread (`...{`), `of` (`for (const k of { ... })`), and relational operators (`<` / `>` / `>=`),
     (b) class-body ASI after un-semicoloned class fields (`x = 1\nif(file) { ... }`, `x = 1\n"q"(file) { ... }`), and
     (c) negative quiet case for control flow inside an object/class method body with no path parameter (`const o = { m() { if (file) { readFileSync(file); } } }`).
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-skill-sink-expr-context-and-asi-01m9kvqm2ajhh8ayfyqtyt26pw/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/recursive-cleanup-check.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `check-candidate.mjs` check names, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass on this change with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/recursive-cleanup-check.mjs` well below `49,500 B`.
- Zero external npm dependencies; preserve the 75-file `tests/` inventory.
- Do NOT touch `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 98).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
