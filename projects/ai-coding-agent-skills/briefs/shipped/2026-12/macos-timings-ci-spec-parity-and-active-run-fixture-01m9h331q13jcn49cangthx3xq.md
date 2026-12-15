---
title: Change Brief — Restore macOS Timings Env, CI Spec Matrix Count, and Active-Run Fixture
type: brief
project: ai-coding-agent-skills
slug: macos-timings-ci-spec-parity-and-active-run-fixture
change_id: macos-timings-ci-spec-parity-and-active-run-fixture-01m9h331q13jcn49cangthx3xq
github_issue: 538
lane: shipped
status: shipped
stage: merged-pending-archive
track: loop-improvement
priority: 60
depends_on: none
scope_paths: .github/workflows/ci.yml, tests/pr-watch-snapshot.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: ci-supply-chain, native-test-scheduling
prs: "539, 541"
worktree_head: 5bf22ca3e964128dba4117d3adafe8c4a2e97453
next_action: "Merged to main at 5bf22ca3; awaiting PR #540 merge for batched Wave 67 archive PR"
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 49cc9fd2
receipt_sha256: none
summary: "Restored TEST_SHARD_TIMINGS on unsharded macos-latest CI job (live-verified across 75 files), aligned ci-supply-chain (10-job matrix) and native-test-scheduling (replay titles) specs, and fixed activeFailure/activeThread workflow fixtures in pr-watch-snapshot.test.mjs (Issue #538, PR #539 at 5bf22ca3, Archive PR #541 at 49cc9fd2)."
---

# Change Brief: Restore macOS Timings Env, CI Spec Matrix Count, and Active-Run Fixture

## Goal

Close the four low-severity Claude Opus 5.5 review notes recorded across Wave 65 (PR #529, PR #530, and Archive PR #531):

1. **Emit `TEST_SHARD_TIMINGS_MS` spans on the unsharded `macos-latest` CI job (`.github/workflows/ci.yml`):**
   - Pass `TEST_SHARD_TIMINGS: "1"` on the `macos-latest` job (`if: matrix.total_shards == 1`) so hosted macOS runs continue emitting per-file duration summaries needed for future `scripts/shard-weights.json` recalibration and 2-/4-shard replay validation.
2. **Align `openspec/specs/ci-supply-chain/spec.md` and `openspec/specs/native-test-scheduling/spec.md` wording:**
   - Update `openspec/specs/ci-supply-chain/spec.md` line 212 (`eleven-job native matrix` -> `ten-job native matrix`) via a clean `ci-supply-chain` delta spec so all specs agree on the 10-job matrix.
   - Update stale `CI` titles on the two macOS replay scenarios in `openspec/specs/native-test-scheduling/spec.md` (lines 161 and 172) to reflect that they are replay layouts.
3. **Fix `runnerFixture` active-run option in `tests/pr-watch-snapshot.test.mjs`:**
   - Change `runs: [run("in_progress", null)]` to `workflow: run("in_progress", null)` on the `activeFailure` and `activeThread` regression tests (lines 271 and 304) so both tests exercise the `runs.activeRuns.size > 0` path directly in addition to `runs.active`.

## Scope

1. Update `.github/workflows/ci.yml`, `tests/pr-watch-snapshot.test.mjs`, and `tests/workflow-hardening.test.mjs`.
2. Author OpenSpec artifacts with delta specs for `ci-supply-chain` and `native-test-scheduling`.

## Hard Invariants

- Preserve the 10-job native CI matrix (`1 ubuntu-latest + 1 macos-latest + 8 windows-latest`), all SHA-pinned Actions, and `persist-credentials: false`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).
- Pass `check:candidate` (`openspec`, `archive_projection`, `delta_semantic_regression`, `matrix_parity`) with zero failures, warnings, or headroom alerts.

## Done Looks Like

- Hosted `macos-latest` CI job emits `TEST_SHARD_TIMINGS_MS` while remaining 1 unsharded job.
- `tests/pr-watch-snapshot.test.mjs` exercises `workflow: run("in_progress", null)` for both `activeFailure` and `activeThread` precedence tests.
- `ci-supply-chain` and `native-test-scheduling` specs agree cleanly on the 10-job matrix and macOS replay titles.
