---
title: Change Brief — Fix PR Watch Finalizing-Cancel Runner Outage Classification
type: brief
project: ai-coding-agent-skills
slug: pr-watch-finalizing-cancel-classification
change_id: pr-watch-finalizing-cancel-classification-01m9gy4nqv3qjng9phx12ngj96
github_issue: 528
prs: "530, 531"
lane: shipped
status: shipped
stage: pr-checks
track: loop-improvement
priority: 80
depends_on: none
worktree_head: 7da3afc12172c8a9281916ee4559dc6bc3d54ef1
next_action: "Monitoring PR #530 hosted CI (10-job native matrix)"
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, tests/pr-watch-snapshot.test.mjs
scope_specs: pr-watch-snapshot
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 86eb0567
receipt_sha256: none
summary: "Eliminated pr-watch-snapshot.mjs stale-rollup RUNNING blind spot on settled runner-outage runs while preserving REAL_CI_FAILURE -> AIKIDO_THREAD -> RUNNING precedence, added cancelled zero-step verify exemption and activeChecks field, restored 3-call CLEAN fast path, updated pr-watch-snapshot spec, and bumped release-train-supervisor 1.14.3 / delivery-operations 1.23.4 (Issue #528, PR #530 at f3aaa2d6, Archive PR #531 at 86eb0567)."
---

# Change Brief: Fix PR Watch Finalizing-Cancel Runner Outage Classification

## Goal

Eliminate the `pr-watch-snapshot.mjs` transient `RUNNING` / `activeRuns: 0` / `jobs: []` blind spot observed during Wave 63 PR #520 (split out from superseded `pr-watch-finalizing-cancel-and-typeof-scope-guard-01m9gqqzpbqsby0ha7q726jp5v` so it runs cleanly in parallel with `macos-ci-single-job-zero-starvation`):

1. **Classify finalizing zero-step runner-outage cancellations deterministically in `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs`:**
   - During Wave 63 PR #520 (`runId: 48618322154`), immediately after macOS shards hit 15-minute `CANCELLED` runner-acquisition timeouts while the aggregate `verify` job was finalizing, `pr-watch-snapshot.mjs` emitted `state: "RUNNING"` with `jobs: []` and `activeRuns: 0`, forcing a manual `gh run view` fallback before triggering `gh run rerun --failed`.
   - Update `pr-watch-snapshot.mjs` so runs containing cancelled zero-step runner-outage jobs (even when `verify` is finalizing or just completed) are classified deterministically as `RUNNER_OUTAGE_RERUNNABLE` (never `RUNNING` with `activeRuns: 0` and `jobs: []`).
2. **Add regression coverage in `tests/pr-watch-snapshot.test.mjs`:**
   - Prove finalizing-cancel runs emit `RUNNER_OUTAGE_RERUNNABLE` with exact `reruns[]` commands and never `RUNNING` with `activeRuns: 0` / `jobs: []`.
3. **Synchronize `release-train-supervisor` / `delivery-operations` companions** cleanly and author OpenSpec artifacts (`scope_specs: none`).

## Scope

1. Update `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs` and add regression coverage in `tests/pr-watch-snapshot.test.mjs`.
2. Synchronize `release-train-supervisor` (`1.14.2 -> 1.14.3`) and `delivery-operations` (`1.23.3 -> 1.23.4`) companions and author OpenSpec artifacts (`scope_specs: none`).

## Hard Invariants

- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).
- Do NOT touch `.github/**`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, or `openspec/specs/**` (disjoint from sibling `macos-ci-single-job-zero-starvation-01m9gy4nnjwjnwd5ytw6a6dkwd` except parallel companion `AGENTS.md`).
- Keep all `release-train-supervisor` scripts within their `AGENTS.md` byte caps and `script_static_scope` passing.

## Done Looks Like

- `tests/pr-watch-snapshot.test.mjs` proves finalizing-cancel runs emit `RUNNER_OUTAGE_RERUNNABLE` rather than `RUNNING` with `activeRuns: 0` / `jobs: []`.
- `node --test tests/pr-watch-snapshot.test.mjs tests/delivery-operations-supervisor.test.mjs tests/claude-packaging.test.mjs tests/well-known-skills.test.mjs tests/release-notes.test.mjs tests/documentation.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
