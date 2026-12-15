---
title: Change Brief — Eliminate Cold-Worktree Cleanup Scan Spike, Add Local readFile SAST Guard, and Close Wave 80-C R2 Advisories
type: brief
project: ai-coding-agent-skills
slug: recursive-cleanup-cold-scan-speed-and-sast-guard-hardening
change_id: recursive-cleanup-cold-scan-speed-and-sast-guard-hardening-01m9jchj2qgrq5rpnavjbqrdzz
github_issue: 631
lane: shipped
status: shipped
stage: merged
prs: "634, 636"
worktree_head: 14aafb9d80bb4b3f2aa7a4211028bd9f71abdfb1
next_action: "PR #634 squash-merged at 14aafb9d; awaiting batched Wave 81 Archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 14aafb9d80bb4b3f2aa7a4211028bd9f71abdfb1
receipt_sha256: none
summary: "Cached per-directory canonical containment in scripts/check-candidate.mjs (42,357 B; warm scan 31-38 ms), added local script_sast_sinks guard for raw param-to-readFile/readFileSync callbacks, and closed W80-C R2 lows #1/#2/#4 in scripts/recursive-cleanup-check.mjs (8,810 B) and tests/check-candidate.test.mjs (#631, PR #634 at 14aafb9d, Archive PR #636 at cf45ed26)"
---

# Change Brief: Eliminate Cold-Worktree Cleanup Scan Spike, Add Local readFile SAST Guard, and Close Wave 80-C R2 Advisories

## Goal

Eliminate the live `246 ms` cold-worktree `recursive_cleanup_retries` latency spike caught during Wave 80 Archive PR `#629`, prevent PR `#627`-style Aikido `readFile` SAST roundtrips locally in `check-candidate.mjs`, and close Wave 80-C (`#625`) R2 low advisories #1, #2, and #4:

1. **Eliminate the `246 ms` cold-worktree `recursive_cleanup_retries` scan spike (`scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`):**
   - W80-C R2 (`5d69b0bb`) added per-file synchronous `realpathSync` + `lstatSync` inside the async reader for 114 files (`scripts/check-candidate.mjs:78-88`), causing `recursive_cleanup_retries` to spike to `246 ms` (`> 100 ms` `headroomAlerts` threshold) on a freshly created cold Windows NTFS worktree.
   - Cache canonical directory validation once per walked directory (rather than calling `realpathSync` + `lstatSync` synchronously 114 times per file; verify directory containment once per directory + `readdirSync(..., { withFileTypes: true })` `entry.isFile()` + `safePath` + `inside` check before `readFile` with `O_NOFOLLOW`) so BOTH cold and warm Windows scans stay strictly `< 50 ms` while preserving Aikido `safePath` + `inside` SAST compliance.
2. **Add a local `script_sast_sinks` guard for raw parameter-to-`readFile`/`readFileSync` callbacks (`scripts/check-candidate.mjs`):**
   - Catch arrow/function callbacks in `scripts/*.mjs` that pass a raw parameter directly into `readFile(param, ...)` / `readFileSync(param, ...)` without `safePath` / `inside` validation (the exact pattern that triggered Aikido's `Potential file inclusion attack via reading file` thread on PR `#627` R1), with unit tests in `tests/check-candidate.test.mjs`.
3. **Close Wave 80-C R2 low advisories #1, #2, and #4 (`scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`):**
   - **R2 low #1 (line 43):** Reject zero-retry constant expressions (`void ...`, empty `[]`, empty `{}`, unary `-`) in `hasValidRetries` and `needsCleanupTokens`.
   - **R2 low #2 (line 139):** Scrub raw absolute host paths from `recursive_cleanup_retries` failure diagnostics (report only repository-relative paths plus error code/reason instead of raw `scandir 'C:\...'` host paths).
   - **R2 low #4 (`tests/check-candidate.test.mjs:202`):** Support an optional injected clock (`now`) on `checkRecursiveCleanupRetries` so the `headroomAlerts` integration test does not depend on brittle global `performance.now` call ordering.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec artifacts under `openspec/changes/recursive-cleanup-cold-scan-speed-and-sast-guard-hardening-01m9jchj2qgrq5rpnavjbqrdzz/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; `recursive_cleanup_retries` scan remains strictly `< 50 ms` on the full repo (and zero `headroomAlerts` warnings).
- `scripts/check-candidate.mjs` stays strictly `< 43,000 B` (currently `40,743 B`), and `scripts/recursive-cleanup-check.mjs` well below `49,500 B` (currently `8,254 B`).
- Keep the single narrow exemption for the intentional async outer retry loop in `tests/agent-setup.test.mjs` and keep zero Aikido SAST findings on `readFile`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/AGENTS.md`, `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 81).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, `recursive_cleanup_retries < 50 ms`, and `scripts/check-candidate.mjs < 43,000 B`.
