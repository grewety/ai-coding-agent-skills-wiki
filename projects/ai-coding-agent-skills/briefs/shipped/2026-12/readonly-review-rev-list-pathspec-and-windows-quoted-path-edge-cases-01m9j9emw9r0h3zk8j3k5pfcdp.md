---
title: Change Brief — Fix rev-list Windows MAX_PATH Pathspec Separator and Harden Windows Quoted PATH Parsing
type: brief
project: ai-coding-agent-skills
slug: readonly-review-rev-list-pathspec-and-windows-quoted-path-edge-cases
change_id: readonly-review-rev-list-pathspec-and-windows-quoted-path-edge-cases-01m9j9emw9r0h3zk8j3k5pfcdp
github_issue: 623
prs: "626, 629"
lane: shipped
status: shipped
stage: merged-pending-archive
worktree_head: a9dad39d3fbc6d6f0b1ee66b30852a0016ac43ae
next_action: "PR #626 merged at a9dad39d; queued for batched Wave 80 archive PR"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: a9dad39d3fbc6d6f0b1ee66b30852a0016ac43ae
receipt_sha256: none
summary: Fix Windows MAX_PATH rev-list -- pathspec separator and harden quote-aware Windows PATH parsing
---

# Change Brief: Fix rev-list Windows MAX_PATH Pathspec Separator and Harden Windows Quoted PATH Parsing

## Goal

Fix the live Windows `MAX_PATH` regression discovered during Wave 79 immediately after PR `#619` (`9005a212`) merged, and close Wave 79-B (`#617`) R2 low advisory #1 in `scripts/run-readonly-review.mjs` and `tests/run-readonly-review.test.mjs`:

1. **Fix `requireAncestor` Windows `MAX_PATH` `rev-list` failure (`scripts/run-readonly-review.mjs:322`):**
   - In `9005a212`, `requireAncestor` calls `read("rev-list", "--max-count=1", "--ancestry-path", ancestor + ".." + descendant)` without a trailing `"--"`. Under `runGit`'s isolated environment (`GIT_CONFIG_GLOBAL=NUL`, `GIT_CONFIG_NOSYSTEM=1`, no `core.longpaths`), Git calls `stat(cwd + "/" + "<40>..<40>")` to disambiguate pathspec vs. revision. On standard ADR 005 linked Windows worktrees (189-char `cwd` + 82-char range = `272 > 260` `MAX_PATH`), Git aborts with `fatal: failed to stat '...': Filename too long` -> opaque `Git identity or bounded object read failed`.
   - Append `"--"` to `read("rev-list", "--max-count=1", "--ancestry-path", ancestor + ".." + descendant, "--")` in `requireAncestor`, and audit every other `read(...)` / `git(...)` call in `scripts/run-readonly-review.mjs` that takes a rev/range so all revision-only queries pass `"--"` (preventing `stat()` on range strings).
   - Add deterministic unit tests in `tests/run-readonly-review.test.mjs` asserting `requireAncestor` passes trailing `"--"` and succeeds against a long worktree path (`cwd.length + 83 > 260` on Windows or explicit stubbed/fixture path check).
2. **Close Wave 79-B R2 low finding #1 (`scripts/run-readonly-review.mjs:617`):**
   - Replace naive `(hostEnv.PATH ?? "").split(path.delimiter)` + outer-quote-only stripping on `win32` with a quote-aware Windows `PATH` parser that supports:
     - whole-entry quoted paths (`"C:\Program Files\nodejs"`),
     - internally quoted segments (`C:\"Program Files"\nodejs`), and
     - quoted Windows entries containing `;` (e.g. `"C:\Program Files\tool;v2\bin"`),
     while still failing closed (dropping the entry) on unmatched/unbalanced quotes or any canonical real path inside excluded repository/Git metadata roots.
   - Add offline unit tests in `tests/run-readonly-review.test.mjs` covering internal quotes, quoted `;`, unbalanced quotes, and canonical containment on Windows vs. literal POSIX paths.
3. **Update `specs/worktree-readonly-review/spec.md` delta (`skip_specs` omitted / `false`):**
   - Concisely document the `rev-list ... --` pathspec-separator invariant and quote-aware Windows `PATH` parsing (`worktree-readonly-review/spec.md` is `23,625 B`, well below `45,000 B`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts including `specs/worktree-readonly-review/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- Never log, echo, or leak OAuth access/refresh tokens, `.credentials.json` contents, or unrelated host secret env vars in stdout, stderr, or errors.
- Keep `scripts/run-readonly-review.mjs` strictly `< 49,500 B` (currently `44,113 B`).
- Never bypass read-only tool restrictions (`--tools ""`, `--disallowedTools mcp__*`, `--permission-mode plan`, `--no-session-persistence`) or repository-exclusion checks.
- Preserve POSIX `PATH` semantics (quotes are literal filename characters on POSIX, never stripped outside `win32`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `scripts/AGENTS.md`, `tests/check-candidate.test.mjs`, `skills/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 80).

## Supervisor Note for Wave 80 Execution

Because `main` (`90d3b7da`) currently contains the `requireAncestor` missing-`--` bug on `>178`-char Windows worktree paths, run W80-A's independent review first (either via a short-path worktree/junction or `git show 286fd9e1:scripts/run-readonly-review.mjs`), merge W80-A first so `main` is fixed, and then use `main`'s fixed `scripts/run-readonly-review.mjs` directly for W80-B and W80-C.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, and `node scripts/run-readonly-review.mjs --repo <long-win32-worktree> --base <base> --dry-run` succeeds cleanly without `Filename too long`.
