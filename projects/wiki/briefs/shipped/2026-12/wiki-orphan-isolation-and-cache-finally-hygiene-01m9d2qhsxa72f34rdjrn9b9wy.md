---
title: Change Brief — Wiki Orphan Isolation and Cache Finally Hygiene
type: brief
project: wiki
slug: wiki-orphan-isolation-and-cache-finally-hygiene
change_id: wiki-orphan-isolation-and-cache-finally-hygiene-01m9d2qhsxa72f34rdjrn9b9wy
github_issue: null
lane: shipped
status: shipped
stage: implementing
prs: none
next_action: Implement test isolation and cache finally hygiene in worktree, verify dual-CWD and wiki-check, then Claude review
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: ed5513ac5c8ee5c1d3795e2f620bce01f476a7b0
receipt_sha256: none
summary: "Closed all four Wave 43-C R1 advisories in scripts/wiki.test.mjs: per-branch isolated orphan exit-1 proof, try/finally primary error preservation, gh-cluster-scoped productReads cache with env/fingerprint guards, and -C <product> worktree list skip assertion (60.06s total / 12.86s online, dual-CWD pass, Claude Opus 5.5 R1 approved)."
---

# Change Brief: Wiki Orphan Isolation and Cache Finally Hygiene

## Goal

Close all four Wave 43-C Claude Opus 5.5 R1 low advisories (`3e2c8f75`) in `scripts/wiki.test.mjs` while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Restore per-branch isolated orphan-worktree exit-1 proof (`scripts/wiki.test.mjs:1752`, Wave 43-C Claude R1 Low #1):**
   - Prove that each orphan worktree branch form (`archive/*`, `feature/*`, `wip/<change_id>`, and extra `change/*`) individually causes `reconcile` to exit `1` and emit its own `orphan_worktree` diagnostic (using fast lightweight setup/teardown or unit-scoped isolation so total wall time stays `<= 61s`).

2. **Prevent `finally` guards from masking primary `try` test failures (`scripts/wiki.test.mjs:701`, Wave 43-C Claude R1 Low #2):**
   - Track whether the `try` block threw a primary error in `checkOnline` so `assertCacheState` and `unexpectedGitCommand` in `finally` only throw when `try` succeeded (or attach secondary diagnostic context without replacing the primary failure).

3. **Scope/reset `productReads` cache cleanly per repo state transition (`scripts/wiki.test.mjs:682`, Wave 43-C Claude R1 Low #3):**
   - Clear or scope `productReads` explicitly across repo state transitions (and include relevant Git-config/env sensitivity or keep caching strictly within pure `gh` sub-case clusters) without regressing the online test time (`< 20s`).

4. **Make the offline `worktree list` skip assertion resilient to `-C <product>` (`scripts/wiki.test.mjs:843`, Wave 43-C Claude R1 Low #4):**
   - Check both `options.cwd === product` and `-C <product>` arguments when asserting that offline `reconcile` skips project worktree inventory for unsupported remote hosts.

## Problem Statement

Observed in Wave 43-C Claude Opus 5.5 R1 review (`3e2c8f75`):
- Combining all four orphan worktree branch forms into one `reconcile` call weakened proof that each form triggers exit `1` independently.
- Assertions inside `checkOnline`'s `finally` block can mask a primary test failure from `try`.
- `productReads` is reused across all `checkOnline` calls guarded only by a directory fingerprint, rather than scoped/reset per repo state transition.
- The offline `worktree list` skip assertion assumes `options.cwd` rather than also catching `-C <product>`.

## Scope

1. Focused test isolation, `finally` error-preservation hygiene, cache scoping, and `-C` assertion hardening in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings, and `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, or `AGENTS.md`.

## Done Looks Like

- All four Wave 43-C Claude R1 low advisories are closed cleanly, `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
