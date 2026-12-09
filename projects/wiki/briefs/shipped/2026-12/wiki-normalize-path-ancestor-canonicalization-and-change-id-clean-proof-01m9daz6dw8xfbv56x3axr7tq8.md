---
title: Change Brief — Wiki Normalize Path Ancestor Canonicalization and Change-ID Clean Proof
type: brief
project: wiki
slug: wiki-normalize-path-ancestor-canonicalization-and-change-id-clean-proof
change_id: wiki-normalize-path-ancestor-canonicalization-and-change-id-clean-proof-01m9daz6dw8xfbv56x3axr7tq8
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: cdf8a81b744e7fb477c262399b06c5bd6b348ef0
next_action: "Driver implementing W47-C"
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 3d7bef7
receipt_sha256: none
summary: "Canonicalized ENOENT ancestors in normalizeNativePath and pinned clean-flag proof to change ID (40.6s wall, 7.3s online, Claude R1 approve)"
---

# Change Brief: Wiki Normalize Path Ancestor Canonicalization and Change-ID Clean Proof

## Goal

Close both Wave 46-C Claude Opus 5.5 R1 low advisories (`87a1dfc`) in `scripts/wiki.test.mjs` while keeping `scripts/wiki.test.mjs` fast (`<= 61s` local wall time, `< 20s` online test):

1. **Canonicalize the nearest existing ancestor in `normalizeNativePath` on `ENOENT` (`scripts/wiki.test.mjs:28`, Wave 46-C Low #1):**
   - When `realpathSync.native(value)` throws `ENOENT`, walk upward from `path.resolve(value)` to the nearest existing ancestor directory, canonicalize that ancestor via `realpathSync.native(...)`, and rejoin the remaining missing tail segments (handling root termination cleanly) so missing paths beneath symlinks, junctions, or Windows 8.3 short-name prefixes compare equal to their canonical counterparts.
   - Extend the fast unit test to verify ancestor canonicalization on a missing leaf beneath an aliased/symlinked (or nested non-canonical) directory where supported alongside existing and missing-root paths.

2. **Pin the clean-flag proof to the exact change ID via a controlled `worktree_head` mismatch (`scripts/wiki.test.mjs:1774`, Wave 46-C Low #2):**
   - Replace the candidate-order-dependent empty-`briefs/now` clean-flag check with a controlled `worktree_head` mismatch check asserting the exact `<changeId> actual clean <sha>` diagnostic token (independent of `briefCandidates[0]` order), right before writing the matching `worktree_head` for the exit-0 baseline, while keeping total `scripts/wiki.test.mjs` wall time `<= 61s`.

## Problem Statement

Observed in Wave 46-C Claude Opus 5.5 R1 review (`87a1dfc`):
- `normalizeNativePath` falls back directly to `path.resolve(value)` on `ENOENT` without canonicalizing the existing ancestor prefix (symlinks, junctions, or 8.3 short names).
- The clean-flag assertion relies on the empty-`briefs/now` drift message (`briefCandidates[0]`), which depends on candidate ordering rather than naming `<changeId> actual clean <sha>`.

## Scope

1. Ancestor-canonicalizing `ENOENT` fallback + unit check and change-ID-pinned `actual clean <sha>` proof in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings, and `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test).

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`, or `AGENTS.md`.

## Done Looks Like

- Both Wave 46-C Claude R1 low advisories are closed cleanly, `scripts/wiki.test.mjs` stays `<= 61s` (`< 20s` online test), dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.
