---
title: "Change Brief — CI guardrail: enforce 5-minute Blacksmith wall-time ceiling and unbundle slow suites from documentation.test.mjs"
type: brief
project: ai-coding-agent-skills
slug: ci-five-minute-shard-ceiling-and-doc-suite-split
change_id: ci-five-minute-shard-ceiling-and-doc-suite-split-01mb3vc066965vrk9884gahk21
github_issue: "1261"
track: loop-improvement
priority: 5
depends_on: ci-windows-shard-rebalance-and-tick-calibration-01mb3jrkxzq9677g490kw94mhc, wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
brief_review_status: approved
brief_review_by: "codex/gpt-6.3-astra + agy/claude-opus-5-5-high"
brief_review_at: 2026-12-30
brief_review_sha256: 892dd0fb586142d731f8829492a2d6a3e60f265710c5fc14d80c47306fb4ea4e
scope_paths: scripts/limits.json, scripts/check-candidate.mjs, scripts/fixture-duration-parity.mjs, scripts/test-shard.mjs, scripts/shard-weights.json, .github/workflows/ci.yml, .github/AGENTS.md, openspec/specs/native-test-scheduling/spec.md, openspec/specs/ci-supply-chain/spec.md, tests/documentation.test.mjs, tests/docs-site.mjs, tests/docs-site.test.mjs, tests/openspec-policy-context.mjs, tests/openspec-policy-context.test.mjs, tests/wave-train-watchdog.mjs, tests/wave-train-watchdog.test.mjs, tests/wave-train-runner-derivation.mjs, tests/wave-train-runner-derivation.test.mjs, tests/wave-train-runner-tick.mjs, tests/wave-train-runner-tick.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-core.test.mjs, tests/fixture-shards.json, tests/fixture-durations.json, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/native-test-scheduling.test.mjs, tests/check-candidate.test.mjs, tests/workflow-hardening.test.mjs, tests/ci-supply-chain.test.mjs, tests/publishing.test.mjs
scope_specs: native-test-scheduling, ci-supply-chain
lane: shipped
status: shipped
stage: review
prs: "1266, 1268"
next_action: "Watch PR #1266 refreshed CI checks (e9a885d4, rebased onto 20c707ad, weights refreshed from run 52861165436, Stage 2 R3 APPROVE 0 findings)"
worktree_head: e9a885d465a8cbb36f29610331f9c8feb9d6a26b
updated: 2026-12-31
shipped_date: 2026-12-31
shipped_commit: eabf88639e7842871d91b471cc954195c8216b56
review_gates_required: none
receipt_sha256: none
summary: "Unbundled 5 slow suites out of documentation.test.mjs, refreshed shard weights, and added advisory 300s Blacksmith CI timing diagnostics"
---

# Change Brief: CI Guardrail — Enforce 5-Minute Blacksmith Wall-Time Ceiling & Unbundle Slow Suites from `documentation.test.mjs`

> Operator directive (2026-12-30): make the 5-minute (`300s`) PR CI wall-time target an obligatory, machine-enforced guardrail for every Blacksmith PR run.
> Live Wave 57 root-cause finding: `tests/documentation.test.mjs` alone took `811–946s` (`13.5–15.8m`) on Blacksmith Windows shard `3/12` because lines 2–6 directly side-effect-import 5 heavy non-doc suites (`./docs-site.mjs`, `./openspec-policy-context.mjs`, `./wave-train-watchdog.mjs`, `./wave-train-runner-derivation.mjs`, `./wave-train-runner-tick.mjs`) so all 6 ran serially inside shard `3/12` instead of spreading across all 12 Windows shards.

## Goal

