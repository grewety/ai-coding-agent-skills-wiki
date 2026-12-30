---
title: "Change Brief — CI guardrail: enforce 5-minute Blacksmith shard ceiling and unbundle slow suites from documentation.test.mjs"
type: brief
project: ai-coding-agent-skills
slug: ci-five-minute-shard-ceiling-and-doc-suite-split
change_id: ci-five-minute-shard-ceiling-and-doc-suite-split-01mb3vc066965vrk9884gahk21
github_issue: null
track: loop-improvement
priority: 5
depends_on: ci-windows-shard-rebalance-and-tick-calibration-01mb3jrkxzq9677g490kw94mhc, wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
scope_paths: scripts/limits.json, scripts/check-candidate.mjs, scripts/test-shard.mjs, scripts/shard-weights.json, .github/workflows/ci.yml, openspec/specs/native-test-scheduling/spec.md, tests/documentation.test.mjs, tests/docs-site.test.mjs, tests/openspec-policy-context.test.mjs, tests/wave-train-watchdog.test.mjs, tests/wave-train-runner-derivation.test.mjs, tests/wave-train-runner-tick.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-core.test.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling
lane: later
status: brief
stage: brief
prs: []
next_action: "Dual-model re-verify refined brief and promote to Wave 58 after #1243 & #1244 ship"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: CI Guardrail — Enforce 5-Minute Blacksmith Shard Ceiling & Unbundle Slow Suites from `documentation.test.mjs`

> Operator directive (2026-12-30): make the 5-minute PR CI wall-time target an obligatory machine-enforced guardrail.
> Live Wave 57 root-cause finding: `tests/documentation.test.mjs` alone took `811–946s` (`13.5–15.8m`) on Blacksmith Windows shard `3/12` because lines 2–6 directly side-effect-import 5 heavy non-doc suites (`./docs-site.mjs`, `./openspec-policy-context.mjs`, `./wave-train-watchdog.mjs`, `./wave-train-runner-derivation.mjs`, `./wave-train-runner-tick.mjs`) so all 6 ran serially inside shard `3/12` instead of spreading across all 12 Windows shards! Meanwhile `tests/delivery-operations-supervisor.test.mjs` took `570.5s` on Windows `4/12`.

## Goal

1. **Unbundle the 5 side-effect-imported suites out of `tests/documentation.test.mjs` while keeping `tests/documentation.test.mjs` intact as a real entry file** (so root `AGENTS.md`, `CONTRIBUTING.md`, `parallel_companions`, and docs verification gates keep working without breaking any sibling PRs!):
   - Create explicit top-level discovered test files (`tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`) importing their existing modules and remove those 5 side-effect imports from `tests/documentation.test.mjs`.
   - Split `tests/delivery-operations-supervisor.test.mjs` (`570.5s` on Windows `4/12`) into at most two explicitly named files (`tests/delivery-operations-supervisor.test.mjs` + `tests/delivery-operations-supervisor-core.test.mjs`, updating `tests/test-shards.mjs` fixture scheduling as needed) so every single test file runs comfortably below `240s` on Blacksmith Windows.
2. **Make the 5-minute (`300s`) PR CI budget an obligatory guardrail with clearly separated predictive vs observed checks:**
   - **Predictive offline guardrail (`scripts/limits.json` + `scripts/check-candidate.mjs`):** Enforce calibrated Blacksmith `win32/12` and `darwin/2` test-span ceilings (`ciFileWarnMs: 200000`, `ciFileMaxMs: 240000`, `ciShardMaxMs: 240000` — warning `> 200,000 ms`, failing `> 240,000 ms`, leaving `60s` for checkout/`npm ci`/`build` inside the `300s` job target), with boundary and missing-evidence unit coverage in `tests/check-candidate.test.mjs`. Keep GitHub-hosted fallback layouts (`windows-latest 8`, `darwin/4`) advisory/unchanged.
   - **Observed live CI check:** Verify same-runner live Blacksmith PR CI wall time (`<= 300s` total job wall time across Ubuntu, macOS `1/2–2/2`, and Windows `1/12–12/12`) on this PR, and tighten `.github/workflows/ci.yml` `Verify skills` `timeout-minutes` from `40` to `15` (safety cap) once live proof passes (keeping the `<= 300s` acceptance guardrail enforced by `check:candidate` + `native-test-scheduling`).

## Scope

- Update `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `.github/workflows/ci.yml`, `openspec/specs/native-test-scheduling/spec.md`, `tests/documentation.test.mjs` (removing only the 5 side-effect imports), new explicit `tests/docs-site.test.mjs`, `tests/openspec-policy-context.test.mjs`, `tests/wave-train-watchdog.test.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/wave-train-runner-tick.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-supervisor-core.test.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, and `tests/workflow-hardening.test.mjs`.
- Update `openspec/specs/native-test-scheduling/spec.md` via clean `MODIFIED` deltas (updating file-count and named-separation requirements for the newly promoted top-level files without weakening any separation).
- Document the calibration refresh workflow in `openspec/specs/native-test-scheduling/spec.md` so future test additions have a clear deterministic recalibration path.

## Hard Invariants

- **Zero coverage loss & intact `tests/documentation.test.mjs` entry:** Keep `tests/documentation.test.mjs` as a valid standalone documentation test suite (zero changes needed to `AGENTS.md` / `CONTRIBUTING.md`); never drop, skip, or weaken any test case, assertion, platform coverage, or fixture isolation.
- **Deterministic sharding per `(platform, layout, inventory)`:** Identical inputs (including platform and layout) must yield identical deterministic shard assignments with 100% file membership and zero uncalibrated/stale `shard-weights.json` entries.
- **Spec headroom preserved:** `openspec/specs/native-test-scheduling/spec.md` MUST remain **`< 38,250` bytes** (consolidate legacy historical clauses via `MODIFIED` deltas if needed while preserving all active invariants).
- **Consistent inequality thresholds:** Warn strictly at `> 200,000 ms`, fail strictly at `> 240,000 ms` on Blacksmith `win32/12` and `darwin/2` test spans (leaving `60s` overhead budget inside the `300s` observed job wall-time target).
- **No self-weakening caps & separate hosted qualification:** Hold promotion until `#1243` and `#1244` ship; live Blacksmith CI wall-time proof covers every Ubuntu, macOS, and Windows job on the final candidate before merge.

## Non-Goals

- Changing production skill behavior, OpenSpec schemas, or GitHub-hosted fallback runner counts.
- Weakening Windows ACL/isolation fixtures or disabling native Windows/macOS CI coverage.

## Done Looks Like

- The 5 bundled suites are promoted to top-level `tests/*.test.mjs` files, `tests/documentation.test.mjs` stays intact and fast, `tests/delivery-operations-supervisor.test.mjs` stays `< 240s` on Windows, `scripts/limits.json` + `check:candidate` enforce `> 200s` warn / `> 240s` fail Blacksmith test-span ceilings (`< 38,250 B` on `native-test-scheduling/spec.md`), `.github/workflows/ci.yml` tightens `timeout-minutes` to `15`, and live Blacksmith PR CI finishes every Ubuntu, macOS, and Windows job in **`<= 5 minutes` (`300s`)**.
