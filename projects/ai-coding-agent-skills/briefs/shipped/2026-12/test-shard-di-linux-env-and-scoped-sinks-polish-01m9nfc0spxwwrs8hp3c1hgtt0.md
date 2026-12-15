---
title: Change Brief — Cross-Platform Linux Shard DI Test, Template-Literal Suite Hints, and Scoped Runtime FS Tracking
type: brief
project: ai-coding-agent-skills
slug: test-shard-di-linux-env-and-scoped-sinks-polish
change_id: test-shard-di-linux-env-and-scoped-sinks-polish-01m9nfc0spxwwrs8hp3c1hgtt0
github_issue: 852
lane: shipped
status: shipped
stage: merged
prs: "854, 856"
worktree_head: 5c68d5deeaf9e4d566481688670c4a346d325869
next_action: "PR #854 merged at 5c68d5de; awaiting W117-B merge for batched archive PR"
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/check-candidate-sinks.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 5c68d5deeaf9e4d566481688670c4a346d325869
receipt_sha256: none
summary: "Added cross-platform Linux shard DI helper test, template-literal dynamic import hints in test-shard.mjs, and scope-aware runtime fs tracking in check-candidate-sinks.mjs (PR #854, Archive PR #856)"
---

# Change Brief: Cross-Platform Linux Shard DI Test, Template-Literal Suite Hints & Scoped Runtime FS Tracking

## Goal

Close all three Wave 116-A Claude Opus 5.5 R1 low advisories while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 117-B (`delivery-operations-remaining-34kb-pure-helper-split-01m9nfc0vqfw1x5kmfxbwbd77t`):

1. **Replace brittle source-text regex test for Linux parallel-shard `childEnvironment` wiring (`tests/test-shards.mjs`, `tests/test-shard.test.mjs`):**
   - Extract or expose a clean testable helper (or optional runner/platform DI seam) in `tests/test-shards.mjs` so the Linux parallel-shard worker environment construction (`childEnvironment(isolatedRunnerEnvironment())`) is directly verified at runtime across Windows, macOS, and Linux instead of relying on a `runTestFiles.toString()` regex match in `tests/test-shard.test.mjs:891`.
   - Update `tests/test-shard.test.mjs` to exercise the real helper/DI seam (positive + negative cases, verifying `childEnvironment` is applied to both native and Linux parallel worker paths without fragile source-text regexes).
2. **Support template-literal dynamic imports in `scripts/test-shard.mjs` `referencesHelper` (`< 32,000 B`):**
   - Extend `referencesHelper` in `scripts/test-shard.mjs` to match plain static template-literal specifiers (`import(\`./helper.mjs\`)` without `${...}` interpolation) in addition to single/double-quoted static imports, re-exports, and dynamic imports.
   - Add a focused deterministic test in `tests/test-shard.test.mjs` verifying template-literal dynamic import discovery (and verifying interpolated template expressions are ignored cleanly).
3. **Scope runtime `fs` namespace tracking by declaration block / scope in `scripts/check-candidate-sinks.mjs` (`< 16,000 B`):**
   - Avoid polluting a file-wide namespace set when a function-local `const fs = require("node:fs")` or `const fs = await import("node:fs")` is declared inside one block/function while another unrelated function declares `const fs = customObj; const { open: localOpen } = fs; localOpen(dynamic);` (or uses `fs` before its later declaration). Track runtime `fs` namespace bindings with scope/declaration awareness (matching brace depth / block range) so sibling functions with unrelated `fs` locals do not false-positive while true runtime `fs` namespace destructurings (`await import("node:fs")`, `require("fs")`, `node:fs/promises`) remain detected.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering:
     - (a) same-scope `const fs = await import("node:fs"); const { open: o } = fs; o(dynamic);` and `const fs = require("fs"); const { writeFile: w } = fs; w(dynamic);` still failing `script_sast_sinks`,
     - (b) sibling-function isolation (`function a() { const fs = require("node:fs"); } function b() { const fs = customObj; const { open: o } = fs; o(dynamic); }`) NOT false-positiving, and
     - (c) clean `origin/main` baseline staying at `0` failures.

## Scope

1. `scripts/test-shard.mjs` (`< 32,000 B`)
2. `scripts/check-candidate-sinks.mjs` (`< 16,000 B`)
3. `tests/test-shards.mjs`
4. `tests/test-shard.test.mjs`
5. `tests/check-candidate.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/test-shard-di-linux-env-and-scoped-sinks-polish-01m9nfc0spxwwrs8hp3c1hgtt0/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 117-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/delivery-operations tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/delivery-operations*.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/wiki-bootstrap-installers.test.mjs`).
- Keep `scripts/test-shard.mjs` `< 32,000 B` and `scripts/check-candidate-sinks.mjs` `< 16,000 B` with uniform 2-space indentation, cycle-free top-of-file ESM imports, zero added dynamic-path FS/process sinks, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, and `0` `headroomAlerts`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
