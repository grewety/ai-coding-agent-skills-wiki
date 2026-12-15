---
title: Change Brief — Guard Skill Dynamic FS Sinks and Reviewer Python Fixtures in check-candidate
type: brief
project: ai-coding-agent-skills
slug: check-candidate-skill-sinks-and-py-fixture-coverage
change_id: check-candidate-skill-sinks-and-py-fixture-coverage-01m9kk63npag2amgfg66twtx27
github_issue: 729
lane: shipped
status: shipped
stage: shipped
prs: "732, 734"
next_action: "Shipped via PR #732 (84c55c8d) and batched Archive PR #734 (ae0b5977)"
worktree_head: ae0b59770733574dbc2df640bebecde4711ca089
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 84c55c8d15f0afe889bcbeb9706736ec644f1e11
receipt_sha256: none
summary: "Guarded newly added dynamic-path fs wrappers in changed skills/**/scripts/*.mjs and added bounded-worker.py fixture coverage"
---

# Change Brief: Guard Skill Dynamic FS Sinks and Reviewer Python Fixtures in `check-candidate`

## Goal

Eliminate preventable Aikido SAST PR-thread roundtrips on packaged skill scripts (Wave 94 PR #725 spent 4m+ CI and required an operator security-disposition card after extracting new dynamic-path `readFileSync`/`writeFile` wrappers inside `skills/**/scripts/*.mjs`; consolidates raw observations `wave-security-finding-01m9h6cj00gz155na2vpe8q9y4` and `wave-cli-error-01m9h6cj00jr0kq768phtegk15`) and close Wave 94-B R1 Claude Opus 5.5 advisory #1:

1. **Warn/guard against newly introduced dynamic-path `fs` callback wrappers in changed skill scripts (`scripts/check-candidate.mjs`):**
   - Extend `checkScriptSinks` so that in addition to checking root `scripts/*.mjs`, it inspects **added lines** in changed `skills/**/scripts/*.mjs` files (relative to `base`) and emits a warning (or clear diagnostic without false-positiving on existing unmodified `main` lines) whenever a PR adds a new top-level/helper function passing a parameter directly into `readFileSync`, `readFile`, `writeFileSync`, `writeFile`, `open`, `openSync`, or `createReadStream`—catching Aikido's `detect-non-literal-fs-filename` pattern locally in `< 100ms` before push.
   - Ensure current `main` (and diffs that do not introduce new dynamic-path `fs` wrappers) produces `0` failures and `0` warnings.
2. **Add deterministic unit coverage (`tests/check-candidate.test.mjs`):**
   - Add a fixture-only unit test verifying that adding a new dynamic-path `readFileSync(file)` / `writeFile(file, value)` helper in a changed `skills/**/scripts/*.mjs` file triggers the new `script_sast_sinks` diagnostic while unmodified pre-existing lines do not.
   - Add a second packaged reviewer `.py` fixture (e.g., `bounded-worker.py`) alongside `review-direct-supervisor.py` in the `checkByteCaps` fixture test (closing Wave 94-B R1 Claude advisory #1).
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-skill-sinks-and-py-fixture-coverage-01m9kk63npag2amgfg66twtx27/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `check-candidate.mjs` check names, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass on this change with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/check-candidate.mjs` well below `49,500 B`.
- Zero external npm dependencies; preserve the 75-file `tests/` inventory.
- Do NOT touch `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 95).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
