---
title: Change Brief — Windows Shard Rebalance and Review/Worktree CLI Hardening
type: brief
project: ai-coding-agent-skills
slug: ci-windows-shard-rebalance-and-review-cli-hardening
change_id: ci-windows-shard-rebalance-and-review-cli-hardening-01m9bxsa3f00ce9pqfx0xjyepp
github_issue: 385
lane: shipped
status: shipped
stage: pr-checks
prs: "387, 388, 389"
worktree_head: 028c7449a3d8164dbfcff32a00396d538fa078ad
next_action: "Watching PR #388 checks (verify + Aikido) on rebased head 028c744"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, scripts/run-readonly-review.mjs, scripts/worktree-lifecycle.mjs, tests/test-shard.test.mjs, tests/run-readonly-review.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: native-test-scheduling, worktree-readonly-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 77ca978cff1a0d606e2e3f1badb8d932f13ada63
receipt_sha256: none
summary: "Wave 33 shipped Windows 8-shard rebalance (-1m10s max shard, 5m27s->4m17s) + pinned baseSha in run-readonly-review + worktree-lifecycle --help (#385, PR #388, e54bee5), lightweight pages-parity oversized fixture + Archive R1 spec wording polish (#386, PR #387, d21a8c4), combined OpenSpec archive (PR #389, 77ca978, 0 findings), and wiki session-rotation preflight return contract + edge tests (710d1eb)"
---

# Change Brief: Windows Shard Rebalance and Review/Worktree CLI Hardening

## Goal

Close Wave 32's newly revealed critical-path CI skew and eliminate both local Supervisor CLI footguns observed during Wave 32:

1. **Rebalance Windows 8-shard weights & calibrate darwin guard headroom (`scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `native-test-scheduling` delta if needed):**
   - In Wave 32 PR `#383` (run `48178527373`), macOS 2-shard skew dropped to 13s (`5m15s` vs `5m02s`), making Windows 8-shard skew the new CI critical path: `windows-latest (1/8)` took `5m27s` and `(4/8)` took `5m12s` while `(2/8)` took `2m39s` and `(7/8)` took `3m03s` (`2m48s` spread across jobs `147874998801`, `147874998905`, `147874998893`, `147874998971`, `147874998930`, `147874999004`, `147874998891`, `147874998885`).
   - Extract live per-test `TEST_SHARD_TIMINGS_MS` from those 8 Windows jobs (Supervisor provides the timings JSON in the Driver's records dir) and recalibrate `win32` weights in `scripts/shard-weights.json` (plus any `win32/8` hotspot rules in `scripts/test-shard.mjs` if helpful) so all 8 Windows shards converge tightly on projected wall time.
   - Also address Wave 32-A R1 Low #2 in `tests/test-shard.test.mjs`: keep tight darwin balance enforcement while giving the darwin two-lane wall estimate cap modest calibration headroom (~4–5% instead of 1.4%) so normal minor weight tweaks do not cause brittle false failures.
2. **Pin resolved `--base` commit SHA at startup in `scripts/run-readonly-review.mjs` (`tests/run-readonly-review.test.mjs`, `worktree-readonly-review` delta):**
   - In Wave 32, invoking `run-readonly-review.mjs --base origin/main` aborted after 79s (`Worktree changed during review: base commit or ancestry changed`) when a sibling PR merged and `git fetch origin` advanced `origin/main` while the review was in flight.
   - Resolve `--base` to its immutable 40-char commit SHA (`baseSha`) once at review startup and use that pinned `baseSha` for post-review stability verification (while still failing closed if `HEAD`, merge-base against `baseSha`, or worktree cleanliness changes during the review).
   - Add a deterministic regression test in `tests/run-readonly-review.test.mjs` proving that advancing a mutable ref (such as `origin/main` or a branch ref passed to `--base`) while a review runs does NOT abort a clean review whose worktree `HEAD` and pinned `baseSha` stayed invariant, while mutating `HEAD` still fails closed.
3. **Document all options in `scripts/worktree-lifecycle.mjs --help` (`tests/worktree-lifecycle.test.mjs`):**
   - Expand `--help` (and support `<create|retire> --help` exiting 0 cleanly without mutating or inspecting a repo) to list all supported options: `--repo`, `--worktree`, `--branch`, `--base`, `--link-node-modules`, `--delete-branch`, `--force-branch`, `--skip-ff`, and `--json`.
   - Add focused unit tests in `tests/worktree-lifecycle.test.mjs` covering `--help`, `create --help`, and `retire --help`.

## Problem Statement

Observed in Wave 32:
- `windows-latest (1/8)` ran `5m27s` vs `2m39s` on `windows-latest (2/8)` (`2m48s` spread), making Windows the new critical path after macOS converged to `5m02s–5m15s`.
- Mutable `--base origin/main` in `run-readonly-review.mjs` aborted an in-flight 79s review when a parallel sibling PR merged and `git fetch` moved `origin/main`.
- `worktree-lifecycle.mjs --help` omitted `--force-branch` and rejected `retire --help`, costing 2 preventable CLI retries during Wave 32 cleanup.

## Scope

1. Recalibrated `win32` weights in `scripts/shard-weights.json` (+ `scripts/test-shard.mjs` if needed) and `tests/test-shard.test.mjs`.
2. Pinned-`baseSha` startup resolution in `scripts/run-readonly-review.mjs` + regression tests in `tests/run-readonly-review.test.mjs` + `worktree-readonly-review` / `native-test-scheduling` delta specs.
3. Complete `--help` / `<action> --help` output in `scripts/worktree-lifecycle.mjs` + tests in `tests/worktree-lifecycle.test.mjs`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 33 brief `pages-parity-lightweight-oversized-test-and-spec-polish-01m9bxsa5dg3nxyd1pf5k4xydx`).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `scripts/verify-pages-parity.mjs`, `tests/pages-parity.test.mjs`, `openspec/specs/ci-supply-chain`, `openspec/specs/delivery-wiki`, `openspec/specs/openspec-integration`, `openspec/specs/release-train-supervision`, or `openspec/specs/contained-independent-review`.

## Done Looks Like

- Windows 8-shard weights are tightly rebalanced from Wave 32 timings, `run-readonly-review.mjs` pins resolved `--base` SHA at startup with regression tests, `worktree-lifecycle.mjs --help` documents all options across top-level and subcommand help, and all targeted + candidate gates pass.
