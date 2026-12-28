---
title: "Change Brief — Target <= 3m18s (3m + 10%) median CI across all runners via heavy-suite split and 12-shard Windows matrix"
type: brief
project: ai-coding-agent-skills
slug: three-minute-ci-matrix-and-heavy-suite-split
change_id: three-minute-ci-matrix-and-heavy-suite-split-01maxk8nw6fswp53aw6egbdzxa
github_issue: 1131
scope_paths: .github/AGENTS.md, .github/workflows/ci.yml, CONTRIBUTING.md, openspec/specs/ci-supply-chain/spec.md, openspec/specs/native-test-scheduling/spec.md, scripts/fixture-duration-parity.mjs, scripts/matrix-parity.mjs, scripts/shard-weights.json, scripts/test-shard.mjs, tests/check-candidate.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-helpers.mjs, tests/delivery-operations-supervisor-lifecycle.test.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-supervisor-runner-preclaim.test.mjs, tests/delivery-operations-supervisor-runner-recovery.test.mjs, tests/delivery-operations-supervisor-runner-boundary.test.mjs, tests/delivery-operations-wave-train.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/publishing.test.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling, ci-supply-chain
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 10
depends_on: none
prs: "1132, 1133"
next_action: none
worktree_head: f1e85cb885083078fa12ac378ae4cad8423e9082
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 9907957e32db8e2630b952b1e4cc202e212e83fc
review_gates_required: none
receipt_sha256: none
summary: Split 3 heavy delivery suites into 9 balanced outer suites and expanded Blacksmith Windows matrix 6 to 12 shards with darwin/2 rebalance (PR 1132, 1133; Windows peak cut -44.3% from 663s to 369s)
---

# Change Brief: Target `<= 3m18s` (`3m + 10%`) median CI across all runners via heavy-suite split and 12-shard Windows matrix

## Goal

Bring the **median CI run time to `<= 3m + 10%` (`<= 3m18s` / `198s`) across ALL runners** (Ubuntu, macOS, and Windows — and keep peak Windows/macOS shards right around `~3m`) per explicit operator target, without skipping tests or weakening assertions.

### Verified Live Hosted Telemetry from PR `#1129` (`run 52232731767`, commit `1e6cbd03`)
- **Ubuntu (`blacksmith-4vcpu-ubuntu-2404`, job `161524234587`):** `2m25s` (`145s`) — already under target.
- **macOS (`blacksmith-6vcpu-macos-latest`):**
  - `1/2` (job `161524234663`): `2m45s` (`165s`)
  - `2/2` (job `161524234581`): `3m27s` (`207s`) — median `3m06s`; shifting ~15–20s of suites from `2/2` to `1/2` brings BOTH macOS shards `<= 3m18s` (`~3m00s`).
- **Windows (`blacksmith-4vcpu-windows-2025`, 6 shards — total test sum `2,723s`, median `4m22s`, critical path `11m03s`):**
  - `1/6` (job `161524234690`): `2m45s` (`165s`, test sum `221.1s`)
  - `2/6` (job `161524234546`): `3m48s` (`228s`, test sum `347.9s`)
  - `3/6` (job `161524234596`): `7m52s` (`472s`, test sum `551.8s`; `delivery-operations-supervisor.test.mjs` = `416.7s`)
  - `4/6` (job `161524234622`): `4m56s` (`296s`, test sum `502.3s`; `delivery-operations-briefs.test.mjs` = `269.2s`)
  - `5/6` (job `161524234584`): `11m03s` (`663s`, test sum `788.0s`; `delivery-operations-supervisor-runner.test.mjs` = `537.0s`, `item55-pr-fix-lineage-goal-first.test.mjs` = `130.8s`, `low-touch-delivery.test.mjs` = `86.3s`)
  - `6/6` (job `161524234599`): `2m58s` (`178s`, test sum `311.5s`)

### Mathematical Path to `<= 3m18s` (`198s`)
- Each Windows shard spends ~30s on checkout/setup/build, leaving `~150–165s` of test execution budget per shard to finish in `<= 3m18s`.
- Only **3 test files** currently exceed `165s` on Windows:
  1. `tests/delivery-operations-supervisor-runner.test.mjs` (`537.0s`) -> partition into **4 balanced outer files** (`~135s` each on Windows)
  2. `tests/delivery-operations-supervisor.test.mjs` (`416.7s`) -> partition into **3 balanced outer files** (`~140s` each on Windows)
  3. `tests/delivery-operations-briefs.test.mjs` (`269.2s`) -> partition into **2 balanced outer files** (`~135s` each on Windows)
