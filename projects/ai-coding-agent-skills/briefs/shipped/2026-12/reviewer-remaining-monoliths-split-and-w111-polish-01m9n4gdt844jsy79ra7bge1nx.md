---
title: Change Brief — Split Remaining 4 Reviewer Monoliths (+0 Files) and Close Wave 111-B R2 Advisories
type: brief
project: ai-coding-agent-skills
slug: reviewer-remaining-monoliths-split-and-w111-polish
change_id: reviewer-remaining-monoliths-split-and-w111-polish-01m9n4gdt844jsy79ra7bge1nx
github_issue: 828
prs: "830, 831"
lane: shipped
status: shipped
stage: merged
next_action: "PR #830 merged at 193d9461; creating batched Wave 112 archive PR"
worktree_head: 193d946140376d095501dfe5d9c49990b2922d90
track: loop-improvement
priority: 94
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/low-touch-review.test.mjs, tests/review-candidate.test.mjs, tests/review-direct-runtime.test.mjs, tests/terminal-adapters.test.mjs, tests/worker-handoff.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 193d9461
receipt_sha256: none
summary: "Split remaining 4 autonomous-implementation-review 39.9 KB monoliths below 34 KB (+0 files, 44/45), broke remaining ESM import cycles (0 cycles / 494 exports), closed W111-B R2 advisories, and bumped 0.38.19/1.28.19 (#828, PR #830, Archive #831)"
---

# Change Brief: Split Remaining 4 Reviewer Monoliths (`+0` Files) & Close Wave 111-B R2 Advisories

## Goal

Finish `autonomous-implementation-review` script headroom relief (dropping all 4 remaining `39.9 KB` monoliths below `35,000 B`) with `+0` new packaged files (staying at `44/45`, keeping the final file slot in reserve) and close all Wave 111-B Opus 5.5 R2 advisories:

1. **Extract cohesive pure helpers from the 4 remaining `39.9 KB` monoliths into existing smaller helper modules (`+0` files):**
   - Move cohesive pure helpers out of:
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs` (`39,963 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs` (`39,959 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs` (`39,957 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs` (`39,945 B`)
     into existing smaller modules in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/` (e.g., `harness-result.mjs` `7,834 B`, `planning-inventory.mjs` `7,924 B`, `agent-role-adapters.mjs` `6,413 B`, `adapter-qualification.mjs` `9,300 B`, `runtime-version.mjs` `4,093 B`, `worker-runtime-policy.mjs` `20,693 B`, `herdr-pane-state.mjs` `19,078 B`) so all four source scripts drop comfortably below `35,000 B` while every destination module stays comfortably below `35,000 B`.
   - Maintain top-of-file ESM imports, zero new `fs`/process sinks in pure modules, and 100% export/re-export compatibility.
2. **Close Wave 111-B Opus 5.5 R2 advisories:**
   - Move the local `review-schemas.mjs` import below `node:` built-in imports in `review-direct-worktree.mjs`.
   - Break the two remaining internal ESM import cycles (`review-inputs.mjs <-> review-direct-supervisor.mjs` and `review-inputs.mjs <-> review-preflight.mjs`) where practical while keeping 100% export parity and clean module boundaries.
   - Add direct unit tests (positive + negative/rejection paths) in `tests/low-touch-review.test.mjs`, `tests/review-candidate.test.mjs`, `tests/terminal-adapters.test.mjs`, and/or `tests/worker-handoff.test.mjs` covering `citationPatchMatches`, `checkCitationCoverage`, `checkRetryIdentity`, the token-budget & explicit-grant branches of `checkReservationCaps`, plus the newly extracted pure helpers.
3. **Synchronize versions, package inventories, and companion guides (`0.38.18 -> 0.38.19`, `1.28.18 -> 1.28.19`):**
   - Bump `autonomous-implementation-review` (`0.38.18 -> 0.38.19`) and `autonomous-orchestration` (`1.28.18 -> 1.28.19`) across `SKILL.md` (line 4 ONLY — keep `SKILL.md <= 5,500 chars`!), `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, companion `docs/`, and packaging/release-notes tests.

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/**` (`44/45` files unchanged, `+0` files)
2. Companion version pins (`skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/*.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`)
3. Unit tests (`tests/low-touch-review.test.mjs`, `tests/review-candidate.test.mjs`, `tests/review-direct-runtime.test.mjs`, `tests/terminal-adapters.test.mjs`, `tests/worker-handoff.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/reviewer-remaining-monoliths-split-and-w111-polish-01m9n4gdt844jsy79ra7bge1nx/`

## Hard Invariants

- Keep `autonomous-implementation-review` at **`44/45` packaged files** (`+0` new files), keep `SKILL.md <= 5,500 chars` (version line only changed), keep shared `low-touch-policy.mjs`, `agent-discovery.mjs`, `agent-setup.mjs`, `setup.mjs`, and `detect-agents.mjs` untouched / byte-identical with `openspec-delivery`, and keep all scripts with uniform 2-space indentation well below `46,000 B` warn / `50,000 B` cap.
- Zero new `fs`/process sinks in pure helper modules; cycle-free top-of-file ESM imports.
- **STRICTLY DISJOINT FROM WAVE 112-A:** Do NOT touch `scripts/worktree-lifecycle.mjs`, `scripts/validate-openspec-metadata.mjs`, `skills/software-development/**`, `tests/worktree-lifecycle.test.mjs`, `tests/openspec-metadata.test.mjs`, or `openspec/specs/**`.

## Done Looks Like

- Targeted reviewer/packaging/terminal/handoff test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
