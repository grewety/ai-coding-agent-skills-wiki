---
title: Change Brief — Reduce Hosted macOS CI Shards from 4 to 2 to Eliminate Queue Starvation
type: brief
project: ai-coding-agent-skills
slug: macos-ci-two-shard-queue-relief
change_id: macos-ci-two-shard-queue-relief-01m9gc64vzbdev1n27c3s91pf5
github_issue: 522
prs: "524, 526"
lane: shipped
status: shipped
stage: merged
next_action: "PR #524 merged at 05e8991; awaiting PR #525 merge for batched Wave 64 archive PR"
worktree_head: 05e89910b48a86e83443a056608730d55951c2df
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, AGENTS.md, scripts/check-candidate.mjs, tests/check-candidate.test.mjs, tests/ci-supply-chain.test.mjs, tests/publishing.test.mjs, tests/workflow-hardening.test.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 05e89910b48a86e83443a056608730d55951c2df
receipt_sha256: none
summary: "Reduced hosted macOS CI shards from 4 to 2 (11-job native matrix), synchronized check-candidate/tests/docs and native-test-scheduling spec (PR #524, archived PR #526)."
---

# Change Brief: Reduce Hosted macOS CI Shards from 4 to 2 to Eliminate Queue Starvation

## Goal

Eliminate the dominant 16–40 minute GitHub Actions hosted `macos-latest` queue-starvation bottleneck observed across Waves 61 and 62 (PR #511 queued ~9m30s, PR #512 queued ~13m, PR #516 `macos-latest (3/4)` and `(4/4)` starved past GitHub's 15-minute runner acquisition limit twice requiring 2 manual reruns and stretching a 4m35s PR to 40 minutes):

1. **Change `macos-latest` in `.github/workflows/ci.yml` from 4 shards (`1/4..4/4`) to 2 shards (`1/2..2/2`):**
   - Observed Wave 62 `macos-latest` shard runtimes were `4m10s`, `3m54s`, `3m14s`, `3m09s` (total `14m27s` including 4× ~`1m15s` checkout/`npm ci`/build overhead = ~`9.5m` of test execution).
   - Running 2 shards cuts concurrent macOS runner demand in half (`4 -> 2`, matching GitHub Actions' typical concurrent macOS allocation), eliminates 2× duplicated setup/build overhead, keeps each shard around ~`5.5–6m` (well under `timeout-minutes: 40`), and cuts end-to-end PR CI wall-clock time from 16–40m down to ~`6m` while still covering 100% of the `npm test` inventory on macOS.
2. **Synchronize matrix-parity checks, documentation, and `native-test-scheduling` spec:**
   - Update `scripts/check-candidate.mjs` (`matrix_parity`: `["macos-latest", { count: 2, label: "two" }]`), `.github/AGENTS.md` (`two macos-latest shards`), `AGENTS.md` (`eleven-job native matrix`), `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, and `tests/test-shard.test.mjs` (verifying 2-shard macOS partitioning balance).
   - Author concise delta spec in `openspec/changes/macos-ci-two-shard-queue-relief-01m9gc64vzbdev1n27c3s91pf5/specs/native-test-scheduling/spec.md` updating the macOS matrix contract from 4 shards to 2 shards (keeping projected `openspec/specs/native-test-scheduling/spec.md` well under its byte cap!).

## Scope

1. Update `.github/workflows/ci.yml`, `.github/AGENTS.md`, `AGENTS.md`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, and `tests/test-shard.test.mjs`.
2. Author OpenSpec artifacts including `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- 100% of the `npm test` inventory MUST remain covered across the 2 macOS shards (disjoint partition, zero dropped test files).
- Keep Ubuntu (`1` job) and Windows (`8` shards) unchanged; keep `verify` as the required aggregate check and preserve all SHA-pinned Actions and `persist-credentials: false` supply-chain guards.
- Pass `check-candidate.mjs` `matrix_parity`, `openspec`, `archive_projection`, and `delta_semantic_regression` with zero failures, warnings, or headroom alerts.

## Non-Goals

- Changing Windows 8-shard count, Ubuntu 1-job layout, or test file inventory (`scripts/shard-weights.json` 75-file list).

## Done Looks Like

- `.github/workflows/ci.yml` schedules 1 `ubuntu-latest` + 2 `macos-latest` (`1/2`, `2/2`) + 8 `windows-latest` (`1/8..8/8`) = 11 native jobs.
- `node --test tests/check-candidate.test.mjs tests/ci-supply-chain.test.mjs tests/test-shard.test.mjs tests/documentation.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
- Hosted PR CI completes all 11 native matrix jobs with zero macOS acquisition cancellations.
