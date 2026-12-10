---
title: Change Brief — Add Candidate Static Scope Lint and Enforce Wiki Script Byte Caps
type: brief
project: ai-coding-agent-skills
slug: candidate-static-scope-lint-and-script-cap-gate
change_id: candidate-static-scope-lint-and-script-cap-gate-01m9gc64syeh83r3y0gy0v48kg
github_issue: 518
prs: "519, 521"
lane: shipped
status: shipped
stage: awaiting-archive
next_action: "Merged PR #519 at 40df9545; awaiting PR #520 merge for batched Wave 63 archive"
worktree_head: 40df9545a93fd0760d512a02c1cf667f35c0dfc2
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, tests/check-candidate.test.mjs, tests/well-known-skills.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 40df9545a93fd0760d512a02c1cf667f35c0dfc2
receipt_sha256: none
summary: Add Candidate Static Scope Lint and Enforce Wiki Script Byte Caps
---

# Change Brief: Add Candidate Static Scope Lint and Enforce Wiki Script Byte Caps

## Goal

Eliminate two preventable Wave 62 rework gaps locally in `<1s` before pushing a PR or running hosted CI:

1. **Add a fast (`<1s`) static undefined-identifier / module-scope check (`script_static_scope`) to `scripts/check-candidate.mjs`:**
   - During Wave 62 PR #516, extracting `evidenceOption` out of `wiki.mjs` into `wiki-help.mjs` left a dangling `evidenceOption` reference at `wiki.mjs:247` that passed `check:candidate` (`ok: true`) and failed 4 tests in `tests/delivery-operations-supervisor.test.mjs` on CI (`+6m` roundtrip).
   - Parse every `.mjs` script under `skills/**/scripts/` (using deterministic zero-dependency JS lexing/AST or Node's built-in syntax/scope analysis—no external npm dependencies) and verify that every non-property free identifier referenced in function/block bodies resolves to a declared binding (`import`, `const`/`let`/`var`, `function`, `class`, parameter, `catch` binding, destructured binding) or an allowlisted Node/ECMAScript global (`Buffer`, `URL`, `TextDecoder`, `process`, `console`, `Math`, `JSON`, `Set`, `Map`, `Promise`, `Error`, `RegExp`, `Object`, `Array`, `Number`, `String`, `Boolean`, `Date`, `BigInt`, `Intl`, `Symbol`, `Reflect`, `Proxy`, `AbortController`, `AbortSignal`, `setTimeout`, `clearTimeout`, `setInterval`, `clearInterval`, `queueMicrotask`, `structuredClone`, `fetch`, `globalThis`, `undefined`, `NaN`, `Infinity`, `isFinite`, `isNaN`, `parseInt`, `parseFloat`, `encodeURI`, `decodeURI`, `encodeURIComponent`, `decodeURIComponent`, `atob`, `btoa`, `crypto`, `performance`, `TextEncoder`, `Uint8Array`, `DataView`, `ArrayBuffer`, `TypeError`, `RangeError`, `SyntaxError`, `ReferenceError`, `URIError`, `EvalError`, `AggregateError`).
   - Fail `check:candidate` immediately with file, line, and identifier name when any unimported/undeclared free identifier is detected, and add positive + negative regression tests (including a synthetic `evidenceOption is not defined` case) in `tests/check-candidate.test.mjs`.
2. **Enforce the documented `wiki-delivery-sync` script byte caps in `tests/well-known-skills.test.mjs`:**
   - Wave 62 Claude Opus 5.5 R1 review flagged that `AGENTS.md` promises `wiki.mjs <= 37,500 B` and every other `wiki-delivery-sync` script `<= 38,500 B`, whereas `tests/well-known-skills.test.mjs` still asserted only `41,500 B`.
   - Tighten `tests/well-known-skills.test.mjs` to enforce `wiki.mjs <= 37,500 B` and every other `wiki-delivery-sync` script `<= 38,500 B` (matching `AGENTS.md` and preventing silent headroom regression).
3. **Author OpenSpec artifacts (`scope_specs: none`)** under `openspec/changes/candidate-static-scope-lint-and-script-cap-gate-01m9gc64syeh83r3y0gy0v48kg/`.

## Scope

1. Add `script_static_scope` check to `scripts/check-candidate.mjs` (keeping `scripts/check-candidate.mjs` well below `49,500 B`—extract pure helper if needed, keeping zero new `tests/*.test.mjs` files).
2. Add positive/negative regression coverage in `tests/check-candidate.test.mjs`.
3. Tighten `wiki-delivery-sync` script byte-cap assertions in `tests/well-known-skills.test.mjs`.
4. Author OpenSpec artifacts under `openspec/changes/candidate-static-scope-lint-and-script-cap-gate-01m9gc64syeh83r3y0gy0v48kg/`.

## Hard Invariants

- Zero external npm dependencies added (`package.json` / `package-lock.json` untouched).
- Do NOT touch `skills/**` or `openspec/specs/**` (100% disjoint from sibling `#358` `record-io-sast-audit-and-containment-verification`).
- Do NOT create a new `tests/*.test.mjs` file (preserve the 75-file calibrated `scripts/shard-weights.json` inventory).
- `script_static_scope` MUST pass cleanly with zero false positives across all existing scripts in `skills/**/scripts/*.mjs` in `< 500ms`.

## Non-Goals

- Changing `.github/workflows/ci.yml` or macOS shard count (owned by `macos-ci-two-shard-queue-relief-01m9gc64vzbdev1n27c3s91pf5`).
- Modifying any skill scripts under `skills/**`.

## Done Looks Like

- `node scripts/check-candidate.mjs --base origin/main --json` includes `"name": "script_static_scope", "status": "passed"` (`< 500ms`), and rejects a synthetic undeclared identifier with exact path/line/name in `tests/check-candidate.test.mjs`.
- `tests/well-known-skills.test.mjs` enforces `wiki.mjs <= 37,500 B` and other `wiki-delivery-sync` scripts `<= 38,500 B`.
- `node --test tests/check-candidate.test.mjs tests/well-known-skills.test.mjs tests/test-shard.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
