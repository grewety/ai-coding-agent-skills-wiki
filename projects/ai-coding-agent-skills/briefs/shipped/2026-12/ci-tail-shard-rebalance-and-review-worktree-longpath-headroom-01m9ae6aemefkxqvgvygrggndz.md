---
title: Change Brief — CI Tail Shard Rebalance, Worktree Long-Path Parity, and Review File Headroom
type: brief
project: ai-coding-agent-skills
slug: ci-tail-shard-rebalance-and-review-worktree-longpath-headroom
change_id: ci-tail-shard-rebalance-and-review-worktree-longpath-headroom-01m9ae6aemefkxqvgvygrggndz
github_issue: 331
lane: shipped
status: shipped
stage: pr-open
prs: "332, 333, 334"
next_action: "Watching rebased PR #333 CI (de516fc) and R2 review"
worktree_head: de516fce4bd55e5f74eb60533749fecd894ccfce
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/fixture-shards.json, skills/autonomous-ai-agents/autonomous-implementation-review, tests/review-candidate.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: native-test-scheduling, contained-independent-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 1f1725f
receipt_sha256: none
summary: "Wave 23 shipped Claude overage diagnostics, archive --repo default & doc-test guard (#332), Windows/macOS shard rebalance, worktree long-path alignment & autonomous-implementation-review 42/50 headroom (#333), combined archive (#334), plus wiki pitfalls raw-marker dedup & scope hint (45c617a)"
---

# Change Brief: CI Tail Shard Rebalance, Worktree Long-Path Parity, and Review File Headroom

## Goal

Pull the final 3 heavy CI shards below `~4m30s`, align Windows long-path rules across all review transports, and give `autonomous-implementation-review` comfortable file-count headroom (`<= 42/50`):

1. **Rebalance remaining Wave 22 CI tails (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Calibrate `windowsJobFileDurations` and `macosJobFileDurations` from live Wave 22 PR `#328` (run `48017184500`) and PR `#327` (run `48020854526`) timings where `windows (5/6)`/`(6/6)` ran `3m20s–3m23s` while `windows (2/6)` (`5m49s–6m21s`), `windows (4/6)` (`6m16s–6m22s`), and `macos (1/3)` (`5m56s`) still trailed by `~1.7x`.
   - Strengthen `tests/test-shard.test.mjs` hotspot-separation checks so they verify top-heavy suites independently of `scripts/test-shard.mjs`'s hard-coded pair lists (closing W22-A R2 Claude Low #1).
2. **Align `review-direct-worktree.mjs` Windows long-path rules & edge-case coverage (`skills/autonomous-ai-agents/autonomous-implementation-review`):**
   - Align `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs:203` with `review-direct-supervisor.mjs` (`420dcec`): keep plain `cwd < 259` (only prefixing `>= 259`), skip `.cmd`/`.bat` batch namespacing (trimming trailing Windows dots/spaces in batch extension detection), and expand `tests/review-candidate.test.mjs` to cover mixed-case `.BAT`, long `.cmd` + `>= 259` `cwd`, and UNC `cwd >= 259` (closing W22-B R2 Claude Lows #1–#3).
3. **Relieve `autonomous-implementation-review` from `45/50` (`90%`) down to `<= 42/50` files:**
   - Consolidate 3+ small cohesive internal helper/reference files inside `skills/autonomous-ai-agents/autonomous-implementation-review/` so package file count drops from `45/50` (`90%` boundary) to **`<= 42/50` (`<= 84%`)**, keeping **every** script strictly `< 46 KB`, preserving all public CLI entrypoints, exported symbols, and byte-identity invariants with `openspec-delivery` (check `tests/skills.test.mjs` / `low-touch-policy.mjs` / `agent-configuration.mjs`!).
   - **Important Aikido SAST hygiene:** When moving helper functions between scripts, avoid introducing raw dynamic `readFileSync`/`openSync` sinks in newly edited files (route local file reads through existing `readClosed` / `safePath` helpers where applicable so PR-diff SAST stays 0-thread clean!).
   - Bump `autonomous-implementation-review` (`0.38.4 -> 0.38.5`) and `autonomous-ai-agents` bundle patch versions with synchronized companions (`CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `docs/*`, `.claude-plugin/marketplace.json`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).

## Problem Statement

Observed during Wave 22:
- Live Wave 22 CI timings showed 4 of 6 Windows shards at `3m20s–4m10s` while `windows (2/6)` (`5m49s–6m21s`), `windows (4/6)` (`6m16s–6m22s`), and `macos (1/3)` (`5m56s`) remained heavy tails.
- W22-B's Windows `cwd` fix (`420dcec`) fixed `review-direct-supervisor.mjs`, while Claude R2 noted `review-direct-worktree.mjs:203` still applies `supervisorScriptPath` (threshold 240) to `workspace` and `executable`.
- `skills/autonomous-ai-agents/autonomous-implementation-review` sits right on the `45/50` (`90%`) file-cap headroom threshold.

## Scope

1. Update `scripts/test-shard.mjs`, `tests/fixture-shards.json`, and `tests/test-shard.test.mjs` from live Wave 22 CI timings.
2. Align `review-direct-worktree.mjs` + `review-direct-supervisor.mjs` Windows long-path rules, consolidate `autonomous-implementation-review` down to `<= 42/50` files (every script `< 46 KB`), expand `tests/review-candidate.test.mjs`, and bump patch versions with synchronized companions.
3. Update OpenSpec deltas in `native-test-scheduling` and `contained-independent-review` (keeping both specs `< 37,000 B` pre- and post-archive).

## Hard Invariants

- Never skips or drops any test file across Linux, macOS, or Windows (`union === allTestFiles`, pairwise disjoint, deterministic).
- `npm run check:candidate -- --base origin/main --json` reports `ok: true` with `headroomAlerts: []` (`autonomous-implementation-review <= 42/50` files, every script `< 46 KB`, every spec `< 37,000 B` pre- and post-archive).
- Preserves live Windows `cwd` (`< 259` plain, `>= 259` namespaced) compatibility across `tests/review-direct-runtime.test.mjs` (including `synthetic Grok discovery` under `withPrivateFixtureParent`).
- Does not touch `scripts/{run-readonly-review,archive-change,check-candidate}.mjs`, `tests/{run-readonly-review,check-candidate,worktree-lifecycle}.test.mjs`, or `openspec/specs/{worktree-readonly-review,openspec-integration}` (100% disjoint from sibling Wave 23 brief `readonly-review-overage-diagnostics-and-archive-cli-defaults-01m9ae6ac856nd8369dkvrftxq`).

## Non-Goals

- Changing `run-readonly-review.mjs`, `archive-change.mjs`, or `check-candidate.mjs`.

## Done Looks Like

- All 6 Windows shards and 3 macOS shards pass tightly balanced around `<= 4m30s` in CI.
- `autonomous-implementation-review` drops to `<= 42/50` files with unified Windows long-path rules across both `review-direct-supervisor.mjs` and `review-direct-worktree.mjs`, `0` Aikido threads, and `headroomAlerts: []`.
