---
title: Change Brief — Extract Pure Stream-Audit and Schema Helpers from autonomous-implementation-review Monoliths (A1 Phase 2A)
type: brief
project: ai-coding-agent-skills
slug: reviewer-monolith-pure-helper-split
change_id: reviewer-monolith-pure-helper-split-01m9mxgfbkybd52c8jpzjjh8cg
github_issue: 807
lane: shipped
status: shipped
stage: pr-checks
prs: "810, 811"
next_action: "Waiting for PR #810 CI and Aikido checks to settle on a7a27635"
worktree_head: a7a27635b5de015f73271bddafccd7c24ec6f1df
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/autonomous-ai-agents/AGENTS.md, skills/software-development/openspec-delivery/scripts/delegated-delivery.mjs, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/review-direct-receipts.test.mjs, tests/review-direct-runtime.test.mjs, tests/implementer-runtime.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 5994add65904767966c89f324d884f2401628017
receipt_sha256: none
summary: "Extracted pure review-stream-audit.mjs and review-schemas.mjs helpers (44/45 files), updated runtimeSources/delegated-delivery replay, synced versions (0.38.17/1.28.17/1.24.19)"
---

# Change Brief: Extract Pure Stream-Audit & Schema Helpers from `autonomous-implementation-review` Monoliths (`A1` Phase 2A)

## Goal

Split from superseded combined brief `script-monolith-pure-helper-splits-01m9mkp44h7h3msv6fga9nmrmf` to create deep script headroom inside `autonomous-implementation-review` (where 5 scripts sit at `39.7–40.1 KB`) using the `45`-file ceiling unlocked in Wave 105:

1. **Extract pure `review-stream-audit.mjs` (`autonomous-implementation-review/scripts/`, +1 file: `42 -> 43`):**
   - Move pure stream-auditing & telemetry helpers (`auditPiStream`, `auditClaudeStream`, `reviewAnswer`, `extractTokenTelemetry`, `extractCostTelemetry` or equivalent cohesive pure exports) out of `review-direct-adapters.mjs` (`39,959 B`) and `review-direct-supervisor.mjs` (`39,903 B`) into `review-stream-audit.mjs`, preserving all re-exports in `review-preflight.mjs` / `review-runtime.mjs` / `review-direct-adapters.mjs` and zero `fs`/process sinks in the new pure module.
2. **Extract pure `review-schemas.mjs` (`autonomous-implementation-review/scripts/`, +1 file: `43 -> 44/45`):**
   - Move pure request/prompt/host-path schema helpers (`validateReviewRequest`, `reviewPrompt`, `validateExportHostPaths`, etc.) out of `orchestration-core.mjs` (`39,814 B`) and `review-direct-receipt.mjs` (`39,707 B`) into `review-schemas.mjs` with cycle-free ESM imports and zero `fs`/process sinks.
3. **Preserve runtime hashing & historical replay compatibility:**
   - Update `runtimeSources` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-runtime.mjs` and add the corresponding historical-replay inventory branch in `skills/software-development/openspec-delivery/scripts/delegated-delivery.mjs` so older historical receipts continue to replay cleanly.
4. **Synchronize versions, package inventories, and companion guides:**
   - Bump `autonomous-implementation-review` (`0.38.16 -> 0.38.17`), `autonomous-orchestration` (`1.28.16 -> 1.28.17`), `openspec-delivery` (`1.24.18 -> 1.24.19`), and `openspec-development` (`1.24.18 -> 1.24.19`) cleanly across `SKILL.md`, `.claude-plugin/marketplace.json`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, companion guides (`docs/`), and packaging tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/**` (`42 -> 44` files)
2. `skills/software-development/openspec-delivery/scripts/delegated-delivery.mjs` & `SKILL.md`
3. Version/inventory companions (`.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/*.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/review-direct-*.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`) under `openspec/changes/reviewer-monolith-pure-helper-split-01m9mxgfbkybd52c8jpzjjh8cg/`

## Hard Invariants

- Keep `autonomous-implementation-review` `<= 44/45` files (`SKILL.md <= 5,500 chars`), `openspec-delivery` `44/46` files, all skill scripts with uniform 2-space indentation and well below `46,000 B` warning / `50,000 B` cap.
- Keep all `fs`/process sinks inside existing files so `script_sast_sinks` passes with zero warnings; maintain cycle-free ESM imports and full historical `runtimeSources` replay compatibility.
- Do NOT touch `scripts/check-candidate-contracts.mjs`, `tests/check-candidate.test.mjs`, or `openspec/specs/**` (100% disjoint from Wave 108-B `w107-r2-contract-and-spec-clarity-polish-01m9mxgfdez559wgvwf7ap5wy1`).

## Done Looks Like

- Targeted reviewer/packaging test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
