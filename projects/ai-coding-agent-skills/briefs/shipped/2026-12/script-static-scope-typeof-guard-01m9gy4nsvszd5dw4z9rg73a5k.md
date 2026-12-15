---
title: Change Brief — Allow Safe typeof Identifier Guards in Static Scope Lint
type: brief
project: ai-coding-agent-skills
slug: script-static-scope-typeof-guard
change_id: script-static-scope-typeof-guard-01m9gy4nsvszd5dw4z9rg73a5k
github_issue: 532
prs: "534, 536"
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 70
depends_on: none
worktree_head: 43921a6a08470671c7b296c658899402988e5f3c
next_action: "Merged via PR #534; awaiting batched Wave 66 archive after #533 merges"
scope_paths: scripts/script-static-scope.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 43921a6a08470671c7b296c658899402988e5f3c
receipt_sha256: none
summary: "Allowed bare and parenthesized typeof identifier guards in script-static-scope.mjs with full compound-operand regression coverage (PR #534, archived via PR #536)."
---

# Change Brief: Allow Safe `typeof` Identifier Guards in Static Scope Lint

## Goal

Close the Wave 63 PR #519 Claude Opus 5.5 R1 review finding on `scripts/script-static-scope.mjs` (split out from superseded `pr-watch-finalizing-cancel-and-typeof-scope-guard-01m9gqqzpbqsby0ha7q726jp5v` for clean parallel execution):

1. **Allow safe JavaScript `typeof <identifier>` guards in `scripts/script-static-scope.mjs`:**
   - Currently `scripts/script-static-scope.mjs` flags `typeof undeclaredGlobal` (e.g., `typeof Deno`) as an undeclared identifier even though unary `typeof` on a bare undeclared identifier is valid, non-throwing ECMAScript.
   - Skip undeclared-identifier errors for the direct bare identifier operand of unary `typeof` (while still checking member/call/computed expressions such as `typeof fn(undeclared)` or `typeof missingObj.prop`!).
2. **Add positive and negative unit tests in `tests/check-candidate.test.mjs`:**
   - Prove `typeof SomeRuntimeGlobal` passes while `typeof fn(missingVar)` and `typeof missingObj.prop` still fail with exact file path, line number, and identifier name.
3. **Author OpenSpec artifacts (`scope_specs: none`).**

## Scope

1. Update `scripts/script-static-scope.mjs` and add regression tests in `tests/check-candidate.test.mjs`.
2. Author OpenSpec artifacts (`scope_specs: none`).

## Hard Invariants

- Zero external npm dependencies added (`package.json` / `package-lock.json` untouched).
- Keep `scripts/script-static-scope.mjs` pure (zero `fs` calls) and well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).
- `script_static_scope` MUST continue passing all packaged skill scripts in `< 500ms` with zero false positives.

## Done Looks Like

- `tests/check-candidate.test.mjs` proves `typeof SomeRuntimeGlobal` passes while `typeof fn(missingVar)` and `typeof missingObj.prop` still fail with exact path, line, and identifier.
- `node --test tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
