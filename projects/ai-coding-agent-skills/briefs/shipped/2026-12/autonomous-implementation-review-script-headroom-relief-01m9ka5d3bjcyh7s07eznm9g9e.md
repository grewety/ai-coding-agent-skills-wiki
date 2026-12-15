---
title: Change Brief — Relieve autonomous-implementation-review Script Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: autonomous-implementation-review-script-headroom-relief
change_id: autonomous-implementation-review-script-headroom-relief-01m9ka5d3bjcyh7s07eznm9g9e
github_issue: 721
lane: shipped
status: shipped
stage: merged
prs: "725, 727"
next_action: "Merged in PR #725 at 228b2ac2; awaiting batched Wave 94 archive PR"
worktree_head: null
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 228b2ac2176097a46f43d3c247fbb385dd419943
receipt_sha256: none
summary: "Relieved 4 reviewer scripts to <40,000 B (39,945-39,995 B) and bumped autonomous-implementation-review 0.38.12 / autonomous-orchestration 1.28.12"
---

# Change Brief: Relieve `autonomous-implementation-review` Script Byte Headroom

## Goal

Eliminate acute byte-cap headroom pressure on the four largest `autonomous-implementation-review` scripts currently sitting at `99.3%–99.6%` of the `41,500 B` hard ceiling (`AGENTS.md` line 92, now enforced offline by `check-candidate`):

1. **Relieve `review-direct-worktree.mjs` (`41,325 B -> < 40,000 B`, only `175 B` left):**
   - Consolidate repetitive helper, validation, and formatting boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs` without altering any security invariant, path-containment check, JSON schema, or diagnostic contract so its file size drops strictly `< 40,000 B`.
2. **Relieve `review-spend.mjs` (`41,311 B -> < 40,000 B`, only `189 B` left):**
   - Tighten redundant ledger/reservation helper boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs` without altering any reservation, settlement, telemetry, or ceiling invariant so its file size drops strictly `< 40,000 B`.
3. **Relieve `review-candidate.mjs` (`41,265 B -> < 40,000 B`, only `235 B` left):**
   - Tighten redundant CLI/formatting helper boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs` without altering any CLI flag, receipt verification, proof-level check, or exit code so its file size drops strictly `< 40,000 B`.
4. **Relieve `review-inputs.mjs` (`41,204 B -> < 40,000 B`, only `296 B` left):**
   - Tighten redundant packet/input validation boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` without altering any packet-export, hashing, or fail-closed check so its file size drops strictly `< 40,000 B`.
5. **Bump `autonomous-implementation-review` `0.38.11 -> 0.38.12` and `autonomous-orchestration` `1.28.11 -> 1.28.12` across all synchronized distribution companions:**
   - Update `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`, `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
6. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/autonomous-implementation-review-script-headroom-relief-01m9ka5d3bjcyh7s07eznm9g9e/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`
2. `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/{review-direct-worktree,review-spend,review-candidate,review-inputs}.mjs`
3. `skills/autonomous-ai-agents/AGENTS.md`
4. `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
5. `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`
6. `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`
7. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any CLI flag, receipt schema, spend/reservation math, path-containment check, error diagnostic contract, or exit code.
- All four refactored scripts (`review-direct-worktree.mjs`, `review-spend.mjs`, `review-candidate.mjs`, `review-inputs.mjs`) MUST drop strictly `< 40,000 B` (`>= 1,500 B` below the `41,500 B` hard cap).
- Keep `openspec-delivery` (`1.24.15`) / `openspec-development` (`1.24.15`) versions unchanged and do NOT modify shared dual-copy helpers (`low-touch-policy.mjs`, `agent-discovery.mjs`, etc.).
- Keep `autonomous-implementation-review/SKILL.md` `<= 5,500` chars and do NOT add new files to `skills/autonomous-ai-agents/autonomous-implementation-review/` (preserve the 42-file cap) or `tests/` (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 94).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/autonomous-implementation-review.test.mjs,tests/low-touch-review.test.mjs,tests/direct-cli-reviewer.test.mjs,tests/openspec-orchestration-core.test.mjs,tests/claude-packaging.test.mjs,tests/well-known-skills.test.mjs,tests/release-notes.test.mjs,tests/documentation.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and all four scripts `< 40,000 B`.
