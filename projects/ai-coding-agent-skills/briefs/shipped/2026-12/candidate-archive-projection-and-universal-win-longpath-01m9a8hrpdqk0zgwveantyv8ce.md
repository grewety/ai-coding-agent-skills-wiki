---
title: Change Brief — Candidate Post-Archive Spec Projection, Universal Windows Long-Path Review, and Spec Headroom Buffer
type: brief
project: ai-coding-agent-skills
slug: candidate-archive-projection-and-universal-win-longpath
change_id: candidate-archive-projection-and-universal-win-longpath-01m9a8hrpdqk0zgwveantyv8ce
github_issue: 326
prs: "328, 327, 329"
lane: shipped
status: shipped
stage: pr-open
worktree_head: 420dcec
next_action: "Pushed Windows cwd MAX_PATH fix (420dcec, Claude R2 approve); watching PR #327 3-OS CI and Aikido checks"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/run-readonly-review.mjs, skills/autonomous-ai-agents/autonomous-implementation-review, tests/check-candidate.test.mjs, tests/run-readonly-review.test.mjs, tests/review-candidate.test.mjs
scope_specs: openspec-integration, worktree-readonly-review, contained-independent-review, release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 7e431d3
receipt_sha256: none
summary: "Wave 22 shipped: W22-A (#325 -> PR #328 d683757: split item55-pr-fix-lineage + review-direct, recalibrated 1/3/6 shards), W22-B (#326 -> PR #327 454da7e: archive_projection + matrix_parity, universal Win long-path supervisor, specs < 36 KB), combined archive PR #329 (7e431d3), and W22-C wiki (8dbc3c8)."
---

# Change Brief: Candidate Post-Archive Spec Projection, Universal Windows Long-Path Review, and Spec Headroom Buffer

## Goal

Eliminate the two preventable Wave 21 roundtrips locally in `<2s` and close the final Wave 21 Claude Opus 5.5 defensive advisories:
1. **Shift-left post-archive spec projection & CI matrix parity in `scripts/check-candidate.mjs`:**
   - When active `openspec/changes/<id>/specs/<cap>/spec.md` deltas exist, compute projected post-archive spec byte sizes (`current spec bytes + ADDED section bytes`) and warn/fail if any spec would cross the `38,250 B` headroom threshold or `45,000 B` hard cap upon `openspec archive` (catching Wave 21-B R1's archive-overflow finding in `<1s` locally!).
   - When `.github/workflows/ci.yml` is modified in the candidate diff, run a fast static parity check verifying that `tests/publishing.test.mjs` and `tests/workflow-hardening.test.mjs` shard-matrix expectations agree with `.github/workflows/ci.yml` (preventing Wave 21-A's CI rerun on PR `#322` in `<1s` locally!).
2. **Universal Windows `\\?\` long-path handling & `AbortSignal` parity across all reviewer transports:**
   - Move Windows `\\?\` extended-length path prefixing (`>= 240` chars) into `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs` (and simplify `scripts/run-readonly-review.mjs` to rely on it) so ALL transports (`claude`, `codex`, `agy`) and ALL timeouts (`<= 600s` and extended) handle long Windows worktree paths cleanly without losing `AbortSignal` support (closing Wave 21-B Claude R1/R2 Low #5).
   - Bump `autonomous-implementation-review` and `autonomous-ai-agents` bundle patch versions with synchronized companions (`CHANGELOG.md`, `README.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `.claude-plugin/marketplace.json`).
3. **Proactive spec headroom buffer (`<= 35,500 B`):**
   - Non-lossily tighten `openspec/specs/contained-independent-review/spec.md` (`37,966 B -> <= 35,500 B`) and `openspec/specs/release-train-supervision/spec.md` (`37,878 B -> <= 35,500 B`) while preserving every normative `SHALL`/`MUST` requirement and scenario (closing Wave 21-B Claude Low #6 so every spec in the repository stays `< 37,000 B` with generous multi-wave headroom).

## Problem Statement

Observed during Wave 21:
- PR `#322` burned a full CI rerun because `tests/publishing.test.mjs` still asserted the old 4-shard Windows matrix after `.github/workflows/ci.yml` expanded to 6 shards, and `check-candidate.mjs` had no fast matrix-parity check.
- W21-B burned an R1 review roundtrip because `openspec/specs/openspec-integration/spec.md` was `35,996 B` pre-archive while its own delta added ~0.55 KB of ADDED requirements.
- W21-B Claude R1/R2 noted two clean low-severity follow-ups: (a) the Windows `\\?\` guard in `run-readonly-review.mjs` only covered direct Windows Claude / extended timeouts and dropped `AbortSignal`, and (b) `contained-independent-review/spec.md` (`37,966 B`) and `release-train-supervision/spec.md` (`37,878 B`) sit just below the `38,250 B` alert line.

## Scope

1. Extend `scripts/check-candidate.mjs` + `tests/check-candidate.test.mjs` with post-archive spec-byte projection and fast `ci.yml` workflow-matrix parity verification.
2. Add Windows `\\?\` long-path handling inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs` (preserving `AbortSignal` and `<= 46 KB` script cap and `<= 45/50` package file count), update `scripts/run-readonly-review.mjs` + `tests/run-readonly-review.test.mjs`, and bump `autonomous-implementation-review` + `autonomous-ai-agents` patch versions with synchronized companions.
3. Non-lossily trim `openspec/specs/contained-independent-review/spec.md` and `openspec/specs/release-train-supervision/spec.md` below `35,500 B` (verifying post-archive headroom with `openspec validate --all --strict`).

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` reports **ZERO** failures, **ZERO** warnings, and **ZERO** headroom alerts (`autonomous-implementation-review <= 45/50` files, every script `< 46 KB`, every spec `< 37,000 B` both pre- and post-archive).
- Preserves all normative `SHALL`/`MUST` requirements and scenarios across trimmed specs (no weakened prohibitions).
- Does not touch `.github/workflows/ci.yml`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/item55-pr-fix-lineage.test.mjs`, `tests/review-direct.test.mjs`, `tests/publishing.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/ci-supply-chain.test.mjs`, or `openspec/specs/native-test-scheduling` (100% disjoint from sibling Wave 22 brief `ci-sub4m-shard-calibration-and-slow-suite-splits-01m9a8hrm8hc6pnk0vaq8qvvw4`).

## Non-Goals

- Changing CI workflow sharding or splitting test suites.

## Done Looks Like

- `check-candidate.mjs` catches archive-time spec overflow and stale `ci.yml` matrix assertions in `<2s` locally.
- Every reviewer transport and timeout handles Windows `>= 240`-char worktree paths while preserving `AbortSignal`.
- Every spec under `openspec/specs/` is `< 37,000 B` with `headroomAlerts: []` and green 3-OS CI.
