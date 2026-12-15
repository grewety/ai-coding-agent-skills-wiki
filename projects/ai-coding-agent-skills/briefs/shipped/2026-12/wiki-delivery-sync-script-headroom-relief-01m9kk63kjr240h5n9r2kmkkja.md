---
title: Change Brief — Relieve wiki-delivery-sync Script Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-script-headroom-relief
change_id: wiki-delivery-sync-script-headroom-relief-01m9kk63kjr240h5n9r2kmkkja
github_issue: 728
lane: shipped
status: shipped
stage: shipped
prs: "733, 734"
next_action: "Shipped via PR #733 (4b947ac2) and batched Archive PR #734 (ae0b5977)"
worktree_head: ae0b59770733574dbc2df640bebecde4711ca089
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations.test.mjs, tests/documentation.test.mjs, tests/release-notes.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 4b947ac2908513282637d6dc3c7f9eeb7605ff7d
receipt_sha256: none
summary: "Relieved wiki.mjs (35,896 B), wiki-overlap.mjs (36,948 B), and wiki-env-probe.mjs (34,027 B) headroom; bumped wiki-delivery-sync 1.16.5 / delivery-operations 1.23.6"
---

# Change Brief: Relieve `wiki-delivery-sync` Script Byte Headroom

## Goal

Eliminate acute byte-cap headroom pressure on the three tightest `wiki-delivery-sync` scripts currently sitting at `98.6%–98.8%` of their `AGENTS.md` line 93 ceilings (enforced offline by `check-candidate`):

1. **Relieve `wiki.mjs` (`37,063 B -> < 36,000 B`, only `437 B` left under `37,500 B` cap):**
   - Consolidate repetitive CLI parsing, validation, and output formatting boilerplate inside `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs` without altering any subcommand, flag, JSON output schema, or exit code so its byte size drops strictly `< 36,000 B`.
2. **Relieve `wiki-overlap.mjs` (`38,021 B -> < 37,000 B`, only `479 B` left under `38,500 B` cap):**
   - Tighten redundant helper/formatting boilerplate inside `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs` without altering any overlap/planning/companion diagnostic contract so its byte size drops strictly `< 37,000 B`.
3. **Relieve `wiki-env-probe.mjs` (`37,951 B -> < 37,000 B`, only `549 B` left under `38,500 B` cap):**
   - Tighten redundant environment-probe/reconcile boilerplate inside `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs` without altering any git/GitHub/CI reconciliation or security invariant so its byte size drops strictly `< 37,000 B`.
4. **Bump `wiki-delivery-sync` `1.16.4 -> 1.16.5` and `delivery-operations` `1.23.5 -> 1.23.6` across all synchronized companions:**
   - Update `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` (`skillVersion`), `skills/delivery-operations/AGENTS.md`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/delivery-operations.test.mjs`, `tests/release-notes.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/wiki-bootstrap-installers.test.mjs` if affected.
5. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/wiki-delivery-sync-script-headroom-relief-01m9kk63kjr240h5n9r2kmkkja/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/delivery-operations/wiki-delivery-sync/SKILL.md`
2. `skills/delivery-operations/wiki-delivery-sync/scripts/{wiki,wiki-overlap,wiki-env-probe,scaffold}.mjs`
3. `skills/delivery-operations/AGENTS.md`, `packages/delivery-wiki-cli/package.json`
4. `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
5. `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`
6. `tests/claude-packaging.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/delivery-operations.test.mjs`, `tests/release-notes.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`
7. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any CLI subcommand, flag, JSON output schema, exit code, overlap rule, or reconciliation/security check.
- `wiki.mjs` MUST drop strictly `< 36,000 B`, and `wiki-overlap.mjs` and `wiki-env-probe.mjs` MUST each drop strictly `< 37,000 B`.
- Avoid extracting new dynamic-path `readFileSync`/`writeFile`/`open`/`openSync` wrappers (which trigger Aikido SAST `detect-non-literal-fs-filename` threads on PR diffs).
- Keep `release-train-supervisor` (`1.14.3`), `openspec-delivery` (`1.24.15`), and `autonomous-implementation-review` (`0.38.12`) unchanged; preserve the 38-file cap on `wiki-delivery-sync` and the 75-file `tests/` inventory.
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 95).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/delivery-operations.test.mjs,tests/delivery-operations-briefs.test.mjs,tests/delivery-operations-supervisor.test.mjs,tests/wiki-bootstrap-installers.test.mjs,tests/claude-packaging.test.mjs,tests/well-known-skills.test.mjs,tests/release-notes.test.mjs,tests/documentation.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, `wiki.mjs < 36,000 B`, and `wiki-overlap.mjs` / `wiki-env-probe.mjs < 37,000 B`.
