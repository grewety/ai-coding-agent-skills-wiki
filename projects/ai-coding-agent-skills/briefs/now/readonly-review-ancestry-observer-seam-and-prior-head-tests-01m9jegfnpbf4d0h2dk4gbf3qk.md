---
title: Change Brief — Replace Readonly-Review readAncestry Override with Observer Seam and Cover All Prior-Head Ancestry Calls
type: brief
project: ai-coding-agent-skills
slug: readonly-review-ancestry-observer-seam-and-prior-head-tests
change_id: readonly-review-ancestry-observer-seam-and-prior-head-tests-01m9jegfnpbf4d0h2dk4gbf3qk
github_issue: 639
lane: now
status: implementing
stage: implementation
worktree_head: cf45ed2646f4ff0171bd2a69596d49c5b754f2a2
next_action: Driver W82-C replacing readAncestry with observer seam and covering prior-head ancestry calls
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
---

# Change Brief: Replace Readonly-Review readAncestry Override with Observer Seam and Cover All Prior-Head Ancestry Calls

## Goal

Close both Wave 81-A (`#630` / PR `#635`) R1 low advisories cleanly in `scripts/run-readonly-review.mjs` and `tests/run-readonly-review.test.mjs` while preserving `scripts/run-readonly-review.mjs < 40,500 B` headroom:

1. **Replace the `readAncestry` bypassable override with a non-bypassable observer seam (W81-A R1 low #1, `scripts/run-readonly-review.mjs:606`):**
   - Currently `runReview` accepts an injectable `readAncestry` function whose return value replaces the real `git rev-list` check, meaning a programmatic caller could supply `() => Buffer.from("ok")` and skip all three ancestry checks (`base..head`, `prior..head`, `base..prior`).
   - Replace `readAncestry` with a read-only argument observer callback (e.g., `onAncestryCheck` / `observeAncestryArgs` invoked with the exact Git argv array right before executing the real `read(...)` call) so the real `git rev-list ... --` ancestry enforcement ALWAYS runs and can NEVER be bypassed by any caller option, while tests can still deterministically assert the exact argv passed to Git!
2. **Cover all 3 `--prior-head` ancestry calls in unit tests (W81-A R1 low #2, `tests/run-readonly-review.test.mjs:69`):**
   - Extend the `tests/run-readonly-review.test.mjs` ancestry-argv test to run both a standard review (`base..head`) AND an incremental `--prior-head` review (`base..head`, `prior..head`, `base..prior`), asserting that EVERY `rev-list` ancestry invocation ends with trailing `"--"` and that real divergence still fails closed even when the observer hook is attached.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-ancestry-observer-seam-and-prior-head-tests-01m9jegfnpbf4d0h2dk4gbf3qk/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Never log, echo, or leak OAuth access/refresh tokens, `.credentials.json` contents, or unrelated host secret env vars in stdout, stderr, or errors.
- `scripts/run-readonly-review.mjs` stays strictly `< 40,500 B` (currently `39,989 B`; target `< 40,200 B`).
- Real `git rev-list --max-count=1 --ancestry-path <a..b> --` ancestry validation MUST ALWAYS execute and fail closed on divergence — no programmatic option on `runReview` may skip or mock away ancestry verification.
- Do NOT touch `scripts/readonly-review-env.mjs`, `scripts/AGENTS.md`, `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 82).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, `node scripts/check-candidate.mjs --base origin/main --json`, and `node scripts/run-readonly-review.mjs --repo . --base origin/main --dry-run` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/run-readonly-review.mjs < 40,500 B`.
