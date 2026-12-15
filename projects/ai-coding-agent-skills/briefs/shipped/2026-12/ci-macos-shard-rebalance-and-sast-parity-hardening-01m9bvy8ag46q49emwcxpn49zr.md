---
title: Change Brief — macOS Shard Rebalance and SAST/Parity Hardening
type: brief
project: ai-coding-agent-skills
slug: ci-macos-shard-rebalance-and-sast-parity-hardening
change_id: ci-macos-shard-rebalance-and-sast-parity-hardening-01m9bvy8ag46q49emwcxpn49zr
github_issue: 380
prs: "382, 383, 384"
lane: shipped
status: shipped
stage: pr-checks
next_action: "PR #383 open (Claude R1 approve on b45a4bc); waiting for full native CI matrix and Aikido checks to settle"
worktree_head: b45a4bc43fd646ed41f336d74a1186e4b10d8e25
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/check-candidate.mjs, scripts/verify-pages-parity.mjs, scripts/run-readonly-review.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs, tests/pages-parity.test.mjs, tests/run-readonly-review.test.mjs
scope_specs: ci-supply-chain, native-test-scheduling, worktree-readonly-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 12303e8
receipt_sha256: none
summary: "Wave 32 shipped macOS 2-shard CI rebalance (13s skew vs 3m21s; full native CI 5m38s vs 14m), verify-pages-parity SAST sink enforcement + 100 MiB readClosed + stray-BOM diagnostics (#383, 285bb75), 11 Wave 31 spec wording precision restorations (#382, 036d849), combined OpenSpec archive (#384, 12303e8), 181/181 Pages parity in 3.53s, and wiki session-rotation normalizeOutput + fail-closed tests (4d84531)"
---

# Change Brief: macOS Shard Rebalance and SAST/Parity Hardening

## Goal

Eliminate Wave 31's remaining critical-path CI skew and close the local SAST blind spot plus Wave 31-A R2/R3 actionable lows:

1. **Rebalance macOS 2-shard weights (`scripts/shard-weights.json`, `tests/test-shard.test.mjs`, `native-test-scheduling` delta if needed):**
   - In Wave 31 PR `#378` (run `48170911092`), `Verify skills (macos-latest (2/2))` took `9m21s` vs `6m00s` on `macos-latest (1/2)` (`3m21s` skew on the critical path).
   - Inspect current macOS shard weights in `scripts/shard-weights.json` (and actual job test timings if helpful, or calibrate slow tests on shard `2/2`) and rebalance `macos` weights so shard `1/2` and shard `2/2` converge within tight wall-time balance while keeping all `tests/test-shard.test.mjs` inventory & model guards passing.
2. **Remove `verify-pages-parity.mjs` from `sinkExemptions` in `scripts/check-candidate.mjs` (`tests/check-candidate.test.mjs`):**
   - Because `verify-pages-parity.mjs` was exempt in `sinkExemptions`, local `script_sast_sinks` missed `fs.readFile(path.join(...))` in Wave 31 PR `#378`, costing a 14m PR CI roundtrip after Aikido flagged it.
   - Now that `verify-pages-parity.mjs` uses `readClosed`, remove `"verify-pages-parity.mjs"` from `sinkExemptions` so any future direct `fs.readFile` regression fails locally in `~86ms`, and add a regression test in `tests/check-candidate.test.mjs`.
3. **Close Wave 31-A R2 & R3 actionable lows (`scripts/verify-pages-parity.mjs`, `tests/pages-parity.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `ci-supply-chain` / `worktree-readonly-review` deltas):**
   - In `scripts/verify-pages-parity.mjs`, pass an explicit `100 * 1024 * 1024` (100 MiB, matching GitHub Pages' per-file limit instead of `readClosed`'s 64 MiB default) and add focused unit tests in `tests/pages-parity.test.mjs` covering (a) a symlinked/aliased root directory accepted cleanly via `realpath` + default `readClosed` reader, and (b) rejection of an unsafe/oversized file by the default reader.
   - In `scripts/run-readonly-review.mjs`, emit a specific diagnostic error (e.g., `Unexpected UTF-8 BOM in --check-candidate JSON`) when a second or misplaced UTF-8 BOM appears after stripping at most one leading BOM, instead of the generic `Invalid or duplicate JSON fields`, with unit test coverage in `tests/run-readonly-review.test.mjs` and matching delta spec update if normative.

## Problem Statement

Observed in Wave 31:
- `macos-latest (2/2)` ran `9m21s` vs `6m00s` on `macos-latest (1/2)` (`3m21s` critical-path skew).
- `verify-pages-parity.mjs` was exempt in `check-candidate.mjs` `sinkExemptions`, letting a `fs.readFile` sink reach PR `#378` Aikido review (`14m` rework cycle before `readClosed` cleared it).
- Wave 31-A Claude R2 & R3 noted the 64 MiB vs 100 MiB GitHub Pages limit, missing default-reader realpath/unsafe-file tests, and generic error message on stray/duplicate BOMs.

## Scope

1. Rebalanced `macos` weights in `scripts/shard-weights.json` + `tests/test-shard.test.mjs`.
2. Remove `verify-pages-parity.mjs` from `sinkExemptions` in `scripts/check-candidate.mjs` + `tests/check-candidate.test.mjs`.
3. 100 MiB explicit `readClosed` cap + default-reader tests in `scripts/verify-pages-parity.mjs` / `tests/pages-parity.test.mjs`, and explicit stray-BOM error in `scripts/run-readonly-review.mjs` / `tests/run-readonly-review.test.mjs` + any needed delta specs under `ci-supply-chain`, `native-test-scheduling`, `worktree-readonly-review`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 32 brief `wave31-spec-wording-precision-polish-01m9bvy8ch3q66rvrc78rqzvmf`).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `openspec/specs/release-train-supervision`, `openspec/specs/delivery-wiki`, `openspec/specs/openspec-integration`, or `openspec/specs/contained-independent-review`.

## Done Looks Like

- `macos` shards are rebalanced in `scripts/shard-weights.json`, `verify-pages-parity.mjs` is enforced by `script_sast_sinks` with 100 MiB `readClosed` + default-reader tests, `run-readonly-review.mjs` reports explicit stray-BOM diagnostics, and all targeted + candidate gates pass.
