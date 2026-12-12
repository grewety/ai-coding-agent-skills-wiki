---
title: Change Brief — Enforce only-Exclusivity and Normative Keyword Consistency in spec-semantic-lint plus Wave 100-C R1 Test Pins
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-only-and-keyword-guards
change_id: spec-semantic-lint-only-and-keyword-guards-01m9m42xm8e3gxg30sa3dnyy4w
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/769
lane: now
status: active
stage: implementing
worktree_head: e0d7bcb6d356a80c69504b05d785840d0c4a6675
next_action: Running Wave 101-A Codex Driver in isolated worktree
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, tests/openspec-metadata.test.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
---

# Change Brief: Enforce `only`-Exclusivity and Normative Keyword Consistency in `spec-semantic-lint` + Wave 100-C R1 Test Pins

## Goal

Eliminate Wave 100-A's R1/Closure spec-tightening defects offline in `< 1s` before paid review AND close both Wave 100-C (#764) R1 low-severity test-pin advisories:

1. **Add offline `only`-exclusivity & `SHALL`/`MUST` consistency guards (`scripts/spec-semantic-lint.mjs`):**
   - Inside `checkModifiedSpecSemantics(base, delta, path, { fail, formatting = true })`, under the `formatting !== false` guard (so historical archive replays passing `{ formatting: false }` remain unaffected):
     - **Normative keyword consistency:** Reject an unannounced switch from `SHALL` to `MUST` (when the base requirement body uses `\bSHALL\b` and zero `\bMUST\b`, and the modified requirement introduces `\bMUST\b`) or vice versa (`MUST` -> `SHALL`), preventing unintended mixed normative keywords across a spec like Wave 100-A Closure R1 flagged.
     - **`only`-exclusivity preservation:** Reject dropping standalone exclusivity keyword `\bonly\b` (case-insensitive) in a `MODIFIED` requirement body or matched scenario block when the modified `\bonly\b` count is strictly lower than the base count (unless explicitly annotated with `<!-- drop-only: <name> -->`), catching fail-closed qualifier drops like Wave 100-A R1's medium/low findings offline before review.
2. **Pin unit regression tests (`tests/openspec-metadata.test.mjs`, `tests/check-candidate.test.mjs`):**
   - In `tests/openspec-metadata.test.mjs`:
     - Test the new `SHALL`/`MUST` keyword consistency check and `only`-exclusivity count drop check (both rejection on default/`formatting: true` and opt-out on `formatting: false` / explicit `<!-- drop-only: ... -->` annotation).
     - Pin Wave 100-C R1 advisory: verify non-boolean falsy `formatting` values (`0`, `null`, `""`) fail closed and keep formatting checks enabled (`formatting !== false`).
   - In `tests/check-candidate.test.mjs`:
     - Pin Wave 100-C R1 advisory: add class-field ASI fixture `class X { y = async\n function(file) { return readFileSync(file); } }` confirming callback/method range detection preserves sink parameter binding cleanly.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/spec-semantic-lint-only-and-keyword-guards-01m9m42xm8e3gxg30sa3dnyy4w/` with `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `tests/openspec-metadata.test.mjs`
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics` and `check-candidate.mjs` checks, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/spec-semantic-lint.mjs` compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `openspec/specs/**`, `scripts/recursive-cleanup-check.mjs`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 101).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/check-candidate.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
