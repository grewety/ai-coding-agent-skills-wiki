---
title: Change Brief — Lint Added Root-Script SAST Sinks Locally and Polish Wave 109 Validator Edge Cases
type: brief
project: ai-coding-agent-skills
slug: root-script-sast-added-lines-and-w109-contract-polish
change_id: root-script-sast-added-lines-and-w109-contract-polish-01m9n18bdjckwq6ymscj4dr4cg
github_issue: 817
lane: shipped
status: shipped
stage: pr
prs: "820, 821"
worktree_head: d932036dc82fc7a034dd7277f8dcd039153b64df
next_action: "Rebased PR #820 onto b15d7cb2 (d932036d); running post-rebase gates, Opus 5.5 review, and CI watch"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/check-candidate-contracts.mjs, scripts/validate-openspec-metadata.mjs, tests/check-candidate.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 7e14a30519be85a8e100f103ffaeef291b272ca0
receipt_sha256: none
summary: Extended check-candidate script_sast_sinks to catch raw dynamic-path fs sinks on added/modified lines of exempt root scripts while preserving whole-file scanning on non-exempt scripts; closed W109-B R3 contract limit and readClosed error-path advisories
---

# Change Brief: Lint Added Root-Script SAST Sinks Locally & Polish Wave 109 Validator Edge Cases

## Goal

Eliminate the ~5m preventable Aikido SAST PR roundtrip observed in Wave 109-B (`PR #814`) and close the 3 concrete Wave 109-B Claude Opus 5.5 R3 advisories while staying 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 110-B (`delivery-lineage-guard-pure-split-and-eval-tests-01m9n18bfcfk78c9j5v20vzn7t`):

1. **Catch raw dynamic-path `fs` sinks on added/modified lines of root `scripts/*.mjs` locally in `scripts/check-candidate.mjs` (`script_sast_sinks`):**
   - In Wave 109-B, editing `decodeText(await readFile(...), relative)` in `scripts/validate-openspec-metadata.mjs` passed local `script_sast_sinks` (which only checked `callbacksOnly` on existing root scripts), then triggered 2 Aikido `Potential file inclusion attack via reading file` threads on GitHub PR #814.
   - Extend `script_sast_sinks` in `scripts/check-candidate.mjs` so **added/modified lines** in existing root `scripts/*.mjs` (not only brand-new root scripts or callbacks) fail locally when introducing/touching raw dynamic-path `fs` sinks (`readFile`, `readFileSync`, `writeFile`, `writeFileSync`, `open`, `openSync`, `createReadStream`), pointing to `readClosed`/`writeClosed`, while preserving the existing `build-release-notes.mjs` literal-path `readJson` exemption and passing on the clean `origin/main` inventory.
   - Add focused regression tests in `tests/check-candidate.test.mjs` verifying that an added/modified raw `readFile(dynamicPath)` line in an existing root script fails `script_sast_sinks` locally while `readClosed(dynamicPath)` passes.
2. **Close Wave 109-B R3 `checkAgentLimits` edge cases in `scripts/check-candidate-contracts.mjs`:**
   - Reject malformed comma-grouped numbers like `"warn at 46,0000 bytes"` (instead of backtracking to `46,000` and skipping `"0 bytes"`).
   - Compare scaled decimal byte thresholds robustly (integer-rounded / epsilon-safe comparison rather than brittle raw IEEE-754 float `!==`) so valid fractional forms like `0.046 megabytes` never depend on binary float representation.
   - Extract a single `reviewerSkillMaxChars = 5_500` constant inside `checkAgentLimits` instead of duplicating the `5,500` literal twice.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering `"Script runs warn at 46,0000 bytes."` (fails) and fractional decimal byte units.
3. **Qualify `readClosed` errors with `${relative}` in `scripts/validate-openspec-metadata.mjs`:**
   - Wrap `readClosed` calls in `scripts/validate-openspec-metadata.mjs` so non-`ENOENT` errors (e.g., symlink/oversized artifact errors) always include `${relative}` for actionable diagnostics, with a concise regression test in `tests/openspec-metadata.test.mjs`.

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/check-candidate-contracts.mjs`
3. `scripts/validate-openspec-metadata.mjs`
4. `tests/check-candidate.test.mjs`
5. `tests/openspec-metadata.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/root-script-sast-added-lines-and-w109-contract-polish-01m9n18bdjckwq6ymscj4dr4cg/`

## Hard Invariants

- Do NOT touch `skills/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/delivery tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/protected-finish.test.mjs`, `tests/delivery-preflight.test.mjs`) — 100% file-disjoint from Wave 110-B with zero `sharedCompanions`.
- Keep `scripts/check-candidate.mjs` (`37.8 KB`), `scripts/check-candidate-contracts.mjs` (`14.6 KB`), and `scripts/validate-openspec-metadata.mjs` well below `46,000 B` warn / `50,000 B` cap with uniform 2-space indentation.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