1. **Promote the 5 side-effect-imported suites out of `tests/documentation.test.mjs` into real top-level `tests/*.test.mjs` files while keeping `tests/documentation.test.mjs` intact as a real entry file** (preserving root `AGENTS.md`, `CONTRIBUTING.md`, and `parallel_companions`):
   - Rename/move each of the 5 modules directly into its top-level `*.test.mjs` file (`tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`)—NOT thin wrappers, so `tests/test-shards.mjs` `testFiles()` sees the real source, `sourceDuration`, and process-mutation guards (`syncBuiltinESMExports`, `child_process`, etc.)—and remove those 5 side-effect imports from `tests/documentation.test.mjs`. Assert in `tests/native-test-scheduling.test.mjs` / `tests/test-shard.test.mjs` that none of the 5 promoted suites is ever batched into shared-process Linux batches.
   - Unconditionally add **all 5 promoted files** to `.github/workflows/ci.yml`'s `verify-fast` `node --test` command alongside `tests/documentation.test.mjs`, and synchronize `.github/AGENTS.md` (updating the fast-route suite count from 12 to 17 and documenting the `verify` `actions: read` permission grant), `openspec/specs/ci-supply-chain/spec.md`, `tests/ci-supply-chain.test.mjs` (exact `verify-fast` command and `verify-native` step checks), and `tests/workflow-hardening.test.mjs` to enforce zero fast-path coverage loss.
   - **Conditional Supervisor split:** If post-unbundling live Blacksmith wall time on any shard exceeds `240s`, split `tests/delivery-operations-supervisor.test.mjs` into `tests/delivery-operations-supervisor.test.mjs` + `tests/delivery-operations-supervisor-core.test.mjs`, synchronizing `scripts/fixture-duration-parity.mjs` (`expectedWorkerCounts`, with missing-entry and wrong-worker-count regression tests in `tests/check-candidate.test.mjs`), `tests/fixture-shards.json`, `tests/fixture-durations.json`, `tests/test-shards.mjs` (`deliveryOperationsSuites`/`shardCounts`/`lowCpuLinuxSuites`), `tests/native-test-scheduling.test.mjs`, and `tests/workflow-hardening.test.mjs` (delivery-operations inventory so `PORTABLE_TEST_FILES`, `inheritPath`, and `standalone` stay synchronized).
