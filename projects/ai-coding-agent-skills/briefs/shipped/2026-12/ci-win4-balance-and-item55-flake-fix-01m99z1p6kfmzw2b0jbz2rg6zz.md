---
title: Change Brief — Windows Shard 4/4 Rebalance, Item 55 Flake Fix, and Check-Candidate Diagnostic
type: brief
project: ai-coding-agent-skills
slug: ci-win4-balance-and-item55-flake-fix
change_id: ci-win4-balance-and-item55-flake-fix-01m99z1p6kfmzw2b0jbz2rg6zz
github_issue: 310
lane: shipped
status: shipped
stage: merged
prs: "312, 313, 314"
worktree_head: 3d228cf1d95088780ecd779cb926b899eb76731c
next_action: "Merged on main (3d228cf1); pending Wave 19 combined OpenSpec archive PR after W19-B merges"
track: loop-improvement
priority: 92
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/check-candidate.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs, tests/item55-finish-credits.test.mjs
scope_specs: native-test-scheduling, delivery-preflight-automation, openspec-protected-finish
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: c4990a4d0f8b8e6e8866517b5c509b805223a3b8
receipt_sha256: none
summary: "Wave 19 shipped Windows 4/4 shard rebalance + item55 flake fix + checkScriptSinks diagnostic (#312), openspec-delivery 99%-capped script headroom relief <46 KB / 1.24.4 (#313), combined archive (#314), plus wiki cross-project planning/rotation & scope_paths readiness lint (d8b53f9)"
---

# Change Brief: Windows Shard 4/4 Rebalance, Item 55 Flake Fix, and Check-Candidate Diagnostic

## Goal

Cut another 4–5 minutes off the Windows 3-OS CI critical path and eliminate the Wave 18 Windows CI rerun flake:
1. Rebalance `windows-latest (1/4..4/4)` in `scripts/test-shard.mjs` using Wave 18 PR #306/#308 live measurements (`1/4` `2m22s–3m06s`, `2/4` `4m51s–4m56s`, `3/4` `5m17s–7m08s`, `4/4` `11m12s–14m41s`) so all 4 Windows shards finish tightly around `<= 6m` (while preserving Wave 18's improved macOS 2-shard spread: `4m04s` vs `6m56s` on PR #308).
2. Diagnose and fix the Windows contention flake in `tests/item55-finish-credits.test.mjs:179` (`competing finish journal writers cannot reserve the same sequence slot`, which failed once on PR #306 `windows-latest 4/4` and cost `14m41s` to rerun).
3. Refine `scripts/check-candidate.mjs:400` (`checkScriptSinks` error message noted by Wave 18-A Claude Opus R1 review): append `(limit 55000 bytes)` only when the script actually exceeds `maxBytes` (or report `unreadable or oversized` for non-size `readClosed` errors such as symlinks/TOCTOU).

## Problem Statement

Observed across Wave 18 PRs (#306, #308):
- Wave 18-A cut `macos-latest` from `9m24s` to `6m56s` and `windows-latest (3/4)` from `9m44s` to `5m17s`, but `windows-latest (4/4)` absorbed too many slow suites (`11m12s` on PR #308, `14m41s` on PR #306 rerun) while `windows-latest (1/4)` finished in `2m22s–3m06s`.
- PR #306 lost `14m41s` rerunning `windows-latest (4/4)` due to a single transient Windows contention failure in `tests/item55-finish-credits.test.mjs:179` (`assert.ok(results.filter(...).every(({ reason }) => reason.code === 42))`).
- Claude Opus R1 on PR #306 noted a low cosmetic diagnostic issue in `scripts/check-candidate.mjs:400` where every `readClosed` failure gets `(limit 55000 bytes)` appended even when the failure is a symlink or non-regular file.

## Scope

1. **Windows 4-shard recalibration (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Inspect which suites currently land on `windows-latest (4/4)` vs `(1/4)` (using PR #306/#308 timings and/or local Windows measurements of heavy `4/4` suites) and update Windows weights in `scripts/test-shard.mjs` so heavy suites spread evenly across `1/4..4/4` targeting `<= 6m` each.
   - Keep `macos-latest (1/2..2/2)` balanced (`<= 7m`), preserve `union === allTestFiles`, pairwise disjointness, and determinism, and update assertions in `tests/test-shard.test.mjs`.
2. **Item 55 Windows concurrency flake fix (`tests/item55-finish-credits.test.mjs`):**
   - Inspect `tests/item55-finish-credits.test.mjs` around line 179 and the underlying journal writer to determine why a competing Windows writer exited with a code other than `42` under heavy runner load (e.g., transient `EPERM`/`EBUSY`/spawn/lock contention vs. actual sequence collision).
   - Harden the test (and/or fix any real race if found within allowed scope—if production code under `skills/software-development/openspec-delivery` is affected, check overlap carefully before touching it; otherwise harden the test fixture deterministically) and verify with repeated runs on Windows (`>= 10` iterations cleanly passing).
3. **Precise `checkScriptSinks` error diagnostic (`scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`):**
   - Distinguish actual oversized scripts (`> maxBytes`, naming the file and `(limit 55000 bytes)`) from other `readClosed` errors (e.g., symlink/unreadable/changed-during-read) with a deterministic unit test.

## Hard Invariants

- Never skips or drops any test file across Windows, macOS, or Ubuntu shards (`union === allTestFiles`, pairwise disjoint, deterministic).
- Never weakens the competing-writer mutual-exclusion invariant in `tests/item55-finish-credits.test.mjs` (still proves at most one writer reserves a sequence slot and all losers fail cleanly).
- Does not touch `skills/**`, `AGENTS.md`, or `openspec/specs/{openspec-integration,release-train-supervision,contained-independent-review,delivery-wiki}` (100% disjoint from sibling Wave 19 brief `openspec-delivery-script-headroom-relief-01m99z1p8r49xkgg4ccpnsxryn`).

## Non-Goals

- Modifying `skills/software-development/openspec-delivery/**` (owned by sibling brief `openspec-delivery-script-headroom-relief-01m99z1p8r49xkgg4ccpnsxryn`).

## Done Looks Like

- `windows-latest (1/4..4/4)` finishes tightly balanced around `<= 6m` in CI alongside `macos-latest (1/2..2/2)` `<= 7m`.
- `tests/item55-finish-credits.test.mjs` passes deterministically under repeated Windows runs without transient exit-code flakes.
- `scripts/check-candidate.mjs` reports accurate size vs. unreadable diagnostics on `script_sast_sinks`.
