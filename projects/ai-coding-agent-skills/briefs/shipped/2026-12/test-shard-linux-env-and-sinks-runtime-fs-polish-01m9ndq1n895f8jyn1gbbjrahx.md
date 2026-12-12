---
title: Change Brief — Linux Shard Env Parity, Scoped Nested SAST Destructuring, and Suite-Hint Polish
type: brief
project: ai-coding-agent-skills
slug: test-shard-linux-env-and-sinks-runtime-fs-polish
change_id: test-shard-linux-env-and-sinks-runtime-fs-polish-01m9ndq1n895f8jyn1gbbjrahx
github_issue: 847
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "849, 851"
worktree_head: 55b43ea516774f80ed6fcd40d441771e4be4655d
next_action: Merged at 55b43ea5; awaiting W116-B for batched archive
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/check-candidate-sinks.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 55b43ea516774f80ed6fcd40d441771e4be4655d
receipt_sha256: none
summary: "Threaded childEnvironment into Linux parallel shards, broadened suiteHint (re-exports/dynamic imports + typo guard), and tracked runtime fs namespaces + scoped nested destructuring in check-candidate-sinks (#847, PR #849, Archive #851)"
---

# Change Brief: Linux Shard Env Parity, Scoped Nested SAST Destructuring & Suite-Hint Polish

## Goal

Close all four Wave 115-A Claude Opus 5.5 R1 low advisories while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 116-B (`openspec-delivery-remaining-34kb-pure-helper-split-01m9ndq1qea8kjfjhz7t96h2m4`):

1. **Apply `childEnvironment` consistently across Linux parallel shards in `tests/test-shards.mjs`:**
   - Thread `childEnvironment` into the Linux parallel-shard worker invocation (`tests/test-shards.mjs:457`, matching `runNativeFixtures`), so `runTestFiles(..., { childEnvironment })` behaves identically on Linux, macOS, and Windows.
   - Add a focused unit test in `tests/test-shard.test.mjs` verifying `childEnvironment` threading consistency.
2. **Optimize and broaden `suiteHint` in `scripts/test-shard.mjs`:**
   - Avoid scanning every registered test suite via `readClosed` on obvious non-test typos (for example, restrict suite-import scanning to paths that look like `tests/...` files or exist under `tests/`), while extending the import specifier matcher to detect re-exports (`export ... from "./..."`) and dynamic `import("./...")` in addition to static `import ... from "./..."`.
   - Add focused deterministic tests in `tests/test-shard.test.mjs` covering (a) re-export / dynamic `import()` helper discovery and (b) non-`tests/` typo rejection producing a clean error without unnecessary covering-suite hints.
3. **Close both Wave 115-A R1 lexical-scope advisories in `scripts/check-candidate-sinks.mjs`:**
   - **Track runtime `fs` namespace bindings:** Record `namespaces.add(local)` for `const fs = await import("node:fs")` / `const fs = require("node:fs")` (and `node:fs/promises`) so `const fs = await import("node:fs"); const { open: o } = fs; o(dynamic);` and `const fs = require("fs"); const { writeFile: w } = fs; w(dynamic);` are detected again without matching unrelated local variables named `fs`.
   - **Restrict nested destructuring recursion to `promises` / `default` keys:** Limit nested object-pattern recursion in `collectDestructuredSinks` to `promises` / `default` sub-objects so unrelated nested properties like `const { constants: { open: o } } = fs;` do not false-positive as FS sinks.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering (a) `const fs = await import("node:fs"); const { open: o } = fs; o(dynamic);` and `const fs = require("fs"); const { writeFile: w } = fs; w(dynamic);` failing `script_sast_sinks` on added lines, (b) `const { constants: { open: o } } = fs; o(dynamic);` NOT false-positiving, (c) `const { promises: { writeFile: w } } = fs; w(dynamic);` still failing, and (d) clean `origin/main` baseline staying at `0` failures.

## Scope

1. `scripts/test-shard.mjs` (`< 32,000 B`)
2. `scripts/check-candidate-sinks.mjs` (`< 16,000 B`)
3. `tests/test-shards.mjs`
4. `tests/test-shard.test.mjs`
5. `tests/check-candidate.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/test-shard-linux-env-and-sinks-runtime-fs-polish-01m9ndq1n895f8jyn1gbbjrahx/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 116-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/delivery tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/openspec-delivery.test.mjs`, `tests/change-guard.test.mjs`, `tests/evidence-retention.test.mjs`, `tests/protected-finish.test.mjs`, `tests/delivery-*.test.mjs`).
- Keep `scripts/test-shard.mjs` `< 32,000 B` and `scripts/check-candidate-sinks.mjs` `< 16,000 B` with uniform 2-space indentation, cycle-free top-of-file ESM imports, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, and `0` `headroomAlerts`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
