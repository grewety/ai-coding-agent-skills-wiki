---
title: "Change Brief — CI guardrail: enforce 5-minute Blacksmith shard ceiling and split monolithic slow suites"
type: brief
project: ai-coding-agent-skills
slug: ci-five-minute-shard-ceiling-and-doc-suite-split
change_id: ci-five-minute-shard-ceiling-and-doc-suite-split-01mb3vc066965vrk9884gahk21
github_issue: null
track: loop-improvement
priority: 5
depends_on: ci-windows-shard-rebalance-and-tick-calibration-01mb3jrkxzq9677g490kw94mhc
scope_paths: scripts/limits.json, scripts/check-candidate.mjs, scripts/test-shard.mjs, scripts/shard-weights.json, .github/workflows/ci.yml, openspec/specs/native-test-scheduling/spec.md, tests/documentation.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling
lane: later
status: brief
stage: brief
prs: []
next_action: "Dual-model review and promote to Wave 58 (top priority)"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: CI guardrail: enforce 5-minute Blacksmith shard ceiling and split monolithic slow suites

> Operator directive (2026-12-30): make the 5-minute CI acceptance goal an obligatory enforced guardrail rather than an aspirational spec note, and eliminate the Windows shard `3/12` (`12–17m`) bottleneck caused by monolithic `tests/documentation.test.mjs` (`811.8s` alone on Blacksmith `win32/12`) and `tests/delivery-operations-supervisor.test.mjs` (`570.5s`).

## Goal

Turn the five-minute PR CI target into an obligatory, machine-enforced guardrail across `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/test-shard.mjs`, `openspec/specs/native-test-scheduling/spec.md`, and `.github/workflows/ci.yml`, and split/optimize the monolithic Windows test suites (`tests/documentation.test.mjs` and `tests/delivery-operations-supervisor.test.mjs`, plus any other suite exceeding `240s` on Blacksmith `win32/12`) so every single Ubuntu, macOS, and Windows PR CI job finishes in **`<= 5 minutes` (`300s`)**.

## Scope

- **Split / optimize monolithic slow Windows suites (`> 240s`):**
  - Split `tests/documentation.test.mjs` (`811.8s` measured on Blacksmith `win32/12`, 155 tests) into domain-aligned `tests/documentation-*.test.mjs` files (and reduce redundant Windows subprocess spawns where safe without weakening assertions) so every resulting file runs well under `240s` on Windows.
  - Split or optimize `tests/delivery-operations-supervisor.test.mjs` (`570.5s` measured on Blacksmith `win32/12`) so it likewise runs well under `240s` on Windows.
  - Update `scripts/shard-weights.json` and `scripts/test-shard.mjs` (plus `tests/test-shard.test.mjs` and `tests/workflow-hardening.test.mjs`) to calibrate the split suites across `win32/12`, `win32/8`, `win32/6`, `darwin/2`, and `darwin/4` layouts.
- **Obligatory CI duration guardrails (`scripts/limits.json`, `check:candidate`, `native-test-scheduling`):**
  - Add authoritative CI test-suite and shard wall-time limits in `scripts/limits.json` (e.g., `ciFileWarnMs: 240000`, `ciFileMaxMs: 300000`, `ciShardMaxMs: 300000` for Blacksmith `win32/12` and `darwin/2`).
  - Enforce those ceilings in `scripts/check-candidate.mjs` (emitting `headroomAlerts` at `> 240s` and failing `check:candidate` when any calibrated Blacksmith test file or planned shard exceeds `300s`) with focused unit coverage in `tests/check-candidate.test.mjs`.
  - Codify the obligatory `<= 5 minute` (`300s`) per-file and per-shard Blacksmith acceptance guardrail in `openspec/specs/native-test-scheduling/spec.md` (alongside the existing same-runner evidence requirement).
  - Tighten `.github/workflows/ci.yml` `Verify skills` `timeout-minutes` from `40` to a realistic safety cap (e.g., `15` minutes) once live Blacksmith PR CI proves every shard passes under `5 minutes`.

## Hard Invariants

- **Zero coverage loss:** Never drop, skip, or weaken any test case, assertion, platform coverage, or fixture isolation to hit the 5-minute ceiling.
- **Deterministic cross-OS sharding:** Identical repository inputs must yield identical shard assignments across Linux, macOS, and Windows with zero uncalibrated/stale `shard-weights.json` entries.
- **No self-weakening caps:** `scripts/limits.json` ceilings must be enforced fail-closed by `check:candidate` and `tests/test-shard.test.mjs` rather than silently bypassed.
- **Same-runner proof:** Live Blacksmith PR CI on this change itself must show every Ubuntu, macOS, and Windows shard completing cleanly within the 5-minute target before merge.

## Non-Goals

- Changing production skill behavior, OpenSpec schemas, or non-test workflows.
- Weakening Windows ACL/isolation fixtures or disabling native Windows/macOS CI coverage.

## Done Looks Like

- `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/test-shard.mjs`, and `openspec/specs/native-test-scheduling/spec.md` enforce the obligatory `<= 240s` warn / `<= 300s` fail per-file and per-shard Blacksmith ceilings.
- `tests/documentation.test.mjs` and `tests/delivery-operations-supervisor.test.mjs` are cleanly split/optimized with zero dropped tests, `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass, and live Blacksmith PR CI finishes every job in **`<= 5 minutes`**.
