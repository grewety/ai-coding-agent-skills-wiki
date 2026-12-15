---
title: Change Brief — Relieve openspec-delivery Script Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-script-headroom-relief
change_id: openspec-delivery-script-headroom-relief-01m9kneqq969etz8rsp7yzmwme
github_issue: 735
lane: shipped
status: shipped
stage: merged
prs: "739, 740"
next_action: "PR #739 merged at a9e54f1e; awaiting W96-C for batched archive"
worktree_head: a9e54f1edf2c57ca16e71373624c6465026c67e0
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/scripts/pr-fix-lineage.mjs, skills/software-development/openspec-delivery/scripts/change-guard.mjs, skills/software-development/openspec-delivery/scripts/finish-readiness.mjs, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: a9e54f1edf2c57ca16e71373624c6465026c67e0
receipt_sha256: none
summary: "Relieved pr-fix-lineage.mjs (39,976 B), change-guard.mjs (39,913 B), and finish-readiness.mjs (39,630 B) headroom < 40,000 B; synced openspec-delivery 1.24.16 / openspec-development 1.24.16 across all 13 companions (Issue #735, PR #739 at a9e54f1e, Archive PR #740 at 41711e40)"
---

# Change Brief: Relieve `openspec-delivery` Script Byte Headroom

## Goal

Eliminate acute byte-cap headroom pressure on the three tightest `openspec-delivery` scripts currently sitting at `97.3%–98.6%` of their `AGENTS.md` line 90 ceiling (`42,000 B`, enforced offline by `check-candidate`):

1. **Relieve `pr-fix-lineage.mjs` (`41,408 B -> < 40,000 B`, only `592 B` left under `42,000 B` cap):**
   - Consolidate repetitive validation, formatting, and record-checking boilerplate inside `skills/software-development/openspec-delivery/scripts/pr-fix-lineage.mjs` without altering any lineage invariant, CLI flag, JSON output schema, or exit code so its byte size drops strictly `< 40,000 B`.
2. **Relieve `change-guard.mjs` (`40,945 B -> < 40,000 B`, only `1,055 B` left under `42,000 B` cap):**
   - Tighten redundant helper/formatting boilerplate inside `skills/software-development/openspec-delivery/scripts/change-guard.mjs` without altering any custody, validation, or fail-closed guard contract so its byte size drops strictly `< 40,000 B`.
3. **Relieve `finish-readiness.mjs` (`40,853 B -> < 40,000 B`, only `1,147 B` left under `42,000 B` cap):**
   - Tighten redundant helper/formatting boilerplate inside `skills/software-development/openspec-delivery/scripts/finish-readiness.mjs` without altering any finish-readiness check, JSON schema, or exit code so its byte size drops strictly `< 40,000 B`.
4. **Bump `openspec-delivery` `1.24.15 -> 1.24.16` and `openspec-development` `1.24.15 -> 1.24.16` across all synchronized companions:**
   - Update `skills/software-development/openspec-delivery/SKILL.md`, `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, and `tests/well-known-skills.test.mjs`.
5. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/openspec-delivery-script-headroom-relief-01m9kneqq969etz8rsp7yzmwme/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/SKILL.md`
2. `skills/software-development/openspec-delivery/scripts/{pr-fix-lineage,change-guard,finish-readiness}.mjs`
3. `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
4. `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`
5. `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any CLI subcommand, flag, JSON output schema, exit code, custody check, or PR-fix lineage invariant.
- Each of `pr-fix-lineage.mjs`, `change-guard.mjs`, and `finish-readiness.mjs` MUST drop strictly `< 40,000 B`.
- Do NOT introduce any new dynamic-path `readFileSync`/`readFile`/`writeFileSync`/`writeFile`/`open`/`openSync`/`createReadStream` helper/wrapper (guarded offline by `script_sast_sinks` and online by Aikido `detect-non-literal-fs-filename`).
- Keep `autonomous-implementation-review` (`0.38.12`), `wiki-delivery-sync` (`1.16.5`), `release-train-supervisor` (`1.14.3`), and `openspec-next` (`0.11.2`) unchanged; keep `low-touch-policy.mjs` untouched (byte-identical dual copies); preserve the 44-file cap on `openspec-delivery` and the 75-file `tests/` inventory.
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 96).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/change-guard.test.mjs,tests/item55-pr-fix-lineage-goal-first.test.mjs,tests/item55-pr-fix-lineage-task-guided.test.mjs,tests/item55-finish-credits.test.mjs,tests/protected-finish.test.mjs,tests/openspec-delivery.test.mjs,tests/low-touch-delivery.test.mjs,tests/claude-packaging.test.mjs,tests/well-known-skills.test.mjs,tests/documentation.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and all three scripts `< 40,000 B`.
