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
scope_paths: scripts/limits.json, scripts/check-candidate.mjs, scripts/test-shard.mjs, scripts/shard-weights.json, .github/workflows/ci.yml, openspec/specs/native-test-scheduling/spec.md, tests/documentation.test.mjs, tests/docs-site.test.mjs, tests/openspec-policy-context.test.mjs, tests/wave-train-watchdog.test.mjs, tests/wave-train-runner-derivation.test.mjs, tests/wave-train-runner-tick.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-core.test.mjs, tests/fixture-shards.json, tests/fixture-durations.json, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/native-test-scheduling.test.mjs, tests/check-candidate.test.mjs, tests/workflow-hardening.test.mjs, tests/ci-supply-chain.test.mjs
scope_specs: native-test-scheduling
lane: later
status: brief
stage: brief
prs: []
next_action: "Dual-model final approval (R4) and promote to Wave 58 after #1243 & #1244 ship"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: CI Guardrail — Enforce 5-Minute Blacksmith Wall-Time Ceiling & Unbundle Slow Suites from `documentation.test.mjs`

> Operator directive (2026-12-30): make the 5-minute (`300s`) PR CI wall-time target an obligatory, machine-enforced guardrail for every Blacksmith PR run.
> Live Wave 57 root-cause finding: `tests/documentation.test.mjs` alone took `811–946s` (`13.5–15.8m`) on Blacksmith Windows shard `3/12` because lines 2–6 directly side-effect-import 5 heavy non-doc suites (`./docs-site.mjs`, `./openspec-policy-context.mjs`, `./wave-train-watchdog.mjs`, `./wave-train-runner-derivation.mjs`, `./wave-train-runner-tick.mjs`) so all 6 ran serially inside shard `3/12` instead of spreading across all 12 Windows shards. Meanwhile every other Blacksmith shard on PR `#1247` (`Ubuntu`, `macOS 1/2–2/2`, and 10 of 12 Windows shards including split Supervisor suites) already ran in **`1m33s–4m58s` wall clock** (`<= 5 min`).

## Goal

1. **Unbundle the 5 side-effect-imported suites out of `tests/documentation.test.mjs` while keeping `tests/documentation.test.mjs` intact as a real entry file** (preserving root `AGENTS.md`, `CONTRIBUTING.md`, and `parallel_companions`):
   - Create explicit top-level discovered test files (`tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`) importing their existing modules and remove those 5 side-effect imports from `tests/documentation.test.mjs`.
   - Unconditionally add **all 5 promoted files** (`tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`) to `.github/workflows/ci.yml`'s `verify-fast` `node --test` command alongside `tests/documentation.test.mjs`, and update both `tests/ci-supply-chain.test.mjs` (exact `verify-fast` command and `verify-native` step checks) and `tests/workflow-hardening.test.mjs` to enforce zero fast-path coverage loss.
   - Split `tests/delivery-operations-supervisor.test.mjs` into `tests/delivery-operations-supervisor.test.mjs` + `tests/delivery-operations-supervisor-core.test.mjs` only if post-unbundling live Blacksmith wall time exceeds `240s` test span / `300s` job wall time (updating `tests/fixture-shards.json`, `tests/fixture-durations.json`, `tests/test-shards.mjs` `deliveryOperationsSuites`/`shardCounts`/`lowCpuLinuxSuites`, and `tests/native-test-scheduling.test.mjs` accordingly).
