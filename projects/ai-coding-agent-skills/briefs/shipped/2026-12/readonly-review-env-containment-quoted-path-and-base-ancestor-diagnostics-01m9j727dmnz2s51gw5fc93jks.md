---
title: Change Brief — Harden Refresh Profile Env Containment, Strip Quoted Windows PATH Entries, Validate refreshOAuth, and Clarify Base-Ancestor Errors
type: brief
project: ai-coding-agent-skills
slug: readonly-review-env-containment-quoted-path-and-base-ancestor-diagnostics
change_id: readonly-review-env-containment-quoted-path-and-base-ancestor-diagnostics-01m9j727dmnz2s51gw5fc93jks
github_issue: 617
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
prs: "619, 622"
worktree_head: 9005a2121c3352af2247f40abbacbaf4f109d04a
next_action: Merged at 9005a212; awaiting batched Wave 79 Archive PR
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 9005a2121c3352af2247f40abbacbaf4f109d04a
receipt_sha256: none
summary: "Hardened OAuth refresh profile env containment, stripped matched Windows PATH quotes, validated refreshOAuth type, and added explicit base/prior-head ancestry diagnostics"
---

# Change Brief: Harden Refresh Profile Env Containment, Strip Quoted Windows PATH Entries, Validate refreshOAuth, and Clarify Base-Ancestor Errors

## Goal

Close all 3 actionable Wave 78-B (`#610`) R2 low advisory findings plus the Wave 78 Supervisor base-ancestry diagnostic friction in `scripts/run-readonly-review.mjs` and `tests/run-readonly-review.test.mjs`:

1. **Apply canonical containment checks to `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, and `SystemRoot` (Wave 78-B R2 low #2, line ~595):**
   - Route `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, and `SystemRoot` through the same `externalPath` containment filter used for `TEMP`, `TMP`, and TLS CA paths when building the default OAuth refresh child environment, dropping any relative value or value whose canonical real path resolves inside the excluded repository checkout or Git metadata roots.
2. **Strip surrounding quotes on Windows `PATH` entries before containment checks (Wave 78-B R2 low #4, line ~600):**
   - When filtering `PATH` entries on Windows (`process.platform === "win32"` or platform-aware helper), strip matched surrounding double quotes (e.g., `"C:\Program Files\nodejs"`) before checking `path.isAbsolute` and canonical containment outside excluded roots so valid quoted Windows `PATH` entries are preserved rather than silently dropped.
3. **Explicitly validate `refreshOAuth` injection type (Wave 78-B R2 low #3, line ~665):**
   - Treat `undefined` as the default `refreshClaudeOAuth`, treat `null` / `false` as disabled refresh, and explicitly reject unexpected non-function values (such as `true` or an object/string) with a clear `TypeError` or validation error instead of silently swallowing a runtime `TypeError` inside `untilAborted`.
4. **Emit an actionable diagnostic when `--base` or `--prior-head` is not an ancestor of `--head` (Wave 78 Supervisor friction):**
   - When `run-readonly-review.mjs` fails because `--base` (for example `origin/main` after a sibling PR merged) or `--prior-head` is not an ancestor of `--head`, surface a clear, specific error message identifying the ancestry mismatch (instead of the opaque `Git identity or bounded object read failed`) so Supervisors and developers immediately know to pass the worktree's base SHA or rebase.
5. **Add offline unit tests & concise spec delta (`skip_specs` omitted / `false`):**
   - Add offline unit tests in `tests/run-readonly-review.test.mjs` covering all 4 items above and document them concisely in `openspec/changes/.../specs/worktree-readonly-review/spec.md` (`worktree-readonly-review/spec.md` is `22,454 B`, well below `45,000 B`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts including `specs/worktree-readonly-review/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- Never log, echo, or leak OAuth access/refresh tokens, `.credentials.json` contents, or unrelated host secret env vars in stdout, stderr, or errors.
- Keep `scripts/run-readonly-review.mjs` strictly `< 49,500 B` (currently `43,247 B`).
- Never bypass read-only tool restrictions (`--tools ""`, `--disallowedTools mcp__*`, `--permission-mode plan`, `--no-session-persistence`) or repository-exclusion checks.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/installers/stage.mjs`, `tests/helpers/private-temp.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `skills/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 79).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.
