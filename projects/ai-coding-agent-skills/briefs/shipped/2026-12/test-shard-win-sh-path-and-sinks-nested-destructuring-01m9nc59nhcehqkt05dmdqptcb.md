---
title: Change Brief — Auto-Resolve Windows Git sh.exe in test-shard and Close Nested SAST Destructuring
type: brief
project: ai-coding-agent-skills
slug: test-shard-win-sh-path-and-sinks-nested-destructuring
change_id: test-shard-win-sh-path-and-sinks-nested-destructuring-01m9nc59nhcehqkt05dmdqptcb
github_issue: 842
lane: shipped
status: shipped
stage: merged
prs: "844, 846"
worktree_head: 377bf3558737d4c570f709c1717fdb0d59edcdea
next_action: "PR #844 merged at 377bf355; awaiting batched archive after W115-B merges"
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/check-candidate-sinks.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 377bf355
receipt_sha256: none
summary: "Auto-resolved Git usr/bin sh.exe on Windows test-shard child PATH with covering-suite hints for helper files and added nested destructuring & imported-namespace scoping in check-candidate-sinks (#842, PR #844, Archive #846)"
---

# Change Brief: Auto-Resolve Windows Git `sh.exe` in `test-shard` & Close Nested SAST Destructuring

## Goal

Eliminate Wave 114-B's ~3–4m Windows test-shard rerun friction and close Wave 114-A Claude Opus 5.5 R1's nested-destructuring / binding-scope advisory while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 115-B (`reviewer-top-scripts-pure-helper-split-01m9nc59qswb07ewa39ve9d9tg`):

1. **Auto-resolve Git's `usr/bin` (`sh.exe`) on Windows & report covering suites for helper files in `scripts/test-shard.mjs`:**
   - **Windows `sh.exe` PATH resolution:** In Wave 114-B (`#838`), running `node scripts/test-shard.mjs --files ...` on Windows failed fixtures expecting `sh.exe` until the Driver manually added Git's `usr/bin` directory to `PATH` and reran the entire targeted shard (~3–4m wasted). When running on `win32` and `sh.exe` is not already resolvable on `PATH`, inspect standard Git-for-Windows locations relative to resolved `git.exe` (e.g., `<git-root>/usr/bin`) and append it to the spawned Node test child `PATH` automatically (without mutating unrelated env or breaking non-Windows hosts).
   - **Actionable helper-module hint for `--files`:** When `--files` includes a non-standalone helper file under `tests/` (for example `tests/delivery-operations-wave-train.mjs` or `tests/wiki-issue-intake.mjs`), keep strict rejection of unregistered non-test files while including an actionable message listing the registered `.test.mjs` suite(s) that import it (when discoverable) so Drivers do not spend extra commands grepping for the covering suites.
   - Add focused deterministic unit tests in `tests/test-shard.test.mjs` covering both behaviors (Windows `sh.exe` PATH helper positive/negative cases and helper-file hint output).
2. **Close Wave 114-A Opus 5.5 R1 nested-destructuring & namespace-scope advisory in `scripts/check-candidate-sinks.mjs`:**
   - Extend `collectDestructuredSinks` to handle nested destructuring patterns such as `const { promises: { writeFile: w, open: o } } = fs;` and restrict destructuring RHS namespace matching to verified `node:fs` / `node:fs/promises` imported namespaces (rather than matching any unrelated local variable named `fs`).
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering (a) nested destructuring (`const { promises: { writeFile: w } } = fs; w(dynamic);`) failing `script_sast_sinks` on added lines, (b) unrelated local `const fs = customObj; const { open: localOpen } = fs;` not false-positiving via destructured-namespace tracking, and (c) clean `origin/main` baseline staying at `0` failures.

## Scope

1. `scripts/test-shard.mjs` (`< 32,000 B`)
2. `scripts/check-candidate-sinks.mjs` (`< 16,000 B`)
3. `tests/test-shard.test.mjs`
4. `tests/check-candidate.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/test-shard-win-sh-path-and-sinks-nested-destructuring-01m9nc59nhcehqkt05dmdqptcb/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 115-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/reviewer tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/review-*.test.mjs`).
- Keep `scripts/test-shard.mjs` `< 32,000 B` and `scripts/check-candidate-sinks.mjs` `< 16,000 B` with uniform 2-space indentation, cycle-free top-of-file ESM imports, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, and `0` `headroomAlerts`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
