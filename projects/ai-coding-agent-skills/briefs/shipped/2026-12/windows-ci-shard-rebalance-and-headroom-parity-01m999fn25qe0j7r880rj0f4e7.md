---
title: Change Brief — Rebalance Windows CI Shards and Align check:candidate Declared Headroom
type: brief
project: ai-coding-agent-skills
slug: windows-ci-shard-rebalance-and-headroom-parity
change_id: windows-ci-shard-rebalance-and-headroom-parity-01m999fn25qe0j7r880rj0f4e7
github_issue: 284
lane: shipped
status: shipped
stage: implementing
worktree_head: 29c0fbdd12917bb0a5a9869d55d1534d348e855b
prs: "287, 288, 289, 290"
next_action: "Wave 15 Driver implementation in progress"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shards.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 880e58d5253b408b3893a53991ff82e3fad29065
receipt_sha256: none
summary: "Wave 15 shipped 4-shard Windows CI + check:candidate headroom parity (#287), autonomous-implementation-review headroom relief (#288), pr-watch-snapshot CLI (#289), and combined archive (#290)"
---

# Change Brief: Rebalance Windows CI Shards and Align `check:candidate` Declared Headroom

## Goal

Rebalance `windows-latest` CI test shards so the slowest Windows shard drops from ~11.5–14.5 minutes down to **<= 6–7 minutes**, and align `scripts/check-candidate.mjs` with the repository's declared package headroom caps (`openspec-delivery <= 49` files per `tests/delivery-preflight.test.mjs`) so headroom regressions are caught locally in `< 3s` before PR push.

## Problem Statement

Observed across Wave 14 PRs (#280, #281, #282):
- `windows-latest (1/3)` finished in **143s–167s** (~2.5m), while `windows-latest (2/3)` took **688s–868s** (11.5–14.5m) and `windows-latest (3/3)` took **500s–718s** (8.3–12m) — a 5x skew between shard 1 and shard 2.
- PR #282 passed `check:candidate` with `openspec-delivery` at `50/50` files, then failed `tests/delivery-preflight.test.mjs` on Ubuntu CI because the declared headroom limit for `openspec-delivery` is `49` files.

## Scope

1. Update Windows duration weights in `tests/test-shards.mjs` / `scripts/test-shard.mjs` (using real Wave 14 per-shard timings) so `windows-latest` shards balance within `<= 25%` of each other and complete in `<= 7 minutes` wall-clock without dropping or duplicating any test.
2. Update `scripts/check-candidate.mjs` (and `tests/check-candidate.test.mjs`) to enforce exact per-package declared headroom limits matching `tests/delivery-preflight.test.mjs` (`openspec-delivery <= 49`, `autonomous-implementation-review <= 50`) and check `tests/publishing.test.mjs` / `tests/delivery-preflight.test.mjs` parity cleanly.
3. Verify `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `tests/delivery-preflight.test.mjs`, `openspec validate --all --strict`, and `npm run build` pass across all 3 OSes.

## Hard Invariants

- Every `tests/*.test.mjs` file runs in exactly one shard per OS (`union === allTestFiles`, pairwise disjoint, deterministic).
- `scripts/check-candidate.mjs` stays strictly read-only and completes in `< 15s`.

## Non-Goals

- Weakening `tests/delivery-preflight.test.mjs` headroom limits or skipping any Windows tests.

## Done Looks Like

- Balanced `windows-latest` shards finish in `<= 7 minutes` wall-clock on PR CI.
- `node scripts/check-candidate.mjs --json` fails closed locally whenever `openspec-delivery` exceeds `49` files.
