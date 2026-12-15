---
title: Change Brief — Tighten Skill Sink Method Detection and Remediation Hints in check-candidate
type: brief
project: ai-coding-agent-skills
slug: check-candidate-skill-sinks-precision-and-hints
change_id: check-candidate-skill-sinks-precision-and-hints-01m9kneqsstnhrjye1vc1p66et
github_issue: 736
lane: shipped
status: shipped
stage: merged
prs: "738, 740"
next_action: "PR #738 merged at 89657a41; awaiting W96-A and W96-C for batched archive"
worktree_head: 89657a41850fac5b1f614e451aec0d985416a261
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 89657a41850fac5b1f614e451aec0d985416a261
receipt_sha256: none
summary: "Recognized shorthand object/class methods in scriptCallbackRanges, routed packaged skill lstat/size guards through warn, emitted package-appropriate remediation hints, and added fixture coverage in tests/check-candidate.test.mjs (Issue #736, PR #738 at 89657a41, Archive PR #740 at 41711e40)"
---

# Change Brief: Tighten Skill Sink Method Detection and Remediation Hints in `check-candidate`

## Goal

Close Wave 95-B R1 Claude Opus 5.5 advisories #1, #3, and #4 on `scripts/check-candidate.mjs` and `scripts/recursive-cleanup-check.mjs`:

1. **Recognize shorthand object and class methods in `scriptCallbackRanges` (`scripts/recursive-cleanup-check.mjs`):**
   - When `includeFunctions` is `true`, also recognize shorthand object/class method syntax (such as `{ read(file) { return readFileSync(file); } }` and `class Loader { read(file) { ... } }`, while excluding control-flow keywords like `if`/`for`/`while`/`switch`/`catch`) so packaged skill scripts cannot bypass the offline `script_sast_sinks` warning via method shorthand.
2. **Keep packaged skill script lstat/regular-file/size guards warning-only (`scripts/check-candidate.mjs`):**
   - Route `lstat`/regular-file/size guards for changed `skills/**/scripts/*.mjs` through `warn` (leaving root `scripts/*.mjs` hard-failing through `fail`) so the packaged-skill addition remains strictly warning-only as specified without creating unexpected hard-fail paths.
3. **Emit package-appropriate remediation wording for packaged skill script warnings (`scripts/check-candidate.mjs`):**
   - Tailor the warning text for `skills/**/scripts/*.mjs` so it advises avoiding newly added dynamic-path filesystem wrapper lines (or using the skill package's own validated path/file helper) rather than referencing root-only `readClosed/writeClosed` helpers that a skill package may not ship.
4. **Add deterministic fixture unit coverage (`tests/check-candidate.test.mjs`):**
   - Add fixture tests verifying: (a) shorthand object/class methods in changed `skills/**/scripts/*.mjs` trigger the `script_sast_sinks` warning, (b) packaged-skill warning text uses the package-appropriate guidance rather than root-only `readClosed/writeClosed`, and (c) oversized or non-regular packaged skill script diagnostics emit warnings rather than hard failures in `checkScriptSinks`.
5. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-skill-sinks-precision-and-hints-01m9kneqsstnhrjye1vc1p66et/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `check-candidate.mjs` check names, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass on this change with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/check-candidate.mjs` and `scripts/recursive-cleanup-check.mjs` well below `49,500 B`.
- Zero external npm dependencies; preserve the 75-file `tests/` inventory.
- Do NOT touch `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 96).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
