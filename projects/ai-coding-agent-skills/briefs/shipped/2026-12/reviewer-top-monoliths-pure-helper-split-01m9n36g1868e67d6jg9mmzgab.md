---
title: Change Brief — Extract Pure Helpers from Top 3 Reviewer Monoliths into Existing Modules (+0 Files)
type: brief
project: ai-coding-agent-skills
slug: reviewer-top-monoliths-pure-helper-split
change_id: reviewer-top-monoliths-pure-helper-split-01m9n36g1868e67d6jg9mmzgab
github_issue: 823
prs: "825, 826"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: e438523c42de8b328214eb0f93a2eee755f14b8c
next_action: "Waiting for PR #825 checks & post-rebase exact-head Opus 5.5 R2 on e438523c"
track: loop-improvement
priority: 94
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/low-touch-review.test.mjs, tests/review-candidate.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: c11c9b4ee6bdf624ef5f6d1206fd9ae4f0387826
receipt_sha256: none
summary: "Extracted pure helpers from review-direct-worktree, review-spend, and review-preflight into existing modules (+0 files, 44/45; 0.38.18 / 1.28.18) (#823)"
---

# Change Brief: Extract Pure Helpers from Top 3 Reviewer Monoliths into Existing Modules (`+0` Files)

## Goal

Relieve the tightest remaining script headroom pressure in the repository — the top 3 `autonomous-implementation-review` monoliths sitting at `40.02–40.07 KB` — with `+0` new packaged files (staying at `44/45`, keeping the final file slot in reserve):

1. **Extract cohesive pure validation, spend-accounting, and worktree/preflight helpers into existing smaller helper modules (`+0` files):**
   - Move cohesive pure helpers out of:
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs` (`40,071 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs` (`40,040 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs` (`40,019 B`)
     into existing smaller modules in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/` (e.g., `review-schemas.mjs` `23,073 B`, `review-direct-supervisor.mjs` `19,273 B`, `worker-runtime-policy.mjs` `20,693 B`) so all three source scripts drop comfortably below `35,000 B` while destination modules stay comfortably below `35,000 B` (and well below `46,000 B` warn / `50,000 B` cap).
   - Maintain cycle-free ESM imports, top-of-file ESM imports (no mid-file `import` statements), zero new `fs`/process sinks in pure modules, and 100% export/re-export compatibility for all callers and tests.
2. **Add focused unit tests (including negative/rejection paths):**
   - Add concise direct unit tests in `tests/low-touch-review.test.mjs`, `tests/review-candidate.test.mjs`, and/or `tests/review-direct-runtime.test.mjs` covering the extracted pure helpers and verifying export/re-export parity.
3. **Synchronize versions, package inventories, and companion guides (`0.38.17 -> 0.38.18`, `1.28.17 -> 1.28.18`):**
   - Bump `autonomous-implementation-review` (`0.38.17 -> 0.38.18`) and `autonomous-orchestration` (`1.28.17 -> 1.28.18`) across:
     - `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md` (line 4 ONLY — keep `SKILL.md <= 5,500 chars`!)
     - `skills/autonomous-ai-agents/AGENTS.md` (line 81)
     - `.claude-plugin/marketplace.json` (line 23)
     - `AGENTS.md` (line 93)
     - `README.md` (line 925)
     - `CHANGELOG.md` (concise bullet under `## Unreleased`)
     - `docs/claude-installation.md` (line 213), `docs/claude-reviewer.md` (line 36), `docs/openspec-installation.md` (line 70), `docs/openspec-workflow.md` (lines 959–960), `docs/worker-runtime.md` (line 55)
     - `tests/claude-packaging.test.mjs` (line 230), `tests/well-known-skills.test.mjs` (line 67; file count stays `44` since `+0` new files), `tests/release-notes.test.mjs` (lines 56–57: `0.38.18` / `1.28.18`).

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/**` (`44/45` files unchanged, `+0` files)
2. Companion version pins (`skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/*.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`)
3. Unit tests (`tests/low-touch-review.test.mjs`, `tests/review-candidate.test.mjs`, `tests/review-direct-runtime.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/reviewer-top-monoliths-pure-helper-split-01m9n36g1868e67d6jg9mmzgab/`

## Hard Invariants

- Keep `autonomous-implementation-review` at **`44/45` packaged files** (`+0` new files), keep `SKILL.md <= 5,500 chars` (version line only changed), keep shared `low-touch-policy.mjs`, `agent-discovery.mjs`, `agent-setup.mjs`, `setup.mjs`, and `detect-agents.mjs` untouched / byte-identical with `openspec-delivery`, and keep all scripts with uniform 2-space indentation well below `46,000 B` warn / `50,000 B` cap.
- Zero new `fs`/process sinks in pure helper modules; cycle-free top-of-file ESM imports.
- **STRICTLY DISJOINT FROM WAVE 111-A:** Do NOT touch `scripts/check-candidate.mjs`, `scripts/check-candidate-contracts.mjs`, `scripts/validate-openspec-metadata.mjs`, `skills/software-development/**`, `tests/check-candidate.test.mjs`, `tests/openspec-metadata.test.mjs`, or `openspec/specs/**`.

## Done Looks Like

- Targeted reviewer/packaging test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
