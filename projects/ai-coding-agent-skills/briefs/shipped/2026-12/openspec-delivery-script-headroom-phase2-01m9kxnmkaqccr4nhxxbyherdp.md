---
title: Change Brief — Relieve Remaining openspec-delivery Script Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-script-headroom-phase2
change_id: openspec-delivery-script-headroom-phase2-01m9kxnmkaqccr4nhxxbyherdp
github_issue: 755
lane: shipped
status: shipped
stage: merged
prs: "760, 761"
worktree_head: aa802f797589711e8c0e7ac2ea7177f2da5fd61b
next_action: "PR #760 merged at aa802f79; awaiting batched Wave 99 archive PR and brief-ship"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/scripts/protected-finish.mjs, skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: aa802f797589711e8c0e7ac2ea7177f2da5fd61b
receipt_sha256: none
summary: "Relieved protected-finish.mjs (40,381->39,983 B), delivery-preflight.mjs (40,361->39,979 B), and delivery-cli.mjs (40,155->39,958 B) strictly in-file (< 40,000 B across 111/111 skill scripts); synced openspec-delivery 1.24.17 / openspec-development 1.24.17 across all 13 companions (Issue #755, PR #760 at aa802f79, Archive PR #761 at 3baec22c)"
---

# Change Brief: Relieve Remaining `openspec-delivery` Script Byte Headroom

## Goal

Eliminate the final three scripts above `40,000 B` across the entire repository by dropping the last three `openspec-delivery` scripts above `40,000 B` (`96.8%–97.3%` of the `41,500 B` ceiling in `AGENTS.md` line 92) strictly `< 40,000 B` via **strictly in-file consolidation**, bringing **100% of all skill scripts in the repository strictly `< 40,000 B`**:

1. **Relieve `protected-finish.mjs` (`40,381 B -> < 40,000 B`):**
   - Consolidate repetitive validation, formatting, and finish-gate boilerplate strictly inside `skills/software-development/openspec-delivery/scripts/protected-finish.mjs` without altering any CLI subcommand, flag, JSON output schema, exit code, or fail-closed guard.
2. **Relieve `delivery-preflight.mjs` (`40,361 B -> < 40,000 B`):**
   - Tighten repetitive preflight/validation boilerplate strictly inside `skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs` without altering any preflight check, JSON output schema, or fail-closed guard.
3. **Relieve `delivery-cli.mjs` (`40,155 B -> < 40,000 B`):**
   - Tighten repetitive CLI dispatch/formatting boilerplate strictly inside `skills/software-development/openspec-delivery/scripts/delivery-cli.mjs` without altering any subcommand, flag, output schema, or exit code.
4. **Bump `openspec-delivery` `1.24.16 -> 1.24.17` and `openspec-development` `1.24.16 -> 1.24.17` across all 13 pre-verified companions:**
   - Update `skills/software-development/openspec-delivery/SKILL.md`, `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs` (note regex-escaped version pins such as `1\.24\.16`).
5. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/openspec-delivery-script-headroom-phase2-01m9kxnmkaqccr4nhxxbyherdp/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/SKILL.md`
2. `skills/software-development/openspec-delivery/scripts/{protected-finish,delivery-preflight,delivery-cli}.mjs`
3. `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
4. `docs/{claude-installation,openspec-installation,openspec-workflow,worker-runtime}.md`
5. `tests/{claude-packaging,well-known-skills,release-notes}.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any CLI subcommand, flag, JSON output schema, exit code, or fail-closed guard.
- **Strictly in-file consolidation ONLY:** Do NOT move helpers into sibling delivery scripts (`change-guard.mjs`, `pr-fix-lineage.mjs`, `finish-readiness.mjs`, `planning-inventory.mjs`, etc.) and do NOT add new files.
- Each of `protected-finish.mjs`, `delivery-preflight.mjs`, and `delivery-cli.mjs` MUST drop strictly `< 40,000 B`.
- Do NOT introduce any new dynamic-path `readFileSync`/`readFile`/`writeFileSync`/`writeFile`/`open`/`openSync`/`createReadStream` helper/wrapper (guarded offline by `script_sast_sinks` and online by Aikido `detect-non-literal-fs-filename`).
- Keep `autonomous-implementation-review` (`0.38.14`), `autonomous-orchestration` (`1.28.14`), `wiki-delivery-sync` (`1.16.5`), `delivery-operations` (`1.23.6`), `release-train-supervisor` (`1.14.3`), and `openspec-next` (`0.11.2`) unchanged; keep `low-touch-policy.mjs` untouched (byte-identical dual copies); preserve the 44-file cap on `openspec-delivery` and the 75-file `tests/` inventory.
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `tests/openspec-metadata.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 99).

## Done Looks Like

- Targeted delivery/preflight/protected-finish/packaging/doc/metadata tests (`node scripts/test-shard.mjs --files ...`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and all three scripts `< 40,000 B`.
