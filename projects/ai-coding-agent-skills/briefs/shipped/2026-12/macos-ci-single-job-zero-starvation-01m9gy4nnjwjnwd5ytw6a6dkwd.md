---
title: Change Brief — Consolidate Hosted macOS CI to 1 Job to Eliminate Runner Starvation
type: brief
project: ai-coding-agent-skills
slug: macos-ci-single-job-zero-starvation
change_id: macos-ci-single-job-zero-starvation-01m9gy4nnjwjnwd5ytw6a6dkwd
github_issue: 527
prs: "529, 531"
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 95
depends_on: none
worktree_head: 610e3168d86c78e5c1b0342a331ffc2f5e368659
next_action: "PR #529 merged at 610e3168 (13m53s macOS, 0 starvation); awaiting #528 merge for batched Wave 65 archive"
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, AGENTS.md, scripts/check-candidate.mjs, tests/check-candidate.test.mjs, tests/ci-supply-chain.test.mjs, tests/publishing.test.mjs, tests/test-shard.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 86eb0567
receipt_sha256: none
summary: "Consolidated hosted macos-latest CI to 1 unsharded job (10-job native matrix: 1 Ubuntu + 1 macOS + 8 Windows), cutting PR macOS CI to 13m53s-14m52s with zero runner-acquisition starvation across both Wave 65 PRs, synchronized matrix_parity, docs, tests, and native-test-scheduling spec (Issue #527, PR #529 at 610e3168, Archive PR #531 at 86eb0567)."
---

# Change Brief: Consolidate Hosted macOS CI to 1 Job to Eliminate Runner Starvation

## Goal

Eliminate the remaining hosted `macos-latest` runner-acquisition starvation observed empirically across Wave 64 PR #524 and PR #525 (where reducing 4 shards -> 2 shards cut reruns from 3 down to 1–2, yet the 2nd concurrent `macos-latest` job STILL starved past GitHub's 15-minute acquisition limit on both PRs while `macos-latest (2/2)` ran in `3m22s`–`8m05s` and `macos-latest (1/2)` ran in `6m50s`–`6m54s`):

1. **Change `macos-latest` in `.github/workflows/ci.yml` from 2 shards (`1/2..2/2`) to 1 unsharded job (`{ os: macos-latest, shard: 1, total_shards: 1, label: "macos-latest" }`):**
   - Observed Wave 64 execution times (`macos-latest (2/2)` `3m22s` on PR #525, `macos-latest (1/2)` `6m50s`–`6m54s`) minus ~`1m15s` duplicated checkout/`npm ci`/build overhead show that 1 unsharded `macos-latest` job running `npm test` + `npm run build` executes in ~`8–9m` (well inside `timeout-minutes: 40`) while requesting only **1** `macos-latest` runner per workflow run instead of 2 — eliminating 2nd-runner acquisition starvation and cutting end-to-end PR CI from ~`35–46m` down to ~`8–9m`.
   - Keep `ubuntu-latest` (1 job) and `windows-latest` (8 shards `1/8..8/8`) unchanged, yielding a 10-job native matrix (`1 ubuntu-latest + 1 macos-latest + 8 windows-latest`).
2. **Synchronize matrix-parity checks, documentation, tests, and `native-test-scheduling` spec:**
   - Update `scripts/check-candidate.mjs` (`matrix_parity`: `["macos-latest", { count: 1, label: "one" }]`), `.github/AGENTS.md` (`one macos-latest job`), `AGENTS.md` (`ten-job native matrix`), `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/test-shard.test.mjs` (retaining 2-shard and 4-shard macOS replay checks as replay tests).
   - Author concise delta spec in `openspec/changes/macos-ci-single-job-zero-starvation-01m9gy4nnjwjnwd5ytw6a6dkwd/specs/native-test-scheduling/spec.md` updating `Deterministic native CI job shards` (10-job matrix, 1 macOS job running full `npm test`, 2-shard and 4-shard macOS layouts scoped as replays) and `Duration-weighted test-file partitioning with hotspot separation` (scoping all macOS shard hotspot scenarios cleanly to 2-shard/4-shard replays so the archived spec has zero internal contradictions).

## Scope

1. Update `.github/workflows/ci.yml`, `.github/AGENTS.md`, `AGENTS.md`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/test-shard.test.mjs`.
2. Author OpenSpec artifacts including `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- 100% of the `npm test` inventory MUST run on `macos-latest` (zero dropped test files).
- Keep Ubuntu (`1` job) and Windows (`8` shards) unchanged; keep `verify` as the required aggregate check and preserve all SHA-pinned Actions and `persist-credentials: false` supply-chain guards.
- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).
- Pass `check-candidate.mjs` `matrix_parity`, `openspec`, `archive_projection`, and `delta_semantic_regression` with zero failures, warnings, or headroom alerts.

## Done Looks Like

- `.github/workflows/ci.yml` schedules 1 `ubuntu-latest` + 1 `macos-latest` + 8 `windows-latest` (`1/8..8/8`) = 10 native jobs.
- `node --test tests/check-candidate.test.mjs tests/ci-supply-chain.test.mjs tests/publishing.test.mjs tests/workflow-hardening.test.mjs tests/test-shard.test.mjs tests/documentation.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
- Hosted PR CI completes all 10 native matrix jobs with zero macOS runner-acquisition cancellations.
