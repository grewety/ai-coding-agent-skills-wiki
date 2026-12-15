---
title: Change Brief — CI Concurrency Relief, Contract Self-Gate Parity, and Review Runner Hardening
type: brief
project: ai-coding-agent-skills
slug: ci-concurrency-and-review-runner-hardening
change_id: ci-concurrency-and-review-runner-hardening-01m99f4vfxtv5edf7wb2rgy8av
github_issue: 291
prs: "294, 295, 296, 297"
lane: shipped
status: shipped
stage: merged
worktree_head: 5693eb6a
next_action: "PR #294 squash-merged at 5693eb6a; awaiting combined Wave 16 archive PR (Closes #291)"
track: loop-improvement
priority: 80
depends_on: none
scope_paths: .github/workflows/ci.yml, scripts/test-shard.mjs, scripts/check-candidate.mjs, scripts/run-readonly-review.mjs, tests/check-candidate.test.mjs, tests/run-readonly-review.test.mjs, tests/test-shard.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 777ebe1af52b99ac67df9854730f9abc01881e83
receipt_sha256: none
summary: "Wave 16 shipped CI concurrency + contract self-gates + review runner hardening (#294), safe worktree-lifecycle & archive-change CLIs (#295), direct node --test isolation (#296), and combined archive (#297)"
---

# Change Brief: CI Concurrency Relief, Contract Self-Gate Parity, and Review Runner Hardening

## Goal

Eliminate the three top speed and operational friction bottlenecks observed in Wave 15:
1. Prevent sequential PR merges from stalling subsequent PRs on queued `macos-latest` runners (10m queue observed on PR #289) and further tighten `windows-latest (1/4..4/4)` shard balance (`2m53s` vs `9m34s` -> `<= 7m`).
2. Extend `scripts/check-candidate.mjs` to catch `tests/workflow-hardening.test.mjs` and `tests/documentation.test.mjs` contract/version regressions locally in `< 3s` before pushing a PR.
3. Harden `scripts/run-readonly-review.mjs` so parallel-worktree waves, host-OAuth Claude reviews, and low-finding `approve` prior verdicts work cleanly without ad-hoc wrapper scripts.

## Problem Statement

Observed across Wave 15 PRs (#287, #288, #289):
- On PR #289, `macos-latest (1/2, 2/2)` sat `QUEUED` for ~10 minutes behind post-merge `push` on `main` CI runs from PR #287/#288, while `windows-latest (4/4)` finished in `2m53s` vs `windows-latest (1/4, 2/4)` at `8m48s–9m34s`.
- PR #288 hit 1 preventable Ubuntu CI failure (`tests/workflow-hardening.test.mjs` `SKILL.md` regexes) and PR #289 hit 1 preventable Ubuntu CI failure (`tests/documentation.test.mjs` `1.14.0` / `1.9.0` hardcoded regex pins, plus stale `docs/openspec-workflow.md` pin caught only in R1 review).
- `scripts/run-readonly-review.mjs` exited with `Isolated reviewer authentication requires ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN` on host-OAuth Claude setups, false-failed `Worktree changed during review` when a sibling parallel worktree committed (because `snapshotRefs()` hashed all shared `.git` refs), and rejected `--prior-review` JSON when a prior `approve` verdict carried non-blocking `low` findings.

## Scope

1. **CI queue relief & Windows 4-shard fine-tuning (`.github/workflows/ci.yml`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Configure safe GitHub Actions `concurrency` cancellation on `Verify skills` so superseded PR pushes and superseded `main` push runs cancel cleanly instead of queuing downstream macOS PR runners (keeping `tests/ci-supply-chain.test.mjs` and `tests/publishing.test.mjs` green).
   - Recalibrate `scripts/test-shard.mjs` Windows weights from Wave 15 PR #287/#288/#289 observed timings so `windows-latest (1/4..4/4)` balance tightly (`4/4` currently `2m53s` vs `1/4`/`2/4` at `9m–10m` -> target `<= 7m` wall-clock).
2. **Contract & version self-gate parity (`scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`):**
   - Check `docs/openspec-workflow.md` `delivery-operations` / `release-train-supervisor` / `wiki-delivery-sync` pins and `tests/documentation.test.mjs` literal version pins inside `checkVersions()`.
   - Run/verify the fast static `SKILL.md` contract phrases asserted by `tests/workflow-hardening.test.mjs` (or invoke the fast contract assertions read-only) so `check:candidate` catches both regressions locally in `< 5s`.
3. **Read-only review runner hardening (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Scope `snapshotRefs()` to the target worktree's `HEAD` and current branch ref (plus `--base` commit reachability) rather than all shared-repository refs so parallel worktrees never trigger false `Worktree changed during review` aborts.
   - Add an explicit opt-in `--host-auth` mode (or clean Claude host-OAuth passthrough while retaining read-only `--permission-mode` / `--disallowedTools` / worktree-unchanged verification) so flat-rate host OAuth works natively through `run-readonly-review.mjs` without needing external wrapper scripts.
   - Allow `--prior-review` parsing to carry forward prior non-blocking findings when the prior verdict was `approve` with advisory/low findings, while keeping strict output validation on fresh verdicts.

## Hard Invariants

- Never skips or drops any test file across shards (`union === allTestFiles`, pairwise disjoint, deterministic).
- Never weakens read-only reviewer write-boundary or worktree-immutability guarantees (`HEAD`, tracked/untracked status, content hash, and current branch ref must remain byte-identical).
- `scripts/check-candidate.mjs` stays strictly read-only and completes in `< 15s`.
- Preserves all supply-chain and least-privilege CI workflow guards (`tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`).

## Non-Goals

- Removing `Verify skills` on `main` pushes entirely (only cancelling superseded runs safely).
- Changing `skills/**` packages or shared scripts.

## Done Looks Like

- Sequential PR merges no longer queue `macos-latest` behind superseded `main` push runs, and all 4 Windows shards finish balanced around `<= 7m`.
- `npm run check:candidate -- --base origin/main --json` catches stale `docs/openspec-workflow.md`, `tests/documentation.test.mjs`, and `tests/workflow-hardening.test.mjs` regressions locally in `< 5s`.
- `scripts/run-readonly-review.mjs` runs natively with parallel worktrees active and supports explicit host-OAuth read-only reviews cleanly.
