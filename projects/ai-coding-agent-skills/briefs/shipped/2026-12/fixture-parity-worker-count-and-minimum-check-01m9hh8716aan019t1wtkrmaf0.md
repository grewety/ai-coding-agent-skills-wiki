---
title: Change Brief — Enforce Exact Fixture Worker Count and Minimum Registered Fixture Checks Locally
type: brief
project: ai-coding-agent-skills
slug: fixture-parity-worker-count-and-minimum-check
change_id: fixture-parity-worker-count-and-minimum-check-01m9hh8716aan019t1wtkrmaf0
github_issue: 549
lane: shipped
status: shipped
stage: merged
prs: "552, 553"
next_action: "Merged PR #552 (31eba572) on 9-job Blacksmith CI in 3m07s; awaiting Wave 69 batched closure archive"
worktree_head: 31eba572efaf065ebc9996678583fe01eef8f979
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/fixture-duration-parity.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 31eba572
receipt_sha256: none
summary: "Enforced exact fixed worker counts for all 9 calibrated suites and registered > workers locally in scripts/fixture-duration-parity.mjs."
---

# Change Brief: Enforce Exact Fixture Worker Count and Minimum Registered Fixture Checks Locally

## Goal

Close the Wave 68 PR #544 Claude Opus 5.5 review gap on `scripts/fixture-duration-parity.mjs` so local `check:candidate` catches every `tests/test-shard.test.mjs:398-400` fixture-sharding invariant in `< 1s` before pushing to CI:

1. **Enforce exact worker count and `registered fixtures > workers` in `scripts/fixture-duration-parity.mjs`:**
   - Currently `scripts/fixture-duration-parity.mjs` verifies duplicate registrations, missing/invalid `fixture-durations.json` entries, and worker-sum parity, but reads the worker count from `workers.length` in `tests/fixture-shards.json`.
   - Align with `tests/test-shard.test.mjs:398-400` by also verifying:
     1. Each of the 9 enforced suites has its expected fixed worker count (catching accidental worker-entry additions/removals that keep the sum unchanged).
     2. Each enforced suite has strictly more registered fixtures than workers (`registered.length > workers.length`).
2. **Add unit coverage in `tests/check-candidate.test.mjs` and author OpenSpec artifacts (`skip_specs: true`):**
   - Cover wrong worker count (same sum, wrong array length) and `registered <= workers` failure cases with actionable diagnostics.

## Scope

1. `scripts/fixture-duration-parity.mjs` and `tests/check-candidate.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `fixture_duration_parity` MUST remain `< 2s` on Windows with zero external npm dependencies and without mutating the worktree.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Completely file-disjoint from `.github/workflows/**` so it can run in parallel with `#354` (`aikido-insecure-cicd-pipeline-triage-01m9fypbgyesff2tjg6ydkhfpt`) in Wave 70!

## Done Looks Like

- `node --test tests/check-candidate.test.mjs tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.
