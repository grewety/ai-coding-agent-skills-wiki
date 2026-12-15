---
title: Change Brief — Make checkedSpans Validation Eager and Restore Shard Placement Phrasing
type: brief
project: ai-coding-agent-skills
slug: test-shard-test-eager-span-validation-and-placement-wording
change_id: test-shard-test-eager-span-validation-and-placement-wording-01m9k5vy0tfdg09v6c8f732zk1
github_issue: 708
prs: "710, 713"
lane: shipped
status: shipped
stage: archived
worktree_head: aafa9015
next_action: "Shipped via PR #710 (34b56073) and Archive PR #713 (aafa9015)"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 34b56073
receipt_sha256: none
summary: "Converted checkedSpans in tests/test-shard.test.mjs to eager full-inventory validation and restored exact outside shard 4/6 phrasing at 40,492 B (PR #710 at 34b56073, Archive PR #713 at aafa9015)"
---

# Change Brief: Make `checkedSpans` Validation Eager and Restore Shard Placement Phrasing

## Goal

Close both Wave 91-B R1 Claude Opus 5.5 low advisories (#1 and #2) on `tests/test-shard.test.mjs` (currently `40,479 B`):

1. **Make `checkedSpans` validation eager (W91-B R1 low #1):**
   - Convert `checkedSpans(spansMs, expectedLength)` in `tests/test-shard.test.mjs` (around line 460–475) from a lazy generator (`function*`) to an eager function that validates the full inventory key set and every span entry before returning the array of `[file, spans]` entries, so callers that exit early or stop iterating can never bypass inventory/shape assertions.
2. **Restore exact pre-Wave-90-B negative placement phrasing `"outside shard 4/6"` (W91-B R1 low #2):**
   - Update the placement table and diagnostic template around line 315–325 so positive rows read `${file} should run on shard ...` and the negative row reads `${file} should run outside shard 4/6` (for example `` `${file} should run ${placement}` `` with `"on shard 1/6"`, `"on shard 2/6"`, `"on shard 5/6"`, `"on shards 1–3"`, and `"outside shard 4/6"`), preserving identical assertion semantics.
3. **Preserve byte headroom (`tests/test-shard.test.mjs < 40,500 B`):**
   - Keep `tests/test-shard.test.mjs` strictly `< 40,500 B` (`>= 4,000 B` below the `44,500 B` ceiling) without weakening any assertion, regex, layout fingerprint, or `fixture_duration_parity` check.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-test-eager-span-validation-and-placement-wording-01m9k5vy0tfdg09v6c8f732zk1/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/test-shard.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Test-only change: `tests/test-shard.test.mjs` MUST remain `< 40,500 B` with zero weakened assertions, zero dropped test cases, and identical `fixture_duration_parity` pass.
- Do NOT touch `scripts/**`, `skills/**`, `tests/review-direct-runtime.test.mjs`, `docs/**`, `.claude-plugin/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 92).
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `tests/test-shard.test.mjs < 40,500 B`.
