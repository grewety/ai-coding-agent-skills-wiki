---
title: Change Brief — Windows 4-Shard Rebalance, Static SAST Self-Gate, and Host-OAuth Runner Polish
type: brief
project: ai-coding-agent-skills
slug: ci-windows-shard-balance-and-static-sast-lint
change_id: ci-windows-shard-balance-and-static-sast-lint-01m99n55y9h2mvqmnc07w2c5fc
github_issue: 298
prs: "300, 301, 302"
lane: shipped
status: shipped
stage: awaiting-batch-archive
worktree_head: adb2aed
next_action: "PR #300 merged at adb2aed (0 Aikido threads, worktree retired); awaiting W17-B PR merge for combined Wave 17 archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/check-candidate.mjs, scripts/run-readonly-review.mjs, scripts/worktree-lifecycle.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs, tests/run-readonly-review.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review, native-test-scheduling, delivery-preflight-automation, openspec-protected-finish
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 946b60ba7040dd9cbf7d39d00a90a95a73ad4c7a
receipt_sha256: none
summary: "Wave 17 shipped Windows 4-shard rebalance + check:candidate static SAST lint + host-OAuth fallback + retire guard (#300), Aikido-clean assertContainedPath in both record-io copies + self-improvement-loop.md (#301), and combined fast-path archive (#302)"
---

# Change Brief: Windows 4-Shard Rebalance, Static SAST Self-Gate, and Host-OAuth Runner Polish

## Goal

Eliminate the top speed and preventable-roundtrip bottlenecks observed across Wave 16 PRs (#294, #295, #296):
1. Rebalance `scripts/test-shard.mjs` Windows 4-shard weights using Wave 16 observed timings (`1/4` at `44s–54s` vs `3/4` at `7m56s–10m12s` and `4/4` at `6m27s–8m30s`) so all 4 Windows shards finish tightly balanced around `<= 6m`.
2. Extend `scripts/check-candidate.mjs` with a fast (`< 2s`), read-only static SAST raw-fs-sink lint for modified `scripts/*.mjs` files (catching Aikido-flagged raw `readFile`/`writeFile`/`openSync` patterns on dynamic CLI paths locally before push) and a lightweight static syntax/export check.
3. Polish `scripts/run-readonly-review.mjs --host-auth` to support host Claude OAuth profile credentials (`~/.claude/.credentials.json` when `CLAUDE_CODE_OAUTH_TOKEN` is unset) while preserving read-only enforcement and worktree immutability, and add a pre-removal merge-ancestor check in `scripts/worktree-lifecycle.mjs retire` so squash-merged branches fail fast before removing the worktree unless `--force-branch` is passed.

## Problem Statement

Observed across Wave 16 PRs (#294, #295, #296):
- Across all three Wave 16 PRs, `windows-latest (1/4)` finished in `44s–54s` while `windows-latest (3/4)` took `7m56s–10m12s` and `(4/4)` took `6m27s–8m30s` (`2/4` took `5m55s–7m12s`). Moving ~3–4m of heavy fixtures from `(3/4)`/`(4/4)` into `(1/4)` will cut 3–4 minutes off every PR's critical path.
- PR #294 (`scripts/run-readonly-review.mjs:316` raw `writeFile`) and PR #295 (`scripts/worktree-lifecycle.mjs:132` raw `readFileSync`/`openSync`) each cost an ~9m CI/review roundtrip because Aikido flags raw `fs.readFile*`/`fs.writeFile*`/`fs.openSync` on dynamic CLI paths in `scripts/*.mjs` whereas `writeClosed`/`readClosed` or metadata-only `lstatSync` clear with 0 threads.
- On Windows hosts logged in via `claude.ai` OAuth (`~/.claude/.credentials.json`), `CLAUDE_CODE_OAUTH_TOKEN` is unset, so `--host-auth` currently rejects host OAuth setups.
- In `scripts/worktree-lifecycle.mjs retire`, if a branch was squash-merged and `--force-branch` is omitted, `git branch -d` fails *after* the worktree is already removed (Claude Opus R2/R4 advisory finding).

## Scope

1. **Windows 4-shard rebalance (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Inspect exact test-file assignments across Windows shards `1/4..4/4` and recalibrate weights from Wave 16 PR #294/#295/#296 timings so `(1/4)` carries a balanced share (~5–6m) and `(3/4)`/`(4/4)` drop to `<= 6m`. Preserve `union === allTestFiles`, pairwise disjointness, and determinism.
2. **Static raw-fs-sink self-gate (`scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`):**
   - Add a read-only check inspecting modified/added `scripts/*.mjs` files (from `base..HEAD` + working tree) that flags/warns on direct `readFileSync`/`readFile`/`writeFileSync`/`writeFile`/`openSync` calls on non-literal paths outside allowlisted helpers (like `check-candidate.mjs`/`build-distribution.mjs`), recommending `readClosed`/`writeClosed` or metadata-only checks so Aikido `ReadFile` threads are caught locally in `< 1s` before push.
   - Keep total `check:candidate` runtime well under `15s` (target `<= 5s`).
3. **Host-OAuth fallback & `worktree-lifecycle` squash-merge pre-check (`scripts/run-readonly-review.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/run-readonly-review.test.mjs`, `tests/worktree-lifecycle.test.mjs`):**
   - In `scripts/run-readonly-review.mjs --host-auth`, accept either `CLAUDE_CODE_OAUTH_TOKEN` OR an explicit host Claude config directory (`CLAUDE_CONFIG_DIR` / `<HOME>/.claude` containing `.credentials.json`), keeping default isolated-auth mode unchanged and preserving strict read-only `--permission-mode plan` + worktree immutability.
   - In `scripts/worktree-lifecycle.mjs retire`, check `git merge-base --is-ancestor <branch> <targetMain>` *before* unlinking `node_modules` / removing the worktree when `deleting && !forceBranch`, failing closed before destructive steps with a clear message recommending `--force-branch` for squash-merged branches.

## Hard Invariants

- Never skips or drops any test file across shards (`union === allTestFiles`, pairwise disjoint, deterministic).
- Never weakens `run-readonly-review.mjs` read-only boundaries or worktree immutability checks.
- Never follows symlinks or Windows directory junctions during worktree retirement.
- Does not modify `skills/**` or overlap with `aikido-clean-path-helper-and-zero-confirm-policy-01m993akd76eeyvw9qy8rctvvy`.

## Non-Goals

- Modifying `skills/**` packages or `record-io.mjs` (owned by sibling brief `aikido-clean-path-helper-and-zero-confirm-policy-01m993akd76eeyvw9qy8rctvvy`).

## Done Looks Like

- All 4 Windows CI shards balance tightly around `<= 6m` (no 45s near-empty shard alongside a 9–10m shard).
- `npm run check:candidate -- --base origin/main --json` catches Aikido-prone raw `fs` path reads/writes in new/modified `scripts/*.mjs` locally in `< 5s`.
- `scripts/run-readonly-review.mjs --host-auth` supports both `CLAUDE_CODE_OAUTH_TOKEN` and host `~/.claude/.credentials.json`, and `scripts/worktree-lifecycle.mjs retire` fails fast before worktree removal on unmerged/squash-merged branches without `--force-branch`.
