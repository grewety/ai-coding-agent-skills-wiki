---
title: Change Brief — Add Check-Candidate Shared Read Cache, Non-Archive Main-Spec Guard, and SAST/Cleanup Hardening
type: brief
project: ai-coding-agent-skills
slug: check-candidate-shared-read-cache-main-spec-guard-and-sast-hardening
change_id: check-candidate-shared-read-cache-main-spec-guard-and-sast-hardening-01m9jegfkjg8k6krn5szq516ff
github_issue: 638
prs: "642, 643"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: 778130fec9828c50ebc8a9ffdd4fa376ed51cc6c
next_action: "Waiting for PR #642 CI and Aikido checks to settle before squash merge"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 18d270ead4a762509e0f5221bcd4a72e3e3812de
receipt_sha256: none
summary: "Added shared per-run file read cache (eliminating cold-worktree recursive_cleanup_retries headroom alert: 235 ms -> 22 ms on cold archive-wave-82), added local non-archive main_spec_edits guard, and closed W81-B R1 lows #1/#3/#4 (Issue #638, PR #642 at 18d270ea, Archive PR #643 at 0bde4a12)."
---

# Change Brief: Add Check-Candidate Shared Read Cache, Non-Archive Main-Spec Guard, and SAST/Cleanup Hardening

## Goal

Eliminate the remaining `235 ms` cold-worktree `recursive_cleanup_retries` headroom alert observed during Wave 81 Archive PR `#636` (superseding raw stub `wave-headroom-near-miss-01m9h6cj00e163vvbmnkcma05j`), block non-archive direct `openspec/specs/` edits locally in `< 10 ms` (superseding raw stub `wave-scope-drift-01m9h6cj00s73dvv965y2cs70v` from Wave 81-A), and close Wave 81-B (`#631` / PR `#634`) R1 low advisories #1, #3, and #4:

1. **Eliminate redundant `.mjs` disk reads & cold-worktree `recursive_cleanup_retries` headroom noise (`scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`):**
   - During Wave 81 Archive PR `#636`, `archive-wave-81` (a freshly created cold Windows NTFS worktree) still triggered `recursive_cleanup_retries: 235 ms` (`headroomAlerts: 1`, dropping to `38 ms` warm) because `check-candidate.mjs` reads the same ~106–115 `.mjs` files across 4 separate checks (`recursive_cleanup_retries`, `script_static_scope`, `script_sast_sinks`, `export_host_paths`) and `recursive_cleanup_retries` absorbs the entire cold NTFS/Defender first-read hit.
   - Add a shared in-memory per-run file-content cache inside `check-candidate.mjs` (validated via `safePath` + `inside` so Aikido SAST stays 100% clean) reused across `recursive_cleanup_retries`, `script_static_scope`, `script_sast_sinks`, and `export_host_paths` to cut redundant disk reads by ~75% and speed up total `check-candidate.mjs` wall time.
   - For `recursive_cleanup_retries` headroom alerting on Windows (`win32`) cold worktrees, either exclude pure OS cold-open latency or calibrate the `headroomAlerts` threshold cleanly (or skip full unchanged-file re-reads when scanning only modified files against `--base` while keeping full-repo verification in unit tests/no-base mode — pick the cleanest design that keeps `check-candidate.mjs` fast, deterministic, zero-alert on freshly created Windows archive worktrees, and preserves full-repo protection in tests).
2. **Add a local non-archive direct `openspec/specs/` edit guard (`scripts/check-candidate.mjs`):**
   - In Wave 81-A, the Driver accidentally edited `openspec/specs/worktree-readonly-review/spec.md` directly alongside its change delta `openspec/changes/<id>/specs/worktree-readonly-review/spec.md`, requiring a `1m33s` manual catch and amend.
   - Fail `check-candidate.mjs` locally if the diff against `--base` modifies both `openspec/changes/<id>/specs/<cap>/spec.md` (an active, non-archived change delta) AND `openspec/specs/<cap>/spec.md` in the same candidate (while continuing to allow legitimate `openspec archive` commits where the change moves into `openspec/changes/archive/`), with unit tests in `tests/check-candidate.test.mjs`.
3. **Close Wave 81-B R1 low advisories #1, #3, and #4 (`scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`):**
   - **R1 low #1 (`scripts/check-candidate.mjs:319`):** Expand the `script_sast_sinks` raw `readFile`/`readFileSync` guard to also catch variable-assigned or returned arrows (e.g., `const readJson = (file) => readFileSync(file)`), destructured parameters (`({ file }) => readFile(file)`), and rest parameters without `safePath` / `inside` validation (keeping zero false positives on current `scripts/*.mjs`).
   - **R1 low #3 (`scripts/recursive-cleanup-check.mjs:37`):** Reject unary `+` (`+[]`, `+void 0`, `+-1`), `~`/`!`, and comma expressions (`(x, 0)`) in `hasValidRetries` and `needsCleanupTokens`.
   - **R1 low #4 (`scripts/recursive-cleanup-check.mjs:176`):** Preserve safe, path-free non-errno error messages (such as `safePath`'s `'Invalid repository-relative path'` or `'Expected a regular repository file'`) when scrubbing diagnostics instead of replacing every non-errno message with a generic string (while still scrubbing any absolute host path).
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-shared-read-cache-main-spec-guard-and-sast-hardening-01m9jegfkjg8k6krn5szq516ff/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero Aikido SAST findings on `readFile`/`readFileSync`.
- `scripts/check-candidate.mjs` MUST stay strictly `< 44,500 B` (target `< 43,500 B`, well below `49,500 B` cap), and `scripts/recursive-cleanup-check.mjs` well below `49,500 B` (currently `8,810 B`).
- Keep the single narrow exemption for the intentional async outer retry loop in `tests/agent-setup.test.mjs`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `scripts/AGENTS.md`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 82).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/check-candidate.mjs < 44,500 B`.
