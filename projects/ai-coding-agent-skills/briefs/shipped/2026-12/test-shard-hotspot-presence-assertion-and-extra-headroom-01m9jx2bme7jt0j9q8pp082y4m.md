---
title: Change Brief — Enforce Hotspot Presence Assertions and Extra Headroom in test-shard.test.mjs
type: brief
project: ai-coding-agent-skills
slug: test-shard-hotspot-presence-assertion-and-extra-headroom
change_id: test-shard-hotspot-presence-assertion-and-extra-headroom-01m9jx2bme7jt0j9q8pp082y4m
github_issue: 680
lane: shipped
status: shipped
stage: pr-open
prs: "684, 685"
worktree_head: df1dabf1589102512f5670520c9e6ad9f8242df8
next_action: "Watching PR #684 CI and Aikido checks settle"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: a5b2d38e1b96545fee43d48e4b7b1b49c589bff1
receipt_sha256: none
summary: "Enforced hotspot shard-membership assertions and reclaimed 2,027 B headroom in test-shard.test.mjs (#680, PR #684, Archive PR #685)"
---

# Change Brief: Enforce Hotspot Presence Assertions and Extra Headroom in `test-shard.test.mjs`

## Goal

Close Wave 87-B (`#673` / PR `#676`) live AgY low advisory #1 and R1 Claude Opus 5.5 low advisory #1 cleanly:

1. **Enforce shard-membership presence in `hotspotNeighbors` comparisons (`tests/test-shard.test.mjs` — W87-B live host-AgY low #1):**
   - Route the `hotspotNeighbors` separation checks through `assertSeparated` (or assert shard index `>= 0` for both suites before comparing shard indices) so every hotspot separation assertion stands on its own and cannot silently pass with index `-1` if a suite is missing.
2. **Reclaim an additional `>= 2 KB` headroom in `tests/test-shard.test.mjs` (`tests/test-shard.test.mjs` — W87-B R1 Claude low #1):**
   - After Wave 87-B, `tests/test-shard.test.mjs` is `46,424 B` (only `76 B` below `46,500 B`).
   - Consolidate remaining repetitive fixture/assertion boilerplate inside `tests/test-shard.test.mjs` via concise local helpers without dropping any test case, assertion, layout fingerprint, or ceiling check so `tests/test-shard.test.mjs` drops `< 44,500 B` (preserving all 79+ tests).
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-hotspot-presence-assertion-and-extra-headroom-01m9jx2bme7jt0j9q8pp082y4m/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/test-shard.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Do NOT modify `scripts/test-shard.mjs` (remains `28,225 B`); `win32/6`, `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main`.
- `tests/test-shard.test.mjs` MUST drop `< 44,500 B` while retaining all 79+ test cases and assertions.
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 88).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `tests/test-shard.test.mjs < 44,500 B`.
