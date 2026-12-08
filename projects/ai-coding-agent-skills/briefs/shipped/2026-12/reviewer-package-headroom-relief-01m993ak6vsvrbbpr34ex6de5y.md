---
title: Change Brief — Relieve autonomous-implementation-review File, Byte, and SKILL.md Headroom
type: brief
project: ai-coding-agent-skills
slug: reviewer-package-headroom-relief
change_id: reviewer-package-headroom-relief-01m993ak6vsvrbbpr34ex6de5y
github_issue: 286
lane: shipped
status: shipped
stage: implementing
worktree_head: 29c0fbdd12917bb0a5a9869d55d1534d348e855b
prs: "287, 288, 289, 290"
next_action: "Wave 15 Driver implementation in progress"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/, tests/low-touch-review.test.mjs
scope_specs: contained-independent-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 880e58d5253b408b3893a53991ff82e3fad29065
receipt_sha256: none
summary: "Wave 15 shipped 4-shard Windows CI + check:candidate headroom parity (#287), autonomous-implementation-review headroom relief (#288), pr-watch-snapshot CLI (#289), and combined archive (#290)"
---

# Change Brief: Relieve `autonomous-implementation-review` File, Byte, and `SKILL.md` Headroom

## Goal

Restore comfortable engineering headroom in `skills/autonomous-ai-agents/autonomous-implementation-review/` — reducing package file count from `50/50` to **`<= 45/50`**, `review-preflight.mjs` from `54,988/55,000 B` to **`<= 45,000 B`**, and `SKILL.md` from `6,451/6,500 chars` to **`<= 5,800 chars`** — with zero behavioral regressions.

## Problem Statement

As of Wave 13 (`a59ecb9`), `autonomous-implementation-review` is pinned against every single packaging limit simultaneously:
- Package file count: **50 / 50** (`0` files free)
- `scripts/review-preflight.mjs`: **54,988 / 55,000 bytes** (**12 bytes** free!)
- `SKILL.md`: **6,451 / 6,500 chars** (**49 chars** free!)

Any future bug fix or hardening change will immediately hit a hard cap and trigger extra code-golfing or CI failure roundtrips.

## Scope

1. Audit and consolidate tiny or redundant helper/reference files in `skills/autonomous-ai-agents/autonomous-implementation-review/` to bring the package to **`<= 45` files** while preserving every exported CLI entrypoint, byte-identical shared script, and `.well-known/skills` contract.
2. Refactor `scripts/review-preflight.mjs` (splitting reusable host-path/fixture classification or removing duplicate helpers cleanly) so every script stays **`<= 45,000` bytes** with zero behavior change and `0` whole-repo differential regressions.
3. Trim verbose non-contract prose from `SKILL.md` into existing `references/` docs so `SKILL.md` sits **`<= 5,800` chars** while keeping 100% of contract phrases asserted by `tests/openspec-routing.test.mjs` and `tests/openspec-orchestration-core.test.mjs`.

## Hard Invariants

- Zero behavior weakening in export host-path checks, custody checks, or spend controls.
- All shared scripts (`agent-discovery.mjs`, `agent-configuration.mjs`, `low-touch-policy.mjs`, `record-io.mjs`) remain byte-identical across sibling packages.
- `npm run test:hermes:parity` reports `addedFindings: 0`.

## Non-Goals

- Changing review protocol semantics or relaxing any security invariant.

## Done Looks Like

- `autonomous-implementation-review` has `<= 45/50` files, `review-preflight.mjs <= 45,000 B`, `SKILL.md <= 5,800 chars`, and full 3-OS CI + `verify` + Aikido pass cleanly.
