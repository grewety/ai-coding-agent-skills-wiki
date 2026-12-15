---
title: Change Brief — Harden Check-Candidate SAST Exemption, Cleanup Diagnostics, and Retry Validation
type: brief
project: ai-coding-agent-skills
slug: check-candidate-sast-exemption-cleanup-and-diagnostic-precision
change_id: check-candidate-sast-exemption-cleanup-and-diagnostic-precision-01m9jgsq4b6vpkfayy83t60jc0
github_issue: 644
prs: "649, 650"
lane: shipped
status: shipped
stage: archive-pending
worktree_head: c2128a081057f0a68ba0aa003aced9dc7e9744ac
next_action: "PR #649 merged at c2128a08; awaiting Wave 83 batched archive PR"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: c2128a08
receipt_sha256: none
summary: "Replaced bypassable releaseHelper SAST exemption with exact-line scoping, restored regularRepositoryFile paths, hardened explicit filesystemReason allowlist + tagged read failures, and rejected unary/binary zero retry expressions"
---

# Change Brief: Harden Check-Candidate SAST Exemption, Cleanup Diagnostics, and Retry Validation

## Goal

Close all 6 Wave 82-B (`#638` / PR `#642`) R1 low advisories in `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, and `tests/check-candidate.test.mjs` while keeping `scripts/check-candidate.mjs < 44,500 B` and zero cold-worktree headroom alerts:

1. **Replace the bypassable `releaseHelper` lexical exemption (`scripts/check-candidate.mjs` — W82-B R1 low #1):**
   - Replace the ad-hoc `releaseHelper` pattern tied to `scripts/build-release-notes.mjs` with the existing `sinkExemptions` mechanism (or an exact line/span-scoped non-bypassable exemption) so a second `const readJson = (x) => readFileSync(x)` declaration in `scripts/build-release-notes.mjs` is ALWAYS caught by `script_sast_sinks` (with a unit test verifying the non-bypassable behavior).
2. **Restore repository-relative filename in `regularRepositoryFile` errors (`scripts/check-candidate.mjs` — W82-B R1 low #2):**
   - Restore the repository-relative path in `regularRepositoryFile` error messages (e.g., `Expected a regular repository file: ${relativePath}`) so all `read()` callers (`versions`, `static_contracts`, `archive_projection`, `matrix_parity`, `fixture_duration_parity`, `doc_test_paths`) retain diagnosable file paths on failure, while `filesystemReason` in `scripts/recursive-cleanup-check.mjs` safely strips/normalizes the path suffix when producing scrubbed cleanup diagnostics.
3. **Tighten `filesystemReason` allowlist and tagged read-result handling (`scripts/recursive-cleanup-check.mjs` — W82-B R1 lows #3 & #4):**
   - Replace the generic 160-character character-class allowlist in `filesystemReason` with an explicit allowlist of known path-free validation message prefixes/literals (matching `Invalid repository-relative path`, `Expected a regular repository file`, etc.) so arbitrary host-specific text without path separators (usernames, hostnames, bare quoted segments) cannot leak into diagnostics.
   - Replace `typeof source !== "string"` read-failure detection with a tagged result object (`{ ok: true, source }` / `{ ok: false, error }`) so an injected reader that rejects/throws a string value is reported as a read failure instead of being linted as source text (with a unit test covering string throws).
4. **Extend `hasValidRetries` / `needsCleanupTokens` unary & binary rejections (`scripts/recursive-cleanup-check.mjs` — W82-B R1 low #5):**
   - Reject unary keyword operators (`typeof`, `await`, `new`, `delete`) and zero/non-positive constant binary forms (such as `1 - 1`, `0 + 0`, `0 * 2`) in `maxRetries` validation, with unit tests in `tests/check-candidate.test.mjs`.
5. **Document & verify shared cache read boundaries cleanly (`scripts/check-candidate.mjs` — W82-B R1 low #6):**
   - Keep the shared per-run file-content read cache accurate and minimal (verifying zero redundant re-reads for overlapping paths across `recursive_cleanup_retries`, `script_static_scope`, `script_sast_sinks`, and `export_host_paths`, and ensuring `recursive_cleanup_retries` stays zero-alert on freshly created cold Windows worktrees).
6. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-sast-exemption-cleanup-and-diagnostic-precision-01m9jgsq4b6vpkfayy83t60jc0/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero Aikido SAST findings on `readFile`/`readFileSync`.
- `scripts/check-candidate.mjs` MUST stay strictly `< 44,500 B` (well below `49,500 B` cap), and `scripts/recursive-cleanup-check.mjs` well below `49,500 B`.
- Keep the single narrow exemption for the intentional async outer retry loop in `tests/agent-setup.test.mjs` and zero false positives across all current `scripts/*.mjs`.
- Preserve `main_spec_edits` non-archive guard behavior (allowing legitimate `openspec archive` commits).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 83).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/check-candidate.mjs < 44,500 B`.