2. **Make the 5-minute (`300s`) PR CI wall-time budget obligatory on EVERY subsequent Blacksmith native PR via two distinct, well-defined checks:**
   - **Authoritative observed Blacksmith CI wall-time guardrail (`.github/workflows/ci.yml` `classify` -> `verify` gate + `scripts/limits.json` + `openspec/specs/ci-supply-chain/spec.md`):**
     - Enforce **strictly when `classify` succeeded AND `EVENT_NAME === "pull_request"` AND `fast_path === "false"` AND `use_blacksmith === "true"`** (skipping cleanly on fast-path PRs, fork PRs, GitHub-hosted fallback, and post-merge `push` runs on `main`).
     - Have `classify` (which already checks out the repo with `continue-on-error: true`) read `ciBlacksmithJobMaxSeconds` (`300`) from `scripts/limits.json` inside `try/catch`—never throwing or breaking `classify` routing if checkout failed (emitting empty string when absent/unreadable so hosted-fallback routing stays intact). Only `verify` fails closed on the enforced route, requiring an integer in `1..300` (pinned to `300` in `tests/ci-supply-chain.test.mjs` so PRs cannot silently raise the cap).
     - Pin least-privilege job-level `permissions: { actions: read }` on the `verify` job only (retaining `verify` `timeout-minutes: 2`, updating `checkVerifyPermissions` in `tests/ci-supply-chain.test.mjs`, `.github/AGENTS.md`, and `openspec/specs/ci-supply-chain/spec.md`). Pass `GH_TOKEN` (`${{ github.token }}`), `EVENT_NAME`, `USE_BLACKSMITH`, `FAST_PATH`, `CI_BLACKSMITH_JOB_MAX_SECONDS`, `RUN_ID` (`${{ github.run_id }}`), and `REPOSITORY` (`${{ github.repository }}`) strictly via `env` (zero `${{ }}` interpolation inside `run:`).
     - Fetch paginated `/actions/runs/{run_id}/jobs?filter=all&per_page=100` (never relying on `filter=latest` to aggregate carried-over partial-rerun jobs): select all `Verify skills (...)` native matrix jobs (excluding non-matrix jobs such as `classify`, `Verify documentation and OpenSpec`, `verify`, and `Proof`), group by job name selecting the newest `run_attempt` per name (rejecting duplicate entries within that newest attempt and never substituting an older completed run for an incomplete newer execution), **validate exact 15-job inventory against `BLACKSMITH_MATRIX` labels first** (failing on any missing OR unexpected/extra Blacksmith shard name), retry up to `5` times × `3s` (`<= 15s`, well inside `verify`'s `2`-minute timeout) if any of the 15 newest-attempt native jobs temporarily has `completed_at === null`, and fail closed if any job has null/invalid timestamps or `completed_at - started_at > ciBlacksmithJobMaxSeconds`.
     - Implement the timing gate as a cleanly testable branch/step in `verify` whose `fetch` and timer calls are injected through the `vm` context in `tests/ci-supply-chain.test.mjs` (never via a production payload-override env var), testing offline: `classify` output/env/checkout-failure fallback, `verify` permissions/step/env contracts, `299s` pass / `300s` pass / `301s` fail boundaries, passing run with in-progress `verify` (`completed_at: null`), raw multi-attempt partial re-run (14 jobs from attempt 1 + 1 re-run on attempt 2, plus incomplete newer attempt rejection) and `verify`-only re-run, missing/malformed/over-300 threshold, null/missing timestamps on a native job, missing/extra Blacksmith shard, `fast_path=true && use_blacksmith=true` skip, `push` event skip, and hosted/fork skip.
     - Scope `verify-native` job `timeout-minutes` by route (`${{ needs.classify.outputs.use_blacksmith == 'true' && 15 || 40 }}`) without adding new `uses:` actions in `verify-native` (preserving benchmark action parity and keeping GitHub-hosted fallback `macos-latest` unsharded / `windows-latest` 8 shards at `40` min).
   - **Predictive offline guardrail (`scripts/limits.json` + `scripts/check-candidate.mjs`):** Define the exact offline metric cleanly (distinguishing whole-file non-split Blacksmith measured span vs multi-worker parallel fixture modeled wall peak) and run a pre-implementation replay against post-`#1243`/`#1244` calibration (including macOS `1/2–2/2` margin) before freezing `ciBlacksmithWallWarnMs` (`200000`) / `ciBlacksmithWallMaxMs` (`240000`), stopping to re-scope if replay reveals another over-budget suite rather than weakening caps. Bootstrap provisional `>= 100 ms` weights for the promoted files and refresh every affected entry from this PR's own live Blacksmith run before final review.

## Scope

- Update `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/fixture-duration-parity.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `.github/workflows/ci.yml`, `.github/AGENTS.md`, `openspec/specs/native-test-scheduling/spec.md`, `openspec/specs/ci-supply-chain/spec.md`, `tests/documentation.test.mjs`, rename/move the 5 bundled suites (`tests/docs-site.*`, `tests/openspec-policy-context.*`, `tests/wave-train-watchdog.*`, `tests/wave-train-runner-derivation.*`, `tests/wave-train-runner-tick.*`), `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-supervisor-core.test.mjs`, `tests/fixture-shards.json`, `tests/fixture-durations.json`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/native-test-scheduling.test.mjs`, `tests/check-candidate.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/ci-supply-chain.test.mjs`.

## Hard Invariants

- **Zero coverage loss (full & fast-path), intact `tests/documentation.test.mjs`, and full Linux isolation:** Keep `tests/documentation.test.mjs` as a valid standalone documentation test suite (zero changes to root `AGENTS.md` / `CONTRIBUTING.md`), promote real `*.test.mjs` source files (never thin wrappers), assert none of the 5 promoted suites is batched on Linux, and unconditionally run all 5 promoted suites in `verify-fast` (`ci.yml`, `.github/AGENTS.md`, `ci-supply-chain.test.mjs`, `workflow-hardening.test.mjs`).
- **Supply-chain, permission & action-parity safety:** Pin `permissions: { actions: read }` strictly on the `verify` job only (`timeout-minutes: 2`); pass all tokens, thresholds, and run metadata via `env` (zero `${{ }}` in `run:`); add zero new `uses:` actions in `verify-native`.
- **Fail-closed route & partial-rerun gating:** Enforce the authoritative `<= 300s` observed Blacksmith duration check in `verify` strictly when `classify` succeeded AND `EVENT_NAME === "pull_request"` AND `fast_path === "false"` AND `use_blacksmith === "true"`, using paginated `filter=all` selecting the newest `run_attempt` per `Verify skills (...)` job, rejecting unexpected/extra shards before timestamp checks, and never substituting an older completed attempt for an incomplete newer execution, without lowering GitHub-hosted fallback (`macos-latest` unsharded, `windows-latest` 8 shards) below `40` minutes.
- **Deterministic sharding & headroom:** Identical `(platform, layout, inventory)` inputs yield identical deterministic shard assignments with zero uncalibrated/stale `shard-weights.json` entries; `openspec/specs/native-test-scheduling/spec.md` and `openspec/specs/ci-supply-chain/spec.md` MUST stay `< 38,250` bytes.
- **Proven margin before hard enforcement:** Before final merge, prove live Blacksmith wall-clock margin (**every** Ubuntu/macOS/Windows job `<= 270s`, giving `>= 30s` variance headroom under the `300s` hard cap) across at least 2 consecutive live Blacksmith runs on this PR (stopping to re-scope if another suite exceeds the budget rather than weakening caps). Hold promotion until `#1243` and `#1244` ship.

## Non-Goals

- Changing production skill behavior, OpenSpec schemas, or GitHub-hosted fallback runner counts.
- Weakening Windows ACL/isolation fixtures or disabling native Windows/macOS CI coverage.

## Operator Amendment (Decision Card A -> A2, 2026-12-30)

- Include `tests/publishing.test.mjs` in scope (updating line 105 so `verify` permits `actions: read` while keeping `verify-native` `--shard ${{ matrix.shard }}/${{ matrix.total_shards }}` untouched for line 97 compatibility).
- Ship the 5-suite unbundling out of `tests/documentation.test.mjs` (plus unconditional `verify-fast` coverage) and refresh `scripts/shard-weights.json` / `calibration` from post-`#1252` live Blacksmith `run 52834254255` (and this PR's live run before final review).
- Keep the `<= 300s` `verify` observed duration check and `check:candidate` `ciBlacksmithWallWarnMs` (`200000`) / `ciBlacksmithWallMaxMs` (`240000`) predictive replay check **advisory** (emitting structured warnings / GitHub step summary without failing `verify` or `check:candidate` on duration breach) until a follow-up brief brings Windows `10/12` (`387s`) and `2/12` (`306s`) cleanly below `270s` and flips the check to blocking.

## Done Looks Like

- All 5 bundled suites run as real independent top-level `tests/*.test.mjs` files (isolated on Linux and unconditionally run in `verify-fast`), `tests/documentation.test.mjs` stays intact and fast, `.github/workflows/ci.yml` `verify` (`permissions: { actions: read }`, `timeout-minutes: 2`) enforces authoritative `<= 300s` completed-job wall time via paginated `filter=all` newest-attempt selection across the exact 15 Blacksmith jobs on `pull_request` + `fast_path=false` + `use_blacksmith=true` (reading `1..300` threshold safely from `classify` -> `scripts/limits.json`, with full offline VM-injected boundary/multi-attempt/extra-shard/skip tests in `tests/ci-supply-chain.test.mjs` and route-scoped `15m`/`40m` timeout), `scripts/limits.json` + `check:candidate` + `fixture-duration-parity.mjs` enforce calibrated limits (`< 38,250 B` on both specs), and `>= 2` consecutive live Blacksmith runs finish every job cleanly at **`<= 270s`** (`<= 300s` hard cap).