2. **Make the 5-minute (`300s`) PR CI wall-time budget obligatory on EVERY subsequent Blacksmith PR via two distinct, well-defined checks:**
   - **Authoritative observed Blacksmith CI wall-time guardrail (`.github/workflows/ci.yml` downstream `verify` gate + `scripts/limits.json`):** In the downstream `verify` aggregate gate (when `use_blacksmith == 'true'`), inspect authoritative GitHub Actions completed-job `started_at` and `completed_at` timestamps across **every** Blacksmith `Verify skills` job (`blacksmith-4vcpu-ubuntu-2404`, `blacksmith-6vcpu-macos-latest 1/2–2/2`, `blacksmith-4vcpu-windows-2025 1/12–12/12`) against `limits.json` `ciBlacksmithJobMaxSeconds: 300`, failing closed if any job exceeds `300s` or if timing evidence is missing/incomplete. Any optional in-job `GITHUB_ENV` elapsed diagnostic avoids `${{ }}` interpolation in `run:` and avoids adding new `uses:` actions in `verify-native` (preserving `ci-supply-chain.test.mjs` and benchmark action-parity invariants). Scope `verify-native` job `timeout-minutes` by route (`${{ needs.classify.outputs.use_blacksmith == 'true' && 15 || 40 }}`) so GitHub-hosted fallback (`macos-latest` unsharded, `windows-latest` 8 shards) retains its `40`-minute bound untouched.
   - **Predictive offline guardrail (`scripts/limits.json` + `scripts/check-candidate.mjs`):** Define the exact offline metric cleanly (distinguishing **whole-file non-split Blacksmith measured span** vs **multi-worker parallel fixture modeled wall peak**) and run a pre-implementation replay against post-`#1243`/`#1244` calibration (including macOS `1/2–2/2` margin!) before freezing `ciBlacksmithWallWarnMs` (`200000`) / `ciBlacksmithWallMaxMs` (`240000`) modeled wall-clock thresholds (stopping to re-scope if replay reveals any additional over-budget suite rather than weakening caps). Bootstrap provisional `>= 100 ms` weights for the newly promoted top-level files and refresh every affected entry from this PR's own live Blacksmith run before final review.

## Scope

- Update `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `.github/workflows/ci.yml`, `openspec/specs/native-test-scheduling/spec.md`, `tests/documentation.test.mjs`, `tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-supervisor-core.test.mjs`, `tests/fixture-shards.json`, `tests/fixture-durations.json`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/native-test-scheduling.test.mjs`, `tests/check-candidate.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/ci-supply-chain.test.mjs`.
- Update `openspec/specs/native-test-scheduling/spec.md` via `MODIFIED` deltas (updating file-count, named-separation, authoritative observed 300s Blacksmith guardrail, and calibration refresh workflow requirements without weakening any separation).

## Hard Invariants

- **Zero coverage loss (full & fast-path) & intact `tests/documentation.test.mjs` entry:** Keep `tests/documentation.test.mjs` as a valid standalone documentation test suite (zero changes needed to `AGENTS.md` / `CONTRIBUTING.md`), unconditionally run all 5 promoted suites in `verify-fast` (`ci.yml`, verified by `ci-supply-chain.test.mjs` and `workflow-hardening.test.mjs`), and never drop, skip, or weaken any test case or fixture isolation.
- **Supply-chain & action-parity safety:** Do not introduce `${{ }}` expression interpolation in `run:` scripts or new `uses:` actions in `verify-native` that violate `tests/ci-supply-chain.test.mjs`.
- **Deterministic sharding per `(platform, layout, inventory)`:** Identical inputs (including platform and layout) must yield identical deterministic shard assignments with 100% file membership and zero uncalibrated/stale `shard-weights.json` entries.
- **Route-scoped timeout & hosted-fallback safety:** Never lower GitHub-hosted fallback (`macos-latest` unsharded, `windows-latest` 8 shards) below `40` minutes; enforce the authoritative `<= 300s` observed wall-time check in `verify` strictly when `use_blacksmith == 'true'` with boundary and missing-evidence failure tests.
- **Spec headroom preserved:** `openspec/specs/native-test-scheduling/spec.md` MUST remain **`< 38,250` bytes** (consolidating superseded historical prose via `MODIFIED` deltas if needed while preserving all active invariants).
- **No self-weakening caps & prerequisite custody:** Hold promotion until `#1243` and `#1244` ship; if pre-implementation replay reveals another suite exceeding the 300s wall-clock ceiling, stop and re-scope rather than loosening caps.

## Non-Goals

- Changing production skill behavior, OpenSpec schemas, or GitHub-hosted fallback runner counts.
- Weakening Windows ACL/isolation fixtures or disabling native Windows/macOS CI coverage.

## Done Looks Like

- All 5 bundled suites run as independent top-level `tests/*.test.mjs` files and unconditionally remain in `verify-fast` (`ci.yml` + `ci-supply-chain.test.mjs` + `workflow-hardening.test.mjs`), `tests/documentation.test.mjs` stays intact and fast, `.github/workflows/ci.yml` enforces authoritative `<= 300s` completed-job wall time in `verify` across every Blacksmith Ubuntu/macOS/Windows job with route-scoped `timeout-minutes` (`15` Blacksmith / `40` hosted), `scripts/limits.json` + `check:candidate` enforce calibrated modeled wall-time ceilings (`> 200s` warn / `> 240s` fail, `native-test-scheduling/spec.md < 38,250 B`), and live Blacksmith PR CI finishes every job cleanly in **`<= 300s`**.
