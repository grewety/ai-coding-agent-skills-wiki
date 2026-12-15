---
title: Change Brief — Split Top 2 Root >33.0 KB Scripts (install-local-skills & worktree-lifecycle) Below 32.0 KB
type: brief
project: ai-coding-agent-skills
slug: root-scripts-top2-33kb-pure-helper-split
change_id: root-scripts-top2-33kb-pure-helper-split-01m9nmnxag2jgnekqsg6rwtjh3
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/867
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "869, 871"
worktree_head: edd99a5a2184abad89a01c61fec40337057eea67
next_action: "Merged at edd99a5a; waiting for PR #870 before batched archive"
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/install-local-skills.mjs, scripts/install-local-skills-helpers.mjs, scripts/worktree-lifecycle.mjs, scripts/worktree-lifecycle-helpers.mjs, tests/local-profile-installation.test.mjs, tests/worktree-lifecycle.test.mjs, tests/openspec-delivery.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: edd99a5a2184abad89a01c61fec40337057eea67
receipt_sha256: none
summary: "Split Top 2 Root >33.0 KB Scripts (install-local-skills & worktree-lifecycle) Below 32.0 KB"
---

# Change Brief: Split Top 2 Root `>33.0 KB` Scripts (`install-local-skills` & `worktree-lifecycle`) Below 32.0 KB

## Goal

Eliminate the **only two root `scripts/*.mjs` files above `33.0 KB`** (`scripts/install-local-skills.mjs` at `33,663 B`, currently #1 largest `.mjs` script in the entire repository, and `scripts/worktree-lifecycle.mjs` at `33,086 B`) by dropping both comfortably below `32,000 B` (`> 1,000 B` headroom below `33,000 B`) with **ZERO added FS/process sinks in the PR diff**, while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 120-B (`air-remaining-5-33kb-pure-helper-split-01m9nmnxchz8jr2qx1ae07qzv5`):

1. **Extract cohesive PURE (non-FS) helpers from `scripts/install-local-skills.mjs` (`33,663 B -> < 32,000 B`) into `scripts/install-local-skills-helpers.mjs` (`< 16,000 B`):**
   - Extract cohesive pure argument parsing, target/profile normalization, inventory/manifest formatting, and validation helpers verbatim (no unrequested semantic or regex rewrites inside moved code) into `scripts/install-local-skills-helpers.mjs`.
   - Preserve exact CLI behavior, exit codes, output formatting, and every exported symbol from `scripts/install-local-skills.mjs` (re-exporting any previously exported helper so callers see exact `assert.strictEqual` identity).
2. **Extract cohesive PURE (non-FS) helpers from `scripts/worktree-lifecycle.mjs` (`33,086 B -> < 32,000 B`) into `scripts/worktree-lifecycle-helpers.mjs` (`< 16,000 B`):**
   - Extract cohesive pure CLI option parsing, hook-config schema validation, path/branch normalization, and JSON result formatting helpers verbatim into `scripts/worktree-lifecycle-helpers.mjs`.
   - Preserve exact CLI behavior, exit codes, and every exported symbol from `scripts/worktree-lifecycle.mjs` (re-exporting any previously exported helper with exact `assert.strictEqual` identity).
3. **Add direct unit tests (positive + negative/rejection paths + export identity):**
   - Add concise direct unit tests in `tests/local-profile-installation.test.mjs` and `tests/worktree-lifecycle.test.mjs` covering all extracted pure helpers with rich non-undefined positive AND targeted negative/rejection fixtures, plus exact export/re-export identity (`assert.strictEqual`) wherever a helper is re-exported from the original module.

## Scope

1. `scripts/install-local-skills.mjs` (`< 32,000 B`) and `scripts/install-local-skills-helpers.mjs` (`< 16,000 B`)
2. `scripts/worktree-lifecycle.mjs` (`< 32,000 B`) and `scripts/worktree-lifecycle-helpers.mjs` (`< 16,000 B`)
3. `tests/local-profile-installation.test.mjs` and `tests/worktree-lifecycle.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/root-scripts-top2-33kb-pure-helper-split-01m9nmnxag2jgnekqsg6rwtjh3/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 120-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/AIR/delivery tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/review-*.test.mjs`, `tests/openspec-orchestration-core.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/implementer-*.test.mjs`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` / `mkdir(` / `unlink(` / `rm(` / `spawn(` / `exec` FS or process sinks** anywhere in `git diff origin/main -- scripts/` (do NOT reorder unrelated existing `node:fs`/`node:child_process` imports into added diff lines).
- Uniform 2-space indentation, cycle-free top-of-file ESM imports, both source scripts `< 32,000 B`, both helper modules `< 16,000 B`, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, and `0` `headroomAlerts`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/local-profile-installation.test.mjs,tests/worktree-lifecycle.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
