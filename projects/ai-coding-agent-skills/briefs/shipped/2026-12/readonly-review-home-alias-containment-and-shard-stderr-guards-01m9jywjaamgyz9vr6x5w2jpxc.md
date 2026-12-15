---
title: Change Brief — Pin AgY HOME Alias Containment and Test-Shard Rejected-Index Stderr
type: brief
project: ai-coding-agent-skills
slug: readonly-review-home-alias-containment-and-shard-stderr-guards
change_id: readonly-review-home-alias-containment-and-shard-stderr-guards-01m9jywjaamgyz9vr6x5w2jpxc
github_issue: 687
lane: shipped
status: shipped
stage: finishing
prs: "691, 692"
worktree_head: 5daa749091f17a7397539311768110e7ebfc0333
next_action: "Watching PR #691 CI checks (pr-watch --settle-all)"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/run-readonly-review.test.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: d1119374addcd2c8c3f40010b57a3406d97ee8fd
receipt_sha256: none
summary: "Pinned Windows HOME external alias containment in tests/run-readonly-review.test.mjs and stderr diagnostics on rejected --shard indices in tests/test-shard.test.mjs (44,492 B)"
---

# Change Brief: Pin AgY `HOME` Alias Containment and Test-Shard Rejected-Index Stderr

## Goal

Close Wave 88-A (`#679` / PR `#683`) R1 Claude Opus 5.5 low advisory #1 and Wave 88-B (`#680` / PR `#684`) R2 Claude Opus 5.5 low advisory #1 in a single fast, test-only change:

1. **Pin canonical containment for Windows `HOME` external symlink/junction aliases (`tests/run-readonly-review.test.mjs` — W88-A R1 low #1):**
   - Add a `{ HOME: gitAlias }` test row in `tests/run-readonly-review.test.mjs` verifying that when Windows `HOME` is an external junction/symlink alias pointing to an excluded Git metadata directory (`gitAlias`), `prepareHostAgy` rejects forwarding it via canonical containment and falls back to `windowsHome` (`profile.canonical`).
2. **Assert stderr diagnostics on rejected `--shard` indices (`tests/test-shard.test.mjs` — W88-B R2 low #1):**
   - Update the rejected-index loop in `tests/test-shard.test.mjs` (around line 880) so each invalid `--shard` value passed to `assertRejectedCli(["--shard", shard, "--list"], ...)` verifies the expected stderr diagnostic pattern rather than checking only non-zero exit + empty stdout.
   - Keep `tests/test-shard.test.mjs` strictly `< 44,500 B` (currently `44,397 B`, `103 B` headroom).
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-home-alias-containment-and-shard-stderr-guards-01m9jywjaamgyz9vr6x5w2jpxc/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/run-readonly-review.test.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Do NOT modify any production script (`scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `scripts/test-shard.mjs`, `scripts/check-candidate.mjs`) or `openspec/specs/**`.
- Keep `tests/test-shard.test.mjs < 44,500 B` and preserve all existing tests and layout fingerprints.
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 89).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `tests/test-shard.test.mjs < 44,500 B`.
