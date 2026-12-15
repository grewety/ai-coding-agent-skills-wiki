---
title: Change Brief — Direct runTestFiles Linux Branch DI Test and Closure/Loop Scoped Runtime FS Tracking
type: brief
project: ai-coding-agent-skills
slug: test-shard-run-di-and-sinks-closure-for-scope-polish
change_id: test-shard-run-di-and-sinks-closure-for-scope-polish-01m9nh0je5yync46chta5ga83s
github_issue: 857
lane: shipped
status: shipped
stage: pr-checks
prs: "860, 861"
next_action: "Watching PR #860 CI and Aikido checks"
worktree_head: 927da494be161f165089507d896953092c52e024
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/check-candidate-sinks.mjs, tests/check-candidate.test.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 86d0c183dd22195ff983da2a267de248de27ba0e
receipt_sha256: none
summary: "Fixed closure TDZ and loop/catch sink scoping in check-candidate-sinks.mjs (15,961 B) and added cross-platform runTestFiles Linux DI tests (#857, PR #860, Archive #861)"
---

# Change Brief: Direct `runTestFiles` Linux Branch DI Test & Closure/Loop Scoped Runtime FS Tracking

## Goal

Close all three Wave 117-A Claude Opus 5.5 R1 low advisories while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 118-B (`air-top4-33kb-pure-helper-split-01m9nh0jg3sz32fv6s9rp7p3a1`):

1. **Skip TDZ blocking across function boundaries in `scripts/check-candidate-sinks.mjs:48` (`< 16,000 B`):**
   - When `lookup()` checks declaration order for a runtime `fs` binding, apply the pre-declaration TDZ check only within straight-line same-function execution — skip the TDZ exclusion when a function scope sits between the use and the declaring outer scope so closures referencing a module-level or outer-scope `const fs = require("node:fs")` declared later in the file (for example `function b(p) { const { writeFile: w } = fs; w(p); } const fs = require("node:fs");`) are still flagged on added lines, while straight-line pre-declaration uses in the same function/block continue not to false-positive.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering both the closure-after-later-outer-declaration true positive and same-scope straight-line pre-declaration non-false-positive.
2. **Scope `for (...)` head declarations and `catch (x)` parameters in `scripts/check-candidate-sinks.mjs:105` (`< 16,000 B`):**
   - Bind `for (const/let x of/in ...)` / `for (let x = ...; ...; ...)` loop-head declarations and `catch (x)` parameters to the loop/`catch` body scope instead of leaking them into the enclosing block, so `const fs = require("fs"); for (const fs of list) {} const { open: o } = fs; o(p);` and `const fs = require("fs"); try {} catch (fs) {} const { open: o } = fs; o(p);` remain detected after the loop/`catch` exits while shadowed uses inside the loop/`catch` body stay ignored.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering `for (const fs of ...)` and `catch (fs)` shadowing isolation plus clean `origin/main` baseline (`0` failures).
3. **Directly verify `runTestFiles` Linux parallel-branch wiring via DI seam (`tests/test-shards.mjs`, `tests/test-shard.test.mjs:892`):**
   - Add a clean optional DI seam (for example optional `platform`, `parallelism`, and/or `runWorkers` overrides on `runTestFiles`) so `tests/test-shard.test.mjs` directly exercises `runTestFiles`' Linux parallel branch on Windows, macOS, and Linux and asserts that `runTestFiles` routes through `runFixtureWorkers` with the caller's `childEnvironment` (and negative check when `serial: true` or non-Linux fallback applies).

## Scope

1. `scripts/check-candidate-sinks.mjs` (`< 16,000 B`)
2. `tests/check-candidate.test.mjs`
3. `tests/test-shards.mjs`
4. `tests/test-shard.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/test-shard-run-di-and-sinks-closure-for-scope-polish-01m9nh0je5yync46chta5ga83s/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 118-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/autonomous-implementation-review tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/skills.test.mjs`, `tests/openspec-orchestration-core.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/review-*.test.mjs`, `tests/worker-*.test.mjs`, `tests/implementer-*.test.mjs`).
- Keep `scripts/check-candidate-sinks.mjs` `< 16,000 B` with uniform 2-space indentation, cycle-free top-of-file ESM imports, zero added dynamic-path FS/process sinks, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, and `0` `headroomAlerts`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
