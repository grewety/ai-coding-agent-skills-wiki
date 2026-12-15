---
title: Change Brief — Add Calibrated Fixture Parity Check to check-candidate and Harden Claude OAuth Refresh Hint
type: brief
project: ai-coding-agent-skills
slug: candidate-fixture-parity-and-oauth-refresh
change_id: candidate-fixture-parity-and-oauth-refresh-01m9h6487xs482phrfnwd2k4w5
github_issue: 537
lane: shipped
status: shipped
stage: pr-open
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/run-readonly-review.mjs, tests/check-candidate.test.mjs, tests/run-readonly-review.test.mjs, tests/release-notes.test.mjs
scope_specs: none
prs: "540, 541"
worktree_head: 9d296d4b8ebcb2889b529089c7cfe4f5363602c6
next_action: "Waiting for PR #540 hosted CI and Aikido checks to settle (Claude Opus 5.5 R1 approved, rebased on 5bf22ca3)"
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 49cc9fd2
receipt_sha256: none
summary: "Added 268ms fixture_duration_parity preflight check in scripts/check-candidate.mjs, hardened expired Claude host OAuth recovery guidance and bounded injectable refreshOAuth seam in scripts/run-readonly-review.mjs, restored options.evidenceOption in check-candidate.test.mjs, and switched release-notes.test.mjs to content-addressed slug matching (Issue #537, PR #540 at 93ec6766, Archive PR #541 at 49cc9fd2)."
---

# Change Brief: Add Calibrated Fixture Parity Check to `check-candidate` and Harden Claude OAuth Refresh Hint

## Goal

Eliminate the two Wave 66 preventable roundtrips (12m CI failure on PR #535 + expired Claude host OAuth retry) and fold in two low-severity Wave 66 test-hardening notes:

1. **Catch uncalibrated top-level `fixtureTest(...)` registrations locally in `scripts/check-candidate.mjs` (`fixture_duration_parity`):**
   - In Wave 66 PR #535, adding 3 top-level `fixtureTest(...)` calls inside `tests/wiki-issue-intake.mjs` (imported by calibrated suite `tests/delivery-operations-briefs.test.mjs`) broke `tests/test-shard.test.mjs` in hosted CI (`delivery-operations-briefs.test.mjs has no recorded duration for ...`) because `check-candidate.mjs` did not check calibrated fixture-duration parity.
   - Add a fast (`< 1s`), zero-execution parity check in `scripts/check-candidate.mjs` (triggered whenever `tests/**` changes, or on every run if fast enough) that discovers registered `fixtureTest` names for the calibrated suites in `tests/test-shards.mjs` (or checks every `fixtureDurations`-backed suite) and fails immediately with an actionable hint (`Add the duration to tests/test-shards.mjs or nest under an existing fixtureTest via await t.test(...)`) when any registered top-level `fixtureTest` lacks a `fixtureDurations` entry or duplicates an existing name.
   - Add positive and negative unit tests in `tests/check-candidate.test.mjs`, and also restore `options.evidenceOption` alongside `typeof SomeRuntimeGlobal` in the passing baseline fixture of the candidate-level `script_static_scope` test (closing the Wave 66 PR #534 low-severity Claude Opus 5.5 note).
2. **Harden Claude host OAuth refresh ergonomics in `scripts/run-readonly-review.mjs`:**
   - In Wave 66 `#533`, `run-readonly-review.mjs` stopped on expired host OAuth with `Run claude -p "ok" --max-turns 2 or claude auth login`, and running `claude -p "ok" --max-turns 2` printed `Warning: no stdin data received in 3s... Error: Reached max turns (2)` with exit 1 even though it refreshed the OAuth token.
   - Update the expired-OAuth guidance and/or add an explicit bounded read-only refresh step (or clean stdin-closed `--max-turns 1` / `--tools ""` probe command) in `scripts/run-readonly-review.mjs` with deterministic unit coverage in `tests/run-readonly-review.test.mjs`.
3. **Make `tests/release-notes.test.mjs` content-addressed for the Wave 66 slug entry:**
   - Replace the positional `entries[1]` assumption in `tests/release-notes.test.mjs` with content-based `entries.find(...)` matching the sibling runner/labels assertions (closing the Wave 66 PR #535 low-severity Claude Opus 5.5 note).
4. **Author OpenSpec artifacts (`scope_specs: none`, `skip_specs: true`).**

## Scope

1. Update `scripts/check-candidate.mjs`, `scripts/run-readonly-review.mjs`, `tests/check-candidate.test.mjs`, `tests/run-readonly-review.test.mjs`, and `tests/release-notes.test.mjs`.
2. Author OpenSpec artifacts (`scope_specs: none`, `skip_specs: true`).

## Hard Invariants

- Keep `scripts/check-candidate.mjs` and `scripts/run-readonly-review.mjs` well within all repository byte caps (`<= 49,500 B` / existing caps) and zero external npm dependencies.
- `fixture_duration_parity` MUST execute cleanly in `< 2s` without running full test suites and without mutating the repository or worktree.
- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory) and keep all existing `tests/test-shard.test.mjs` invariants passing.
- Disjoint from `macos-timings-ci-spec-parity-and-active-run-fixture-01m9h331q13jcn49cangthx3xq` (enabling a 2-Driver parallel Wave 67).

## Done Looks Like

- `scripts/check-candidate.mjs` catches any uncalibrated top-level `fixtureTest(...)` registration in `< 2s` locally before push/review.
- `scripts/run-readonly-review.mjs` provides a clean, tested OAuth refresh command/flow without stdin-timeout or max-turns false failures.
- `tests/check-candidate.test.mjs` retains both `options.evidenceOption` and `typeof SomeRuntimeGlobal` in its passing static-scope baseline, and `tests/release-notes.test.mjs` matches the slug changelog entry by content instead of `entries[1]`.
- `node --test tests/check-candidate.test.mjs tests/run-readonly-review.test.mjs tests/release-notes.test.mjs tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
