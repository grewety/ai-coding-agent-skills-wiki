---
title: Change Brief — Harden PR Watch Finalizing-Cancel State and Static Scope typeof Guard
type: brief
project: ai-coding-agent-skills
slug: pr-watch-finalizing-cancel-and-typeof-scope-guard
change_id: pr-watch-finalizing-cancel-and-typeof-scope-guard-01m9gqqzpbqsby0ha7q726jp5v
github_issue: null
lane: later
status: ready
stage: brief
track: loop-improvement
priority: 75
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, scripts/script-static-scope.mjs, tests/check-candidate.test.mjs, tests/pr-watch-snapshot.test.mjs
scope_specs: none
updated: 2026-12-10
---

# Change Brief: Harden PR Watch Finalizing-Cancel State and Static Scope `typeof` Guard

## Goal

Close two concrete Wave 63 operational/review findings in code so Supervisors never need manual `gh run view` fallbacks and future scripts never hit false positives on `typeof` feature checks:

1. **Eliminate `pr-watch-snapshot.mjs` transient `RUNNING` / `activeRuns: 0` blind spot during finalizing runner-outage cancellations:**
   - During Wave 63 PR #520 (`runId: 48618322154`), immediately after macOS shards 2/4, 3/4, and 4/4 hit 15-minute `CANCELLED` runner-acquisition timeouts while the aggregate `verify` job was finalizing, `pr-watch-snapshot.mjs` emitted `state: "RUNNING"` with `jobs: []` and `activeRuns: 0`, forcing a manual `gh run view` fallback before triggering `gh run rerun --failed`.
   - Update `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs` so completed runs containing cancelled zero-step runner-outage jobs (even when `verify` is finalizing or just completed) are classified deterministically as `RUNNER_OUTAGE_RERUNNABLE` (never `RUNNING` with `activeRuns: 0` and `jobs: []`), and add regression tests in `tests/pr-watch-snapshot.test.mjs`.
2. **Allow safe JavaScript `typeof <identifier>` guards in `scripts/script-static-scope.mjs`:**
   - Wave 63 PR #519's Claude Opus 5.5 R1 review noted that `scripts/script-static-scope.mjs` flags `typeof undeclaredGlobal` (e.g., `typeof Deno`) as an undeclared identifier even though `typeof` on an undeclared identifier is valid, non-throwing ECMAScript.
   - Skip undeclared-identifier errors for the direct identifier operand of unary `typeof` (while still checking computed expressions such as `typeof fn(undeclared)`), and add positive/negative unit tests in `tests/check-candidate.test.mjs`.
3. **Synchronize `release-train-supervisor` / `delivery-operations` companions** cleanly and author OpenSpec artifacts (`scope_specs: none`).

## Scope

1. Update `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs` and add regression coverage in `tests/pr-watch-snapshot.test.mjs`.
2. Update `scripts/script-static-scope.mjs` and add `typeof` unit tests in `tests/check-candidate.test.mjs`.
3. Synchronize `release-train-supervisor` / `delivery-operations` companion version pins and author OpenSpec artifacts (`scope_specs: none`).

## Hard Invariants

- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).
- Keep `scripts/check-candidate.mjs` and `scripts/script-static-scope.mjs` well under `49,500 B` and all `release-train-supervisor` / `wiki-delivery-sync` scripts within their `AGENTS.md` byte caps.
- `script_static_scope` MUST continue passing all packaged skill scripts in `< 500ms` with zero false positives and still reject undeclared references inside `typeof foo(undeclared)`.

## Done Looks Like

- `tests/pr-watch-snapshot.test.mjs` proves finalizing-cancel runs emit `RUNNER_OUTAGE_RERUNNABLE` rather than `RUNNING` with `activeRuns: 0` / `jobs: []`.
- `tests/check-candidate.test.mjs` proves `typeof SomeRuntimeGlobal` passes while `typeof fn(missingVar)` still fails with exact path, line, and identifier.
- `node --test tests/pr-watch-snapshot.test.mjs tests/check-candidate.test.mjs tests/well-known-skills.test.mjs tests/claude-packaging.test.mjs tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
