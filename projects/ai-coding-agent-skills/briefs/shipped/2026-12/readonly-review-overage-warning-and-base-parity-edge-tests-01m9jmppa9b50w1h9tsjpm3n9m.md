---
title: Change Brief — Accept Claude Overage Warning Status and Cover Base-Parity Edge Cases
type: brief
project: ai-coding-agent-skills
slug: readonly-review-overage-warning-and-base-parity-edge-tests
change_id: readonly-review-overage-warning-and-base-parity-edge-tests-01m9jmppa9b50w1h9tsjpm3n9m
github_issue: 660
lane: shipped
status: shipped
stage: implementing
worktree_head: ae29f00aa1e5ec53869b2866a209b87a955bcb3f
next_action: Driver W85-A implementing Claude overageStatus=allowed_warning acceptance, prompt/verdict collision diagnostics, and base-parity edge tests
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 9b26b6bf
receipt_sha256: none
prs: "661, 664"
summary: "Accepted Claude overageStatus=allowed_warning with isUsingOverage=true, clarified prompt vs verdict output collisions, and added base-parity edge tests (live-dogfooded on W85-B)"
---

# Change Brief: Accept Claude Overage Warning Status and Cover Base-Parity Edge Cases

## Goal

Eliminate the live Wave 84 Claude OAuth `overageStatus: "allowed_warning"` false rejection in `scripts/run-readonly-review.mjs` and close W84-C R1 coverage observations without breaking any `worktree-readonly-review` spec invariant:

1. **Accept `overageStatus: "allowed_warning"` when `isUsingOverage === true` (`scripts/run-readonly-review.mjs` — Wave 84 live failure):**
   - During Wave 84, both W84-A and W84-B Claude Opus 5.5 reviews completed cleanly in ~60–72s on Claude OAuth overage (`type=rate_limit_event, rate_limit_info.status=rejected, overageStatus=allowed_warning, isUsingOverage=true`), yet `claudeVerdict` (`scripts/run-readonly-review.mjs:254-255`) only permitted `info.overageStatus === "allowed"`, falsely rejecting valid completed reviews and forcing manual fallback.
   - Permit both `"allowed"` and `"allowed_warning"` for `info.overageStatus` when `info.isUsingOverage === true` (still failing closed when `isUsingOverage !== true`, when `overageStatus` is anything else such as `"rejected"` or missing, or when the final `result` is unsuccessful).
   - Add deterministic unit tests in `tests/run-readonly-review.test.mjs` covering `overageStatus: "allowed_warning"` + `isUsingOverage: true` (accepted), `allowed_warning` + `isUsingOverage: false` (rejected), and `status: "rejected"` without allowed overage (rejected).
2. **Avoid leaving stale `--prompt-out` collisions on failed runs (or document/test clean retry diagnostics) (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs` — Wave 84 retry friction):**
   - Inspect why a failed `run-readonly-review.mjs` invocation caused the immediate fallback retry to fail with `"Review output file already exists"` (because `--prompt-out` had already been written before verdict parsing failed); keep overwrite protection intact while distinguishing prompt vs. verdict output collision diagnostics cleanly (or writing `--prompt-out` only after preflight checks and noting the exact path role in the error message) with a unit test.
3. **Cover uppercase and non-40-char `repository.base` SHA parity edge cases (`tests/run-readonly-review.test.mjs` — W84-C R1 coverage gap):**
   - Add deterministic unit tests covering uppercase 40-char `repository.base` SHA normalization (matching lowercase `--base`) and non-40-char / abbreviated `repository.base` strings.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-overage-warning-and-base-parity-edge-tests-01m9jmppa9b50w1h9tsjpm3n9m/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- All existing `worktree-readonly-review` spec contracts for `run-readonly-review.mjs` MUST remain 100% intact.
- `scripts/run-readonly-review.mjs` MUST stay `< 41,500 B` (currently `40,483 B`, well below `49,500 B` cap).
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 85).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/run-readonly-review.mjs < 41,500 B`.
