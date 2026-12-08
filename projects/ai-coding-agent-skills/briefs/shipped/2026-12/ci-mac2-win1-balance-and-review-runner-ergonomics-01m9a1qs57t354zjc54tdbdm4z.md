---
title: Change Brief — macOS 2/2 & Windows 1/4 Shard Balance and Review Runner Ergonomics
type: brief
project: ai-coding-agent-skills
slug: ci-mac2-win1-balance-and-review-runner-ergonomics
change_id: ci-mac2-win1-balance-and-review-runner-ergonomics-01m9a1qs57t354zjc54tdbdm4z
github_issue: 316
lane: shipped
status: shipped
stage: merged
prs: "317, 318, 319"
worktree_head: cc09e99
next_action: Merged at cc09e99; awaiting combined Wave 20 archive
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/run-readonly-review.mjs, tests/test-shard.test.mjs, tests/run-readonly-review.test.mjs, tests/item55-finish-credits.test.mjs
scope_specs: native-test-scheduling, worktree-readonly-review, openspec-protected-finish
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: bb9c796
receipt_sha256: none
summary: "Wave 20 shipped macOS/Windows shard balance & Windows Claude review runner (#317), zero remaining script_bytes headroom alerts in wiki-delivery-sync (#318), combined archive (#319), and cross-project wave-close + pitfalls pruning (5c93d28)"
---

# Change Brief: macOS 2/2 & Windows 1/4 Shard Balance and Review Runner Ergonomics

## Goal

Cut another 3+ minutes off the 3-OS CI critical path (`9m21s -> <= 6m`) and eliminate manual independent-review wrapper plumbing on Windows:
1. Rebalance `macos-latest (1/2..2/2)` and `windows-latest (1/4..4/4)` in `scripts/test-shard.mjs` using Wave 19 PR #312/#313 live CI timings (`macos 1/2` `4m19s–4m44s` vs `2/2` `6m31s–9m21s`; `windows 1/4` `7m45s–9m03s` vs `2/4` `4m33s–5m51s`, `3/4` `3m43s–6m50s`, `4/4` `4m18s–4m55s`) so all macOS and Windows shards finish tightly around `<= 6m`.
2. Upgrade `scripts/run-readonly-review.mjs` ergonomics and Windows reliability:
   - Support `--help` cleanly (exit 0 with usage summary instead of `Unknown option '--help'`).
   - Allow `verdict: "approve"` when `findings` contains only `"low"` severity advisory items (zero `critical`/`high`/`medium` findings) across all review formats (`text`, `claude-json`, `prior-review`) so Claude Opus 5.5 advisory approvals parse cleanly without throwing `Invalid verdict disposition or coverage`.
   - Allow `--client claude --host-auth` on Windows to run directly without probing the Codex elevated sandbox (only require Codex sandbox probes when `--client codex`), preserving full read-only worktree immutability checks (`before`/`after` HEAD, refs, status, and content SHA-256).
3. Restore deterministic late-reader `!journal.pending` rejection coverage in `tests/item55-finish-credits.test.mjs` (Claude Opus 5.5 R1 low advisory from PR #312).

## Problem Statement

Observed across Wave 19 PRs (#312, #313):
- W19-A cut `windows-latest (4/4)` from `11m12s–14m41s` down to `4m18s–4m55s` with zero item55 flakes, leaving `macos-latest (2/2)` (`9m21s` vs `4m19s` on `1/2`, 2.16x skew) and `windows-latest (1/4)` (`7m45s–9m03s` vs `3m43s–4m55s` on `3/4`–`4/4`, ~2x skew) as the sole remaining CI critical-path bottlenecks.
- `scripts/run-readonly-review.mjs` rejected `--help`, failed on Windows `--host-auth` for `claude` at an unnecessary Codex sandbox check, and threw on `approve` verdicts carrying only non-blocking `low` advisory findings under `claude-json` format.
- PR #312 Claude Opus R1 noted that moving both contenders' journal loads before the barrier eliminated the flake but dropped coverage of the late-reader `!journal.pending` rejection path.

## Scope

1. **macOS 2-shard & Windows 4-shard recalibration (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Inspect current `macos-latest (2/2)` and `windows-latest (1/4)` assignments and redistribute heavy suites onto the lighter shards (`macos 1/2`, `windows 3/4` & `4/4`) targeting `<= 6m` across all 6 macOS/Windows shards.
   - Preserve `union === allTestFiles`, pairwise disjointness, determinism, and Ubuntu balance; update unit tests in `tests/test-shard.test.mjs`.
2. **Review runner ergonomics & Windows Claude host-auth (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Add `--help` usage output (exit `0`).
   - Update `parseVerdict` so `verdict === "approve"` accepts either empty `findings` or `findings.every(({ severity }) => severity === "low")` across `text`, `claude-json`, and `prior-review` formats (still failing closed on any `medium`/`high`/`critical` finding with `approve`).
   - Skip Codex elevated-sandbox probing when `client !== "codex"` (preserving read-only `--permission-mode plan` flags and full before/after worktree & ref immutability verification).
   - Add deterministic unit tests in `tests/run-readonly-review.test.mjs`.
3. **Item 55 deterministic late-reader coverage (`tests/item55-finish-credits.test.mjs`):**
   - Add a focused deterministic test proving a late reader that loads the journal after a winner has already published a reservation observes `journal.pending` and refuses to double-reserve without re-introducing Windows `linkSync`/`unlinkSync` race flakiness.

## Hard Invariants

- Never skips or drops any test file across Windows, macOS, or Ubuntu shards (`union === allTestFiles`, pairwise disjoint, deterministic).
- Never weakens read-only worktree immutability checks or verdict schema validation (`medium`/`high`/`critical` findings with `verdict: "approve"` MUST still fail closed).
- Does not touch `skills/**`, `packages/**`, `AGENTS.md`, or `openspec/specs/{delivery-wiki,openspec-integration}` (100% disjoint from sibling Wave 20 brief `wiki-delivery-sync-script-headroom-relief-01m9a1qs7g3myecyd6ng5gekaq`).

## Non-Goals

- Modifying `skills/delivery-operations/wiki-delivery-sync/**` or `packages/delivery-wiki-cli/**`.

## Done Looks Like

- `macos-latest (1/2..2/2)` and `windows-latest (1/4..4/4)` finish tightly balanced around `<= 6m` in CI.
- `node scripts/run-readonly-review.mjs --help` prints usage cleanly, `parseVerdict` accepts low-only advisory approvals, and `--client claude --host-auth` runs natively on Windows without requiring Codex sandbox setup.
- `tests/item55-finish-credits.test.mjs` covers both competing writers and late-reader `!journal.pending` rejection deterministically.
