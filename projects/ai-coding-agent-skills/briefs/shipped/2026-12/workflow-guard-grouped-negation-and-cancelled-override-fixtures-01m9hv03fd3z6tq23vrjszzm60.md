---
title: Change Brief — Handle Grouped Negations and Cancelled Overrides in Workflow Ancestor Guard
type: brief
project: ai-coding-agent-skills
slug: workflow-guard-grouped-negation-and-cancelled-override-fixtures
change_id: workflow-guard-grouped-negation-and-cancelled-override-fixtures-01m9hv03fd3z6tq23vrjszzm60
github_issue: 576
lane: shipped
status: shipped
stage: merged
prs: "577, 580"
worktree_head: 71893d45609fdd50cf34da610b4698f582227f31
next_action: "PR #577 merged at 71893d45; queued for Wave 73 batched Archive PR"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/workflow-hardening.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 71893d45609fdd50cf34da610b4698f582227f31
receipt_sha256: ea5279c9db1892393e344c60c73019b7688d8dfd
summary: Replaced local negation lookbehind with parenthesis- and quote-aware status polarity scanner and added grouped-negation + intermediate cancelled() override fixtures
---

# Change Brief: Handle Grouped Negations and Cancelled Overrides in Workflow Ancestor Guard

## Goal

Close Wave 72-C PR #571 Claude Opus 5.5 R3 low finding #1 and the remaining `cancelled() || ...` intermediate-override fixture gap in `tests/workflow-hardening.test.mjs`:

1. **Track grouped negation polarity accurately in `tests/workflow-hardening.test.mjs`:**
   - Replace the simple local `!` lookbehind before status calls with a tiny, deterministic parenthesis/negation scanner (ignoring single-quoted string literals) so grouped negations like `!(github.event_name == 'push' || failure())` and `!(x && cancelled())` classify the outer polarity of status calls accurately (preventing both false acceptance of negated `failure()` inside `!(... || failure())` and false rejection of valid `!(... && cancelled())` / `!(cancelled() || ...)` forms where appropriate, while still rejecting `!always()`, `!success()`, and any `success()` call).
2. **Add regression fixtures in `tests/workflow-hardening.test.mjs`:**
   - Add synthetic fixtures covering:
     - `!(github.event_name == 'push' || failure())` (rejected as non-compliant downstream status override without a positive/valid skip-safe guard)
     - `!(x && cancelled())` / `!(cancelled() || failure())` grouped negation behavior
     - Intermediate job `M` using `if: cancelled() || github.event_name == 'push'` with downstream `deploy` relying on implicit `success()` (asserting the guard flags `deploy`)
     - Status tokens inside single-quoted strings (e.g. `needs.build.outputs.msg == 'always()'` must NOT count as a status function call).
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/workflow-guard-grouped-negation-and-cancelled-override-fixtures-01m9hv03fd3z6tq23vrjszzm60/` (`skip_specs: true`).

## Scope

1. `tests/workflow-hardening.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Runs strictly offline in `< 1s` with zero new external npm dependencies.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `scripts/**`, `tests/test-shard.test.mjs`, `tests/delivery-operations-fixture.mjs`, or `tests/delivery-operations-supervisor.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 73).

## Done Looks Like

- `node --test tests/workflow-hardening.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.
