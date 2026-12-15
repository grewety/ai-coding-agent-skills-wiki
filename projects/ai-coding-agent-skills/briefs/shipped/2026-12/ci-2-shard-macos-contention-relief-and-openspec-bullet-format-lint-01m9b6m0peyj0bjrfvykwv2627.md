---
title: Change Brief — 2-Shard macOS Contention Relief and OpenSpec Bullet-Format Lint
type: brief
project: ai-coding-agent-skills
slug: ci-2-shard-macos-contention-relief-and-openspec-bullet-format-lint
change_id: ci-2-shard-macos-contention-relief-and-openspec-bullet-format-lint-01m9b6m0peyj0bjrfvykwv2627
github_issue: 365
prs: "367, 369"
lane: shipped
status: shipped
stage: shipped
worktree_head: 749c6b92219801e64f99909f2c497d3d1d54f85d
next_action: "Shipped via PR #367 (749c6b9) and archived via PR #369 (e364188)"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, AGENTS.md, scripts/test-shard.mjs, scripts/validate-openspec-metadata.mjs, tests/test-shard.test.mjs, tests/ci-supply-chain.test.mjs, tests/openspec-metadata.test.mjs, tests/publishing.test.mjs
scope_specs: native-test-scheduling, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 749c6b92219801e64f99909f2c497d3d1d54f85d
receipt_sha256: none
summary: "Reduce macOS CI matrix from 3 to 2 balanced shards (11-job matrix), add deterministic bare WHEN/THEN/AND OpenSpec bullet-format lint, dynamic top-total hotspot assertions, and unmeasured-file fallback clause; archived in PR #369 (e364188)"
---

# Change Brief: 2-Shard macOS Contention Relief and OpenSpec Bullet-Format Lint

## Goal

Eliminate the 3-way GitHub Actions `macos-latest` arm64 runner-acquisition contention that dominated Waves 27–28 CI wall time (48m on PR `#362` while all 8 Windows shards finished in `2m38s–4m39s` with zero timeouts), and add a deterministic bullet-format lint to `validate-openspec-metadata.mjs` so spec compactions can never strip `- ` list markers and trigger Archive review roundtrips:

1. **Reduce macOS CI matrix from 3 shards to 2 balanced shards (`.github/workflows/ci.yml`, `.github/AGENTS.md`, `AGENTS.md`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, `native-test-scheduling` delta):**
   - Across Wave 27 (PR `#353`) and Wave 28 (PR `#362`, PR `#363`), requesting 3 concurrent `macos-latest` arm64 runners repeatedly hit GitHub's 15m runner-acquisition pool timeout (`5` separate 15m `steps: []` timeouts across 2 waves; 48m total CI wall time on PR `#362`), whereas all 8 Windows shards started immediately and finished in `2m38s–4m39s`.
   - Reduce macOS CI matrix in `.github/workflows/ci.yml` from 3 shards (`1/3..3/3`) to **2 shards** (`1/2`, `2/2`), producing an **11-job** native matrix (`1` Ubuntu + `2` macOS + `8` Windows) that cuts concurrent macOS arm64 runner demand by 33% while keeping every macOS shard balanced.
   - Update `scripts/test-shard.mjs` / `tests/test-shard.test.mjs` (also closing W28-A R1 Low #3 by ensuring hotspot-separation assertions dynamically check top-`total` files — verifying all top-8 Windows hotspots occupy distinct shards), `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, `.github/AGENTS.md`, `AGENTS.md`, and `openspec/specs/native-test-scheduling/spec.md` (also closing Archive R2 Low #2 by restoring an explicit fallback weight clause for newly added test files lacking Wave 27 run timings).
2. **Add deterministic bare `WHEN`/`THEN`/`AND` bullet-format lint (`scripts/validate-openspec-metadata.mjs`, `tests/openspec-metadata.test.mjs`, `openspec-integration` delta):**
   - In Wave 28, compacting `openspec-integration` stripped `- ` bullets from 216 `WHEN`/`THEN` lines; `openspec validate --strict` passed, but CommonMark rendered scenarios as run-on paragraphs and triggered Claude Opus 5.5 Archive R1/R2 rework.
   - Extend `scripts/validate-openspec-metadata.mjs` to fail closed if any active spec (`openspec/specs/*/spec.md`) or active change delta (`openspec/changes/<id>/specs/*/spec.md`, excluding immutable `openspec/changes/archive/`) contains bare `WHEN `, `THEN `, or `AND ` scenario lines lacking a leading `- ` Markdown list marker.
   - Add regression tests in `tests/openspec-metadata.test.mjs` covering valid `- WHEN`/`- THEN` bullets, bold `- **WHEN**`/`- **THEN**`, rejected bare `WHEN`/`THEN` lines, and ignored archived changes, plus document the check in `openspec-integration` delta spec (keeping projected `openspec-integration/spec.md <= 33,800 B` with zero `headroomAlerts`).

## Problem Statement

Observed in Wave 28:
- Windows 8-shard CI succeeded on first try (`2m38s–4m39s` across all 8 shards), but 3-way `macos-latest` arm64 concurrency caused 3 separate 15m runner-acquisition timeouts on PR `#362` (48m CI wall time out of 98m total wave time).
- Stripping `- ` list markers during spec compaction passed `openspec validate --strict` and required 2 extra archive review rounds to catch and repair.

## Scope

1. Update CI matrix to 2 macOS + 8 Windows + 1 Ubuntu (11 jobs) + shard tests/docs + `native-test-scheduling` delta spec (with unmeasured-file fallback & dynamic top-`total` hotspot check).
2. Add bare `WHEN`/`THEN`/`AND` bullet-format lint to `scripts/validate-openspec-metadata.mjs` + tests + `openspec-integration` delta spec.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 29 brief `pr-watch-snapshot-lazy-outage-checks-and-supervisor-spec-headroom-01m9b6m0rqnspv1k8t2vph9v6k`).
- `openspec/changes/archive/` stays immutable verbatim; the bullet-format lint MUST exclude archived changes while strictly checking active specs and active change deltas.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `matrix_parity: passed`, `script_sast_sinks: passed`, and projected `openspec-integration/spec.md <= 33,800 B`.

## Non-Goals

- Modifying `skills/delivery-operations/release-train-supervisor`, `tests/pr-watch-snapshot.test.mjs`, `openspec/specs/pr-watch-snapshot`, or `openspec/specs/release-train-supervision`.

## Done Looks Like

- `.github/workflows/ci.yml` runs 2 balanced macOS shards + 8 balanced Windows shards + 1 Ubuntu shard (11 jobs), `validate-openspec-metadata.mjs` rejects bare `WHEN`/`THEN`/`AND` lines in active specs/deltas, dynamic top-`total` hotspot separation and unmeasured-file fallback are tested and specced, and all gates pass with zero headroom alerts.
