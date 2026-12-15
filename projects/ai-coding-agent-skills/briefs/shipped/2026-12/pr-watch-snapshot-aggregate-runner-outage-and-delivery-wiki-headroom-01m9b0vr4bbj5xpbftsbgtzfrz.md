---
title: Change Brief — PR-Watch Snapshot Aggregate Runner-Outage Classification and Delivery-Wiki Spec Headroom
type: brief
project: ai-coding-agent-skills
slug: pr-watch-snapshot-aggregate-runner-outage-and-delivery-wiki-headroom
change_id: pr-watch-snapshot-aggregate-runner-outage-and-delivery-wiki-headroom-01m9b0vr4bbj5xpbftsbgtzfrz
github_issue: 361
prs: "363, 362, 364"
lane: shipped
status: shipped
stage: pr-open
worktree_head: 2249a0d5fcdc29b191ce2b113af34844768ecb17
next_action: "Monitoring rebased PR #362 CI checks on new 8-shard Windows matrix (2249a0d)"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor, tests/pr-watch-snapshot.test.mjs
scope_specs: pr-watch-snapshot, delivery-wiki
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 2bfdefd
receipt_sha256: none
summary: "Wave 28 shipped 8-shard Windows CI (2m38s-4m39s) + agent-setup flake hardening + openspec-integration headroom (#363, cb3d310), pr-watch-snapshot aggregate runner-outage classification + delivery-wiki headroom + release-train-supervisor 1.11.3 (#362, 74ccb37), combined OpenSpec archive (#364, 2bfdefd), and wiki session-rotation startup-verify polling + Conflict Playbook polish (fd1392b)"
---

# Change Brief: PR-Watch Snapshot Aggregate Runner-Outage Classification and Delivery-Wiki Spec Headroom

## Goal

Fix the live `pr-watch-snapshot.mjs` misclassification observed on PR `#353` when a GitHub Actions `steps: []` runner-acquisition outage causes the aggregate `verify` gate job to fail, and restore `>= 1,000 B` byte headroom in `openspec/specs/delivery-wiki/spec.md`:

1. **Classify aggregate `verify` failure caused solely by `steps: []` runner outages as `RUNNER_OUTAGE_RERUNNABLE` (`skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs`, `tests/pr-watch-snapshot.test.mjs`, `pr-watch-snapshot` delta):**
   - In Wave 27 on PR `#353` (`run 48073800005`), `Verify skills (macos-latest (2/3))` failed with `conclusion: "cancelled"`, `steps: []`, and annotation `"The job was not acquired by Runner of type hosted even after multiple attempts"`. The aggregate `verify` job then ran on Linux and exited `1` (`steps: ["Run node <<'NODE'"]`) solely because that matrix job was cancelled.
   - `pr-watch-snapshot.mjs` misclassified this as `REAL_CI_FAILURE` (reporting only `verify`) instead of `RUNNER_OUTAGE_RERUNNABLE`, breaking automated outage triage!
   - Update `pr-watch-snapshot.mjs` so that when an aggregate check job (e.g., `verify`) fails in a workflow run that has one or more verified `steps: []` runner-acquisition outage jobs (`cancelled`/`failure` with empty `steps` and a bound GitHub runner-acquisition annotation) AND zero non-aggregate jobs failed with real executed steps, `pr-watch-snapshot.mjs` classifies the PR as `RUNNER_OUTAGE_RERUNNABLE` (surfacing the outage job(s) and `runId` for targeted `gh run rerun --failed`).
   - Preserve fail-closed classification: if ANY non-aggregate job has a real failed step, OR if `verify` fails with zero verified `steps: []` runner-outage sibling jobs, continue classifying as `REAL_CI_FAILURE`.
   - Add regression tests in `tests/pr-watch-snapshot.test.mjs` covering (a) `steps: []` cancelled matrix job with runner-acquisition annotation + failed aggregate `verify` job -> `RUNNER_OUTAGE_RERUNNABLE`, (b) `steps: []` outage + real failed step on another matrix job -> `REAL_CI_FAILURE`, and (c) failed aggregate `verify` with no runner-outage sibling -> `REAL_CI_FAILURE`.
   - Keep every `.mjs` script in `release-train-supervisor` `<= 42,000 B` (`<= 21/50` files) with `script_sast_sinks: passed`.
2. **Restore `openspec/specs/delivery-wiki/spec.md` byte headroom (`<= 33,000 B`, `delivery-wiki` delta):**
   - `openspec/specs/delivery-wiki/spec.md` currently sits at `33,997 B` (only **3 B** below the 34,000 B ceiling — flagged by both W27-B and Archive Claude Opus 5.5 R1!).
   - Compact verbose phrasing in `delivery-wiki` via a delta spec down to `<= 33,000 B` (`>= 1,000 B` headroom) while preserving every requirement title, scenario title, and fail-closed normative meaning verbatim.
3. **Patch version bumps & synchronized companions:**
   - Bump `release-train-supervisor` (`1.11.2 -> 1.11.3`) and `delivery-operations` (`1.16.4 -> 1.16.5`) across all synchronized companions (`SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/delivery-operations*.mjs`).

## Problem Statement

Observed in Wave 27:
- Live dogfooding of `pr-watch-snapshot.mjs` on PR `#353` misclassified a pure macOS arm64 runner-acquisition outage (`steps: []`) as `REAL_CI_FAILURE` because aggregate `verify` ran a step and failed.
- `openspec/specs/delivery-wiki/spec.md` sits at `33,997 B` (3 B headroom), blocking any future `delivery-wiki` delta until compacted.

## Scope

1. Update `pr-watch-snapshot.mjs` + `tests/pr-watch-snapshot.test.mjs` + `pr-watch-snapshot` delta spec.
2. Compact `delivery-wiki` via delta spec to `<= 33,000 B` projected post-archive.
3. Patch bumps (`release-train-supervisor` `1.11.3`, `delivery-operations` `1.16.5`) and synchronized companions.

## Hard Invariants

- Fail-closed preserved: real step failures in any non-aggregate job or unexplained aggregate `verify` failures MUST still classify as `REAL_CI_FAILURE`.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, every `release-train-supervisor` script `<= 42,000 B`, and projected `delivery-wiki/spec.md <= 33,000 B`.
- 100% disjoint from sibling Wave 28 brief `ci-8-shard-windows-rebalance-agent-setup-resilience-and-spec-headroom-01m9b0vr28bhhsceepnhtr4x3r` beyond declared `parallel_companions`.

## Non-Goals

- Modifying `.github/workflows/ci.yml`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/agent-setup.test.mjs`, `openspec/specs/native-test-scheduling`, or `openspec/specs/openspec-integration`.

## Done Looks Like

- `pr-watch-snapshot.mjs` accurately reports `RUNNER_OUTAGE_RERUNNABLE` when aggregate `verify` fails solely due to verified `steps: []` runner outages while failing closed on real failures, projected `delivery-wiki/spec.md` is `<= 33,000 B`, `release-train-supervisor` `1.11.3` / `delivery-operations` `1.16.5` are synchronized, and all gates pass.
