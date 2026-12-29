---
title: "Change Brief — Reconcile native-test-scheduling override spec drift and recalibrate Windows shard durations"
type: brief
project: ai-coding-agent-skills
slug: reconcile-native-test-scheduling-drift-and-shard-timings
change_id: reconcile-native-test-scheduling-drift-and-shard-timings-01mb0rh5gds21d8r5mpx2zree2
github_issue: "1210"
scope_paths: openspec/specs/native-test-scheduling/spec.md, tests/fixture-durations.json, tests/fixture-shards.json, tests/test-shards.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
lane: shipped
status: shipped
stage: pr-open
priority: 20
depends_on: none
prs: "1213"
next_action: "Watch PR #1213 CI and settle checks"
worktree_head: fdef4b4239f8c86669fa5182f95039f62ad6ea3c
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: d22f6fe9
review_gates_required: none
receipt_sha256: none
summary: "Reconcile native-test-scheduling spec drift and recalibrate win32/12 placement and Supervisor weights from run 52506583519 (PR #1213, #1210)"
---

# Change Brief: Reconcile native-test-scheduling override spec drift and recalibrate Windows shard durations

## Goal

1. Resolve the confirmed Wave-50 spec contradiction (`override-changes-fixture-job-layout`) in `openspec/specs/native-test-scheduling/spec.md:43,107` vs `tests/test-shards.mjs:22,121,437-446` (`fixtureWorkerCount`, per-job duration estimate recomputation, and job re-sorting during sharded native runs while keeping CI shard counts, total file estimates, and fixture isolation unchanged).
2. Recalibrate `tests/fixture-durations.json` and `tests/fixture-shards.json` (and matching shard tests) using post-`#1206` Windows CI `TEST_SHARD_TIMINGS_MS` (where shard `5/12` dropped to `435s`, while `9/12` hit `564s`, `6/12` `542s`, `7/12` `527s`, `4/12` `520s`) to pull the peak Windows critical path toward `~420–440s`.

## Scope

- `openspec/specs/native-test-scheduling/spec.md` (delta spec aligning override behavior)
- `tests/fixture-durations.json`, `tests/fixture-shards.json`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`

## Hard Invariants

- Preserve CI shard counts (`12` Windows, `2` macOS, `1` Ubuntu), complete fixture inventory (`fixture_duration_parity`), and fixture isolation.
- Do not change `skills/**` or runtime production files in `skills/`.

## Non-Goals

- Do not alter runtime worker behavior in `test-shards.mjs` beyond verified shard-weight calibration.

## Done Looks Like

- `override-changes-fixture-job-layout` drift resolves cleanly (`0` contradictions in `wave-recap`).
- `check:candidate`, `npm test`, and Windows 12-shard matrix pass with lower peak shard span (`< 480s` target on comparable runners).
