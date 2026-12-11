---
title: Change Brief — Adopt Blacksmith Managed CI Runners (2x macOS, 6x Windows, 1x Ubuntu) with Fork-Safe Fallback
type: brief
project: ai-coding-agent-skills
slug: adopt-blacksmith-managed-ci-runners
change_id: adopt-blacksmith-managed-ci-runners-01m9hh86wpzf2sypgbchc1zk41
github_issue: 547
lane: shipped
status: shipped
stage: merged
prs: "550, 553"
next_action: "Merged PR #550 (22fc54f4) on 9-job Blacksmith CI in 3m07s; awaiting Wave 69 batched closure archive"
worktree_head: 22fc54f4c26a339f4f464318079e64f00de12d11
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/workflows/ci-runner-benchmark.yml, .github/AGENTS.md, AGENTS.md, scripts/check-candidate.mjs, tests/ci-supply-chain.test.mjs, tests/publishing.test.mjs, tests/test-shard.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: ci-supply-chain, native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 22fc54f4
receipt_sha256: none
summary: Adopted 9-job Blacksmith managed CI matrix (1 Ubuntu + 2 macOS + 6 Windows) with fail-closed 10-job GitHub-hosted fork fallback; cut full native PR CI from 10-14m to 3m07s-3m24s.
---

# Change Brief: Adopt Blacksmith Managed CI Runners (2x macOS, 6x Windows, 1x Ubuntu) with Fork-Safe Fallback

## Goal

Cut full native PR and `main` CI wall-clock time from **10–14 minutes** down to **~2.5–3 minutes (~4.5–5.5x faster)** by adopting the Wave 68 A/B benchmark winner (**Blacksmith**, recorded in [[references/managed-ci-runners-avrea-vs-blacksmith-benchmark]]) for trusted repository runs in `.github/workflows/ci.yml`, while preserving automatic **fork-safe fallback** to the free 10-job GitHub-hosted matrix (with unsharded `macos-latest`) on external fork PRs and non-owner repositories:

1. **Fork-safe dynamic runner selection in `.github/workflows/ci.yml`:**
   - Extend `classify` to output a fail-closed boolean `use_blacksmith` (`true` ONLY when `github.repository == 'grewety/ai-coding-agent-skills'` AND either `github.event_name == 'push'` on `refs/heads/main` OR a same-repository `pull_request` where `github.event.pull_request.head.repo.full_name == github.repository`; `false` on any external fork PR, non-owner repo, or classification uncertainty) and emit the native matrix JSON from `classify` (or a small fixed-table matrix output) so `verify-native` selects:
     - **Trusted repo (`use_blacksmith == 'true'`, 9 jobs, ~2m 30s):**
       - `1x blacksmith-4vcpu-ubuntu-2404` (`shard: 1, total_shards: 1`)
       - `2x blacksmith-6vcpu-macos-latest` (`shard: 1/2`, `shard: 2/2` — operator explicitly authorized splitting macOS on managed runners where there is zero runner starvation)
       - `6x blacksmith-4vcpu-windows-2025` (`shard: 1/6..6/6`)
     - **Fork / non-owner fallback (`use_blacksmith != 'true'`, 10 jobs, free GitHub-hosted):**
       - `1x ubuntu-latest` (`1/1`)
       - `1x macos-latest` (`1/1` — **NEVER sharded on GitHub free tier**)
       - `8x windows-latest` (`1/8..8/8`)
   - Preserve the required `verify` aggregate check name, `fast_path` docs/OpenSpec shortcut, `permissions: contents: read`, full 40-char SHA-pinned Actions, `persist-credentials: false`, `package-manager-cache: false`, and `TEST_SHARD_TIMINGS: "1"` on macOS jobs.
2. **Harden `.github/workflows/ci-runner-benchmark.yml`:**
   - Switch the Windows benchmark workload step from `shell: bash` to default `pwsh` (matching `ci.yml` so Git Bash env differences do not trigger false failures in `tests/gate-capture.test.mjs`), and add an optional `macos_shards` (`choice`: `1`, `2`, default `1`) input so future A/B comparisons can benchmark 1- vs 2-shard macOS directly.
3. **Update tests, scripts, docs, and OpenSpec specs:**
   - Update `scripts/check-candidate.mjs` (keep `< 45,500 B`!), `tests/ci-supply-chain.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/test-shard.test.mjs`, `tests/publishing.test.mjs`, `.github/AGENTS.md`, and `AGENTS.md` to validate both the 9-job Blacksmith trusted matrix (1 Ubuntu + 2 macOS + 6 Windows) and the 10-job GitHub-hosted fork fallback (1 Ubuntu + 1 unsharded macOS + 8 Windows), plus fail-closed `use_blacksmith` routing on fork PRs.
   - Author OpenSpec artifacts with delta specs for `ci-supply-chain` and `native-test-scheduling`.

## Scope

1. `.github/workflows/ci.yml` and `.github/workflows/ci-runner-benchmark.yml`
2. `.github/AGENTS.md` and `AGENTS.md`
3. `scripts/check-candidate.mjs` (only if native matrix expectations live there; keep `< 45,500 B`)
4. `tests/ci-supply-chain.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/test-shard.test.mjs`, `tests/publishing.test.mjs`
5. OpenSpec change artifacts (`specs/ci-supply-chain/spec.md`, `specs/native-test-scheduling/spec.md`)

## Hard Invariants

- External fork PRs and non-owner repositories MUST NEVER execute on paid Blacksmith runners; they MUST fall back to the free 10-job GitHub-hosted matrix (`1x ubuntu-latest`, `1x macos-latest` unsharded, `8x windows-latest`).
- Required aggregate check name `verify` and `fast_path` allowlist semantics remain unchanged.
- All GitHub Actions remain full 40-char SHA-pinned with `persist-credentials: false`, `package-manager-cache: false`, and workflow-level `permissions: contents: read`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory) and keep `scripts/check-candidate.mjs` `< 45,500 B`.
- Do NOT touch `skills/**`, `tests/gate-capture.test.mjs`, or `tests/agy-implementer.test.mjs` (100% file-disjoint from `fix-gate-capture-bash-provenance-and-sandbox-mount-parity-01m9hh86yzwgy1kkhqxm1xdknz` for parallel Wave 69).

## Done Looks Like

- PR CI itself executes on the new 9-job Blacksmith matrix (`1 Ubuntu + 2 macOS + 6 Windows`) and finishes green in **~2.5–3.5 minutes** with 0 flakes.
- Offline tests prove both the 9-job Blacksmith matrix and the 10-job GitHub-hosted fork fallback cover all 75 test files with 0 drops/duplicates, and reject fork PRs from selecting Blacksmith.
- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.
