---
title: "Change Brief — CI guardrail: enforce 5-minute Blacksmith wall-time ceiling and unbundle slow suites from documentation.test.mjs"
type: brief
project: ai-coding-agent-skills
slug: ci-five-minute-shard-ceiling-and-doc-suite-split
change_id: ci-five-minute-shard-ceiling-and-doc-suite-split-01mb3vc066965vrk9884gahk21
github_issue: null
track: loop-improvement
priority: 5
depends_on: ci-windows-shard-rebalance-and-tick-calibration-01mb3jrkxzq9677g490kw94mhc, wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
scope_paths: scripts/limits.json, scripts/check-candidate.mjs, scripts/test-shard.mjs, scripts/shard-weights.json, .github/workflows/ci.yml, .github/AGENTS.md, openspec/specs/native-test-scheduling/spec.md, openspec/specs/ci-supply-chain/spec.md, tests/documentation.test.mjs, tests/docs-site.mjs, tests/docs-site.test.mjs, tests/openspec-policy-context.mjs, tests/openspec-policy-context.test.mjs, tests/wave-train-watchdog.mjs, tests/wave-train-watchdog.test.mjs, tests/wave-train-runner-derivation.mjs, tests/wave-train-runner-derivation.test.mjs, tests/wave-train-runner-tick.mjs, tests/wave-train-runner-tick.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-core.test.mjs, tests/fixture-shards.json, tests/fixture-durations.json, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/native-test-scheduling.test.mjs, tests/check-candidate.test.mjs, tests/workflow-hardening.test.mjs, tests/ci-supply-chain.test.mjs
scope_specs: native-test-scheduling, ci-supply-chain
lane: later
status: brief
stage: brief
prs: []
next_action: "Dual-model final sign-off (R5) and promote to Wave 58 after #1243 & #1244 ship"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: CI Guardrail — Enforce 5-Minute Blacksmith Wall-Time Ceiling & Unbundle Slow Suites from `documentation.test.mjs`

> Operator directive (2026-12-30): make the 5-minute (`300s`) PR CI wall-time target an obligatory, machine-enforced guardrail for every Blacksmith PR run.
> Live Wave 57 root-cause finding: `tests/documentation.test.mjs` alone took `811–946s` (`13.5–15.8m`) on Blacksmith Windows shard `3/12` because lines 2–6 directly side-effect-import 5 heavy non-doc suites (`./docs-site.mjs`, `./openspec-policy-context.mjs`, `./wave-train-watchdog.mjs`, `./wave-train-runner-derivation.mjs`, `./wave-train-runner-tick.mjs`) so all 6 ran serially inside shard `3/12` instead of spreading across all 12 Windows shards.

## Goal

1. **Promote the 5 side-effect-imported suites out of `tests/documentation.test.mjs` into real top-level `tests/*.test.mjs` files while keeping `tests/documentation.test.mjs` intact as a real entry file** (preserving root `AGENTS.md`, `CONTRIBUTING.md`, and `parallel_companions`):
   - Rename/move each of the 5 modules directly into its top-level `*.test.mjs` file (`tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`)—NOT thin wrappers, so `tests/test-shards.mjs` `testFiles()` sees the real source, `sourceDuration`, and process-mutation guards (`syncBuiltinESMExports`, `child_process`, etc.)—and remove those 5 side-effect imports from `tests/documentation.test.mjs`. Add explicit assertions in `tests/native-test-scheduling.test.mjs` / `tests/test-shard.test.mjs` that none of the 5 promoted suites is ever batched into shared-process Linux batches.
   - Unconditionally add **all 5 promoted files** to `.github/workflows/ci.yml`'s `verify-fast` `node --test` command alongside `tests/documentation.test.mjs`, and synchronize `.github/AGENTS.md`, `openspec/specs/ci-supply-chain/spec.md`, `tests/ci-supply-chain.test.mjs` (exact `verify-fast` command and `verify-native` step checks), and `tests/workflow-hardening.test.mjs` to enforce zero fast-path coverage loss.
   - Unconditionally apply the `tests/delivery-operations-supervisor.test.mjs` + `tests/delivery-operations-supervisor-core.test.mjs` split whenever any shard's observed Blacksmith job wall time exceeds `240s` (updating `tests/fixture-shards.json`, `tests/fixture-durations.json`, `tests/test-shards.mjs` `deliveryOperationsSuites`/`shardCounts`/`lowCpuLinuxSuites`, `tests/native-test-scheduling.test.mjs`, and `tests/workflow-hardening.test.mjs` delivery-operations inventory so `PORTABLE_TEST_FILES`, `inheritPath`, and `standalone` stay synchronized).
