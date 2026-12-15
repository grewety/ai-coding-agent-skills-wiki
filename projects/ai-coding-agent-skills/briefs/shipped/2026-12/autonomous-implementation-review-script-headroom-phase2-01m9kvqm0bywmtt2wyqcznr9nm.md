---
title: Change Brief — Relieve Remaining autonomous-implementation-review Script Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: autonomous-implementation-review-script-headroom-phase2
change_id: autonomous-implementation-review-script-headroom-phase2-01m9kvqm0bywmtt2wyqcznr9nm
github_issue: 748
lane: shipped
status: shipped
stage: finishing
prs: "753, 754"
next_action: "Waiting for PR #753 CI and Aikido checks to settle before squash merge"
worktree_head: 9114d922c36f750956910f0e9e8f879d24187638
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/orchestration-core.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: a0873932
receipt_sha256: none
summary: "Relieved orchestration-core.mjs (39,814 B), review-runtime.mjs (39,959 B), and terminal-adapters.mjs (39,957 B) headroom < 40,000 B strictly in-file (100% of reviewer scripts now < 40,000 B); synced autonomous-implementation-review 0.38.14 / autonomous-orchestration 1.28.14 across all 14 companions (Issue #748, PR #753 at a0873932, Archive PR #754 at 8f56ad1f)"
---

# Change Brief: Relieve Remaining `autonomous-implementation-review` Script Byte Headroom

## Goal

Eliminate the remaining byte-cap headroom pressure in `autonomous-implementation-review` by dropping the last three scripts above `40,000 B` (`97.1%–97.9%` of the `41,500 B` ceiling in `AGENTS.md` line 92) strictly `< 40,000 B` via **strictly in-file consolidation**, bringing every script in `autonomous-implementation-review` below `40,000 B`:

1. **Relieve `orchestration-core.mjs` (`40,623 B -> < 40,000 B`):**
   - Consolidate repetitive validation, formatting, and orchestration boilerplate strictly inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/orchestration-core.mjs` without altering any export, CLI flag, JSON output schema, exit code, or fail-closed guard.
2. **Relieve `review-runtime.mjs` (`40,452 B -> < 40,000 B`):**
   - Tighten repetitive runtime/validation boilerplate strictly inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs` without altering any runtime invariant, containment check, or error contract.
3. **Relieve `terminal-adapters.mjs` (`40,316 B -> < 40,000 B`):**
   - Tighten repetitive terminal adapter boilerplate strictly inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs` without altering any Orca/Herdr/Windows Core adapter command, argument mapping, or readback invariant.
4. **Bump `autonomous-implementation-review` `0.38.13 -> 0.38.14` and `autonomous-orchestration` `1.28.13 -> 1.28.14` across all 14 pre-verified companions:**
   - Update `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`, `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
5. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/autonomous-implementation-review-script-headroom-phase2-01m9kvqm0bywmtt2wyqcznr9nm/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`
2. `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/{orchestration-core,review-runtime,terminal-adapters}.mjs`
3. `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
4. `docs/{claude-installation,claude-reviewer,openspec-installation,openspec-workflow,worker-runtime}.md`
5. `tests/{claude-packaging,well-known-skills,release-notes}.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any CLI subcommand, flag, JSON output schema, exit code, adapter contract, or fail-closed guard.
- **Strictly in-file consolidation ONLY:** Do NOT move helpers into sibling reviewer scripts (`review-spend.mjs`, `review-direct-receipt.mjs`, `review-direct-worktree.mjs`, `review-inputs.mjs`, etc.) and do NOT add new files.
- Each of `orchestration-core.mjs`, `review-runtime.mjs`, and `terminal-adapters.mjs` MUST drop strictly `< 40,000 B`.
- Do NOT introduce any new dynamic-path `readFileSync`/`readFile`/`writeFileSync`/`writeFile`/`open`/`openSync`/`createReadStream` helper/wrapper (guarded offline by `script_sast_sinks` and online by Aikido `detect-non-literal-fs-filename`).
- Keep `openspec-delivery` (`1.24.16`), `openspec-development` (`1.24.16`), `wiki-delivery-sync` (`1.16.5`), `delivery-operations` (`1.23.6`), `release-train-supervisor` (`1.14.3`), and `openspec-next` (`0.11.2`) unchanged; keep `low-touch-policy.mjs` untouched (byte-identical dual copies); preserve the 42-file cap on `autonomous-implementation-review` and the 75-file `tests/` inventory.
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 98).

## Done Looks Like

- Targeted reviewer/orchestration/packaging/doc/metadata tests (`node scripts/test-shard.mjs --files ...`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and all three scripts `< 40,000 B`.
