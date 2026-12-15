---
title: Change Brief — Extract Readonly-Review Env Helper for Headroom and Close Wave 80-A Spec and Export Advisories
type: brief
project: ai-coding-agent-skills
slug: readonly-review-env-extraction-and-spec-surface-cleanup
change_id: readonly-review-env-extraction-and-spec-surface-cleanup-01m9jchj0n81015yfznynqqrgv
github_issue: 630
lane: shipped
status: shipped
stage: merged
prs: "635, 636"
worktree_head: a51ab0d55154279982ff2b4846db3df75c4ee86d
next_action: "PR #635 squash-merged at a51ab0d5; awaiting batched Wave 81 Archive PR"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, scripts/readonly-review-env.mjs, scripts/AGENTS.md, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: a51ab0d55154279982ff2b4846db3df75c4ee86d
receipt_sha256: none
summary: "Extracted scripts/readonly-review-env.mjs (4,980 B), reducing scripts/run-readonly-review.mjs from 44,629 B (90.2%) to 39,989 B (80.8%), kept requireAncestor private, documented unmatched-quote fail-closed PATH behavior in worktree-readonly-review/spec.md, and clarified cross-platform rev-list -- tests (#630, PR #635 at a51ab0d5, Archive PR #636 at cf45ed26)"
---

# Change Brief: Extract Readonly-Review Env Helper for Headroom and Close Wave 80-A Spec and Export Advisories

## Goal

Reclaim byte-cap headroom in `scripts/run-readonly-review.mjs` (currently `44,629 B / 49,500 B`, `90.2%` of cap — above the `90%` retrospective headroom threshold) and close all 3 Wave 80-A (`#623` / PR `#626`) R1 low advisory findings:

1. **Extract environment containment & Windows quoted `PATH` parsing into `scripts/readonly-review-env.mjs`:**
   - Move `windowsPathEntries`, `externalPath`, and the default OAuth refresh child-environment builder helpers out of `scripts/run-readonly-review.mjs` into a dedicated helper module `scripts/readonly-review-env.mjs` (following the established `scripts/recursive-cleanup-check.mjs` / `scripts/matrix-parity.mjs` modular pattern) and document its ownership in `scripts/AGENTS.md`.
   - Bring `scripts/run-readonly-review.mjs` cleanly below `40,000 B` (`> 9,500 B` headroom below `49,500 B`), while keeping `scripts/readonly-review-env.mjs` well below `49,500 B`.
2. **Close Wave 80-A R1 low finding #1 (`worktree-readonly-review/spec.md` precision):**
   - Explicitly document in `specs/worktree-readonly-review/spec.md` that when a Windows `PATH` value contains an unmatched quote, the runner fails closed by discarding the unfinished quoted entry through the end of the `PATH` input (matching `design.md` and `windowsPathEntries`).
3. **Close Wave 80-A R1 low findings #2 & #3 (`requireAncestor` surface & cross-platform test clarity):**
   - Keep `requireAncestor` internal to `scripts/run-readonly-review.mjs` (or validate trailing `--` via a focused test hook/injected git runner without widening the public surface unnecessarily) and ensure the `tests/run-readonly-review.test.mjs` long-path assertion clearly documents that the stubbed `rev-list ... --` check enforces the invariant cross-platform while the real long-worktree dry run exercises native Windows `MAX_PATH`.
4. **Update `specs/worktree-readonly-review/spec.md` delta (`skip_specs` omitted / `false`):**
   - Author OpenSpec artifacts under `openspec/changes/readonly-review-env-extraction-and-spec-surface-cleanup-01m9jchj0n81015yfznynqqrgv/` with `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and concise `specs/worktree-readonly-review/spec.md` delta.

## Scope

1. `scripts/run-readonly-review.mjs`
2. `scripts/readonly-review-env.mjs` (new helper module)
3. `scripts/AGENTS.md`
4. `tests/run-readonly-review.test.mjs`
5. OpenSpec change artifacts including `specs/worktree-readonly-review/spec.md` delta

## Hard Invariants

- Never log, echo, or leak OAuth access/refresh tokens, `.credentials.json` contents, or unrelated host secret env vars in stdout, stderr, or errors.
- `scripts/run-readonly-review.mjs` drops strictly `< 40,500 B` (target `< 40,000 B`), and `scripts/readonly-review-env.mjs` stays well below `49,500 B`.
- Preserve POSIX `PATH` semantics (quotes are literal filename characters outside `win32`) and all repository/Git metadata exclusion checks.
- Do NOT introduce any unguarded `readFile(param, ...)` SAST sink or weaken `--tools ""`, `--disallowedTools mcp__*`, `--permission-mode plan`, or `--no-session-persistence`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/native-test-scheduling/**` (100% file-disjoint for 3-Driver parallel Wave 81).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, `node scripts/check-candidate.mjs --base origin/main --json`, and `node scripts/run-readonly-review.mjs --repo . --base origin/main --dry-run` pass cleanly with zero warnings and `scripts/run-readonly-review.mjs < 40,500 B`.