- With `2,723s` total Windows test sum distributed across **`12` Blacksmith Windows shards** (`total_shards: 12` in `.github/workflows/ci.yml`), average summed test load drops to `~227s` per shard (matching live `win1` `221.1s -> 2m45s` and `win6` `311.5s -> 2m58s`!), putting EVERY Windows shard at **`~2m45s–3m10s` (`<= 3m18s`)**.

## Scope

1. Split the 3 Windows test files exceeding `165s` into balanced outer `*.test.mjs` suites (each `<= ~140s` projected on Windows, preserving 1-to-1 test, subtest, inline check, assertion, coverage, and fixture isolation — verified by exact multiset inventory proof):
   - `delivery-operations-supervisor-runner.test.mjs` (`537.0s` -> 4 files)
   - `delivery-operations-supervisor.test.mjs` (`416.7s` -> 3 files)
   - `delivery-operations-briefs.test.mjs` (`269.2s` -> 2 files)
2. Expand the Blacksmith Windows matrix in `.github/workflows/ci.yml` from `6` to `12` shards (`blacksmith-4vcpu-windows-2025 (1/12)`..`(12/12)`), keeping GitHub-hosted fallback (`windows-latest (1/8)`..`(8/8)`) unchanged and updating `scripts/matrix-parity.mjs`, `.github/AGENTS.md`, `CONTRIBUTING.md`, `tests/publishing.test.mjs`, and narrow OpenSpec spec deltas for `native-test-scheduling` and `ci-supply-chain` (authorized via Decision Card `A2`) to stay coherent.
3. Update `tests/test-shards.mjs`, `scripts/fixture-duration-parity.mjs` (new suites in `expectedWorkerCounts` with `4` workers, NOT `legacySuites`), `scripts/test-shard.mjs` (12-shard `win32/12` placement separating all split heavy suites + balancing `darwin/2` so both macOS shards sit `<= 3m18s`, while preserving historical 77-file/78-file replay ceilings), `scripts/shard-weights.json` (proportional span apportionment following `calibration.deliveryOperationsSplit` across all four inventory-keyed span tables + additive PR `#1129` `run 52232731767` provenance while keeping historical run IDs/totals/ceilings/raw replays unchanged), `tests/fixture-durations.json`, `tests/fixture-shards.json`, `tests/test-shard.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/check-candidate.test.mjs` (`fourWorkerSuites`).

## Hard Invariants

- Never skip tests, relax assertions, or suppress genuine CI/security findings to shorten CI runtime.
- Preserve 1-to-1 exact test/subtest/assertion inventory and aggregate V8 coverage across all split files; per Decision Card `A2`, decompose `"deterministic runner cancels, resumes, relays and settles"` (`219,733 ms`) into independent top-level `fixtureTest` cases (and split the 3 heaviest 2-mode `runnerCases` pairs into single-mode cases) with exact sum-preserving duration apportionment (`2,730,057 ms` total unchanged) so **all 7** runner/supervisor split suites retain `Math.max(...totals) <= 1.05 * Math.min(...totals)` without weakening the balance bound.
- Keep `tests/check-candidate.test.mjs` (`fourWorkerSuites`), `tests/publishing.test.mjs`, and `tests/workflow-hardening.test.mjs` strictly aligned and passing locally before push.
- Zero edits to `skills/**`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `docs/**`, `README.md`, or root `AGENTS.md` (only narrow `A2`-authorized deltas for `native-test-scheduling` and `ci-supply-chain` plus `CONTRIBUTING.md`).
- Zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.

## Non-Goals

- Changing skill runtime behavior or bumping skill/marketplace versions.
- Modifying any OpenSpec specs outside the narrow `A2`-authorized `native-test-scheduling` and `ci-supply-chain` matrix-size scenarios.

## Done Looks Like

- All 3 >165s Windows suites split into `<= ~140s` outer files, Blacksmith Windows expanded to `12` shards, `darwin/2` rebalanced, all local parity/shard/check-candidate/workflow-hardening tests green, and live hosted CI on the PR confirms **median CI duration `<= 3m18s` (`3m + 10%`) across Ubuntu, macOS, and Windows**.