2. **Make the 5-minute (`300s`) PR CI wall-time budget obligatory on EVERY subsequent Blacksmith native PR via two distinct, well-defined checks:**
   - **Authoritative observed Blacksmith CI wall-time guardrail (`.github/workflows/ci.yml` downstream `verify` gate + `scripts/limits.json` + `openspec/specs/ci-supply-chain/spec.md`):**
     - Enforce **strictly when classification succeeded AND `fast_path === "false"` AND `use_blacksmith === "true"`** (skipping cleanly on fast-path docs/OpenSpec runs where `use_blacksmith=true` + `fast_path=true`, on fork PRs, and on GitHub-hosted fallback!).
     - Grant least-privilege `actions: read` on the `verify` job only (updating `checkVerifyPermissions` in `tests/ci-supply-chain.test.mjs`), pass `GH_TOKEN` (`${{ github.token }}`), `USE_BLACKSMITH`, `FAST_PATH`, `GITHUB_RUN_ID`, `GITHUB_RUN_ATTEMPT`, and `GITHUB_REPOSITORY` strictly via `env` (zero `${{ }}` interpolation inside `run:`), fetch `/actions/runs/{run_id}/attempts/{attempt}/jobs?per_page=100` with a bounded retry if any `completed_at` is temporarily null, require exact presence of all 15 expected Blacksmith `Verify skills (...)` jobs (`blacksmith-4vcpu-ubuntu-2404`, `blacksmith-6vcpu-macos-latest 1/2–2/2`, `blacksmith-4vcpu-windows-2025 1/12–12/12`), and fail closed if any job's `completed_at - started_at` exceeds `limits.json` `ciBlacksmithJobMaxSeconds: 300` or if timing/job evidence is missing/incomplete.
     - Structure the timing verification logic to accept an injected jobs payload so `tests/ci-supply-chain.test.mjs` can test offline: `verify` permissions/step/env contracts, `299s` pass / `300s` pass / `301s` fail boundaries, null/missing timestamps, missing/extra shard count, `fast_path=true && use_blacksmith=true` skip, and hosted/fork skip.
     - Scope `verify-native` job `timeout-minutes` by route (`${{ needs.classify.outputs.use_blacksmith == 'true' && 15 || 40 }}`) without adding new `uses:` actions in `verify-native` (preserving benchmark action parity and keeping GitHub-hosted fallback `macos-latest` unsharded / `windows-latest` 8 shards at `40` min).
   - **Predictive offline guardrail (`scripts/limits.json` + `scripts/check-candidate.mjs`):** Define the exact offline metric cleanly (distinguishing whole-file non-split Blacksmith measured span vs multi-worker parallel fixture modeled wall peak) and run a pre-implementation replay against post-`#1243`/`#1244` calibration (including macOS `1/2–2/2` margin) before freezing `ciBlacksmithWallWarnMs` (`200000`) / `ciBlacksmithWallMaxMs` (`240000`), stopping to re-scope if replay reveals another over-budget suite rather than weakening caps. Bootstrap provisional `>= 100 ms` weights for the promoted files and refresh every affected entry from this PR's own live Blacksmith run before final review.

## Scope

- Update `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `.github/workflows/ci.yml`, `.github/AGENTS.md`, `openspec/specs/native-test-scheduling/spec.md`, `openspec/specs/ci-supply-chain/spec.md`, `tests/documentation.test.mjs`, rename/move the 5 bundled suites (`tests/docs-site.*`, `tests/openspec-policy-context.*`, `tests/wave-train-watchdog.*`, `tests/wave-train-runner-derivation.*`, `tests/wave-train-runner-tick.*`), `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-supervisor-core.test.mjs`, `tests/fixture-shards.json`, `tests/fixture-durations.json`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/native-test-scheduling.test.mjs`, `tests/check-candidate.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/ci-supply-chain.test.mjs`.

## Hard Invariants

- **Zero coverage loss (full & fast-path), intact `tests/documentation.test.mjs`, and full Linux isolation:** Keep `tests/documentation.test.mjs` as a valid standalone documentation test suite (zero changes to root `AGENTS.md` / `CONTRIBUTING.md`), promote real `*.test.mjs` source files (never thin wrappers that evade `test-shards.mjs` mutation/isolation checks), assert none of the 5 promoted suites is batched on Linux, and unconditionally run all 5 promoted suites in `verify-fast` (`ci.yml`, `.github/AGENTS.md`, `ci-supply-chain.test.mjs`, `workflow-hardening.test.mjs`).
- **Supply-chain, permission & action-parity safety:** Grant `actions: read` strictly on the `verify` job only; pass all tokens and run metadata via `env` (zero `${{ }}` in `run:`); add zero new `uses:` actions in `verify-native`.
- **Fail-closed route gating:** Enforce the authoritative `<= 300s` observed Blacksmith duration check in `verify` strictly when `classify` succeeded AND `fast_path === "false"` AND `use_blacksmith === "true"`, never breaking fast-path PRs (`fast_path=true && use_blacksmith=true`) or lowering GitHub-hosted fallback (`macos-latest` unsharded, `windows-latest` 8 shards) below `40` minutes.
- **Deterministic sharding & headroom:** Identical `(platform, layout, inventory)` inputs yield identical deterministic shard assignments with zero uncalibrated/stale `shard-weights.json` entries; `openspec/specs/native-test-scheduling/spec.md` and `openspec/specs/ci-supply-chain/spec.md` MUST stay `< 38,250` bytes.
- **Proven margin before hard enforcement:** Before final merge, prove live Blacksmith wall-clock margin (**every** Ubuntu/macOS/Windows job `<= 270s`, giving `>= 30s` variance headroom under the `300s` hard cap) across at least 2 consecutive live Blacksmith runs on this PR (stopping to re-scope if another suite exceeds the budget rather than weakening caps). Hold promotion until `#1243` and `#1244` ship.

## Non-Goals

- Changing production skill behavior, OpenSpec schemas, or GitHub-hosted fallback runner counts.
- Weakening Windows ACL/isolation fixtures or disabling native Windows/macOS CI coverage.

## Done Looks Like

- All 5 bundled suites run as real independent top-level `tests/*.test.mjs` files (isolated on Linux and unconditionally run in `verify-fast`), `tests/documentation.test.mjs` stays intact and fast, `.github/workflows/ci.yml` `verify` enforces authoritative `<= 300s` completed-job wall time on all 15 Blacksmith jobs when `fast_path=false && use_blacksmith=true` (with offline boundary/skip tests in `tests/ci-supply-chain.test.mjs` and route-scoped `15m`/`40m` timeout), `scripts/limits.json` + `check:candidate` enforce calibrated modeled wall-time ceilings (`< 38,250 B` on both specs), and `>= 2` consecutive live Blacksmith runs finish every job cleanly at **`<= 270s`** (`<= 300s` hard cap).
