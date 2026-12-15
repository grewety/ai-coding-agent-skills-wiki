---
title: Change Brief — Relieve autonomous-implementation-review Top 4 Script Headroom (< 39,200 B)
type: brief
project: ai-coding-agent-skills
slug: autonomous-review-script-headroom-phase3
change_id: autonomous-review-script-headroom-phase3-01m9mewkc44bcxz0g7pfnc6st9
github_issue: 782
lane: shipped
status: shipped
stage: pr
prs: "786, 787"
next_action: "Watching PR #786 CI checks and Aikido settlement before squash merge"
worktree_head: 992f83f50d7b1ba0cac733efcdbd22780b3c47dc
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, docs/worker-runtime.md, docs/openspec-workflow.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-installation.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 8fb8a226
receipt_sha256: none
summary: "Compacted top 4 autonomous-implementation-review scripts below 39,200 B in-file with zero behavioral change and synchronized 0.38.15/1.28.15"
---

# Change Brief: Relieve `autonomous-implementation-review` Top 4 Script Headroom (`< 39,200 B`)

## Goal

Eliminate immediate 40,000 B byte-cap headroom pressure on the 4 tightest `autonomous-implementation-review` scripts (currently sitting only **5–19 bytes** below `40,000 B` after Wave 102's headroom audit) strictly in-file with ZERO behavioral change and ZERO added files:

1. **Compact 4 tightest scripts strictly in-file (`< 39,200 B` each, `>= 800 B` headroom):**
   - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs` (currently `39,995 B`, 5 B headroom) -> `< 39,200 B`
   - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs` (currently `39,992 B`, 8 B headroom) -> `< 39,200 B`
   - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs` (currently `39,990 B`, 10 B headroom) -> `< 39,200 B`
   - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` (currently `39,981 B`, 19 B headroom) -> `< 39,200 B`
   - Preserve every exported symbol, error code, JSON output field, diagnostic message semantics, path/ACL safety check, and runtime behavior identically (extract repeated internal local helpers/tables in-file without splitting into new files, keeping the 42-file `autonomous-implementation-review` package inventory unchanged).
2. **Synchronize `autonomous-implementation-review` `0.38.14` -> `0.38.15` & `autonomous-orchestration` `1.28.14` -> `1.28.15`:**
   - Bump `version: 0.38.15` in `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md` and `1.28.15` in `.claude-plugin/marketplace.json`.
   - Sync version pins across `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `docs/worker-runtime.md`, `docs/openspec-workflow.md`, `docs/claude-reviewer.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/autonomous-review-script-headroom-phase3-01m9mewkc44bcxz0g7pfnc6st9/` with `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. The 4 `autonomous-implementation-review/scripts/*.mjs` files listed above
2. `autonomous-implementation-review` `0.38.15` / `autonomous-orchestration` `1.28.15` version-sync companions listed in `scope_paths`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve 100% of existing runtime behavior, exports, error codes, and security/ACL invariants across all 4 scripts; `autonomous-implementation-review` stays at 42 files (`<= 50`), `tests/` stays at 75 files.
- All 4 modified scripts MUST land strictly `< 39,200 B`; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Do NOT touch `openspec/specs/**`, `scripts/**`, `skills/software-development/**`, `skills/delivery-operations/**`, `tests/openspec-metadata.test.mjs`, or `.github/workflows/**` (100% file-disjoint for parallel Wave 103).

## Done Looks Like

- Full `npm test`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and all 4 scripts `< 39,200 B`.
