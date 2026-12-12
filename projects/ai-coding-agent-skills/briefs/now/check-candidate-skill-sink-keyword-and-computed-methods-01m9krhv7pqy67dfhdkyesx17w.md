---
title: Change Brief — Cover Keyword-Named and Computed Skill Sink Methods in check-candidate
type: brief
project: ai-coding-agent-skills
slug: check-candidate-skill-sink-keyword-and-computed-methods
change_id: check-candidate-skill-sink-keyword-and-computed-methods-01m9krhv7pqy67dfhdkyesx17w
github_issue: "#742"
lane: now
status: active
stage: implementing
next_action: Driver W97-B implementing keyword-named and computed/string-literal skill sink method detection + fixtures
worktree_head: 41711e40a486be98b4bb4863376a839a6b5a24ec
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
---

# Change Brief: Cover Keyword-Named and Computed Skill Sink Methods in `check-candidate`

## Goal

Close all three Wave 96-B R1 Claude Opus 5.5 advisories (#1, #2, #3) on `scripts/recursive-cleanup-check.mjs` and `tests/check-candidate.test.mjs`:

1. **Distinguish keyword-named object/class methods from control-flow statements (`scripts/recursive-cleanup-check.mjs`):**
   - When `includeFunctions` is `true` in `scriptCallbackRanges`, allow method definitions whose name matches a JS keyword (such as `{ catch(file) { return readFileSync(file); } }` or `class Loader { if(file) { return readFileSync(file); } }`) when preceded by a property-position token (`{`, `,`, `}`, `;`, or method modifiers `async`/`static`/`get`/`set`/`*` after property position) inside an object or class body, while continuing to exclude real control-flow statements (`if (x) { ... }`, `for (...) { ... }`, `while (...) { ... }`, `switch (...) { ... }`, `catch (e) { ... }`, `with (...) { ... }`).
2. **Recognize computed and string-literal method keys (`scripts/recursive-cleanup-check.mjs`):**
   - When `includeFunctions` is `true`, also recognize shorthand object/class methods declared with computed keys (`["read"](file) { return readFileSync(file); }`, `[sym](file) { ... }`) or string-literal keys (`"read"(file) { return readFileSync(file); }`) followed by `(...) {` so packaged skill scripts cannot bypass the offline `script_sast_sinks` warning via computed or quoted method names.
3. **Pin full method-form fixture coverage (`tests/check-candidate.test.mjs`):**
   - Extend the packaged skill sink fixture test in `tests/check-candidate.test.mjs` to explicitly cover:
     (a) keyword-named object/class methods (`{ catch(file) { ... } }`, `class X { if(file) { ... } }`) emit warnings while real `if (x) { ... }` / `try { ... } catch (e) { ... }` control-flow blocks stay quiet,
     (b) computed-key (`["read"](file) { ... }`) and string-literal-key (`"read"(file) { ... }`) methods emit warnings, and
     (c) private (`#read(file) { ... }`) and generator (`*read(file) { ... }`) methods emit warnings.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-skill-sink-keyword-and-computed-methods-01m9krhv7pqy67dfhdkyesx17w/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/recursive-cleanup-check.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `check-candidate.mjs` check names, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass on this change with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/recursive-cleanup-check.mjs` well below `49,500 B`.
- Zero external npm dependencies; preserve the 75-file `tests/` inventory.
- Do NOT touch `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 97).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
