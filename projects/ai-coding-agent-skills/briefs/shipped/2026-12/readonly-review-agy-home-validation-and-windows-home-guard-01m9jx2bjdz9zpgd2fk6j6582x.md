---
title: Change Brief — Harden AgY Host Home Validation and Windows HOME Parity
type: brief
project: ai-coding-agent-skills
slug: readonly-review-agy-home-validation-and-windows-home-guard
change_id: readonly-review-agy-home-validation-and-windows-home-guard-01m9jx2bjdz9zpgd2fk6j6582x
github_issue: 679
lane: shipped
status: shipped
stage: merged
prs: "683, 685"
worktree_head: cab296fd8af5098af3dac0a4ddf9d839a36b4191
next_action: "Merged PR #683 at cab296fd; awaiting batched Wave 88 archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/readonly-review-env.mjs, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: cab296fd8af5098af3dac0a4ddf9d839a36b4191
receipt_sha256: none
summary: "Hardened AgY host home validation and Windows HOME directory parity (#679, PR #683, Archive PR #685)"
---

# Change Brief: Harden AgY Host Home Validation and Windows `HOME` Parity

## Goal

Close Wave 87-A (`#672` / PR `#677`) R2 Claude Opus 5.5 low advisories #1 and #2 cleanly without inflating `scripts/run-readonly-review.mjs`:

1. **Report `"Invalid AgY host home"` instead of raw `ENOENT` on missing host home directories (`scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs` — W87-A R2 low #1):**
   - In `prepareHostAgy`, `externalPath` uses `canonicalAncestorPath`, which resolves missing final path components. When `USERPROFILE`/`HOME` points to a non-existent directory, `lstat(profile.canonical)` currently throws a raw `ENOENT` error instead of the intended `"Invalid AgY host home"` message.
   - Catch `ENOENT` / `ENOTDIR` from `lstat(profile.canonical)` (or verify `stat?.isDirectory()`) so missing or non-directory host homes fail cleanly with `"Invalid AgY host home"`, and add a deterministic unit test in `tests/run-readonly-review.test.mjs`.
2. **Validate Windows `HOME` directory parity before forwarding (`scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs` — W87-A R2 low #2):**
   - On Windows (`platform === "win32"`), `prepareHostAgy` currently forwards any external `hostEnv.HOME` unchanged without checking that it exists as a directory or matches the validated `USERPROFILE`.
   - Ensure Windows `HOME` is only forwarded when it is an existing external directory (falling back to the validated `profile.canonical` otherwise), and add deterministic unit tests in `tests/run-readonly-review.test.mjs` covering a missing/file Windows `HOME` falling back to `profile.canonical` vs. a valid existing external `HOME` directory.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-agy-home-validation-and-windows-home-guard-01m9jx2bjdz9zpgd2fk6j6582x/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/readonly-review-env.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- All existing `openspec/specs/worktree-readonly-review/spec.md` contracts MUST remain 100% intact without editing `openspec/specs/**`.
- Do NOT edit `scripts/run-readonly-review.mjs` (remains `41,872 B < 43,500 B`); keep `scripts/readonly-review-env.mjs` well below `49,500 B` (currently `7,428 B`).
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 88).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.
