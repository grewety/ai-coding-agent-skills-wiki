---
title: Change Brief — Relieve autonomous-implementation-review Script Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: autonomous-implementation-review-script-headroom-relief
change_id: autonomous-implementation-review-script-headroom-relief-01m9krhv5n27ea7he72dcrae1j
github_issue: 741
lane: shipped
status: shipped
stage: merged
prs: "746, 747"
next_action: "PR #746 merged at 98408ee5; preparing batched Wave 97 archive PR"
worktree_head: 98408ee58bafd07403ce50b2d0ee9de2485e5d74
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 98408ee58bafd07403ce50b2d0ee9de2485e5d74
receipt_sha256: none
summary: "Relieved worker-handoff.mjs (39,963 B), review-direct-adapters.mjs (39,959 B), review-preflight.mjs (39,992 B), and review-direct-supervisor.mjs (39,903 B) headroom < 40,000 B via in-file consolidation; added core.bare=true and null-stream-event regression tests; synced autonomous-implementation-review 0.38.13 / autonomous-orchestration 1.28.13 across all 14 companions (Issue #741, PR #746 at 98408ee5, Archive PR #747 at 9bcc48b8)"
---

# Change Brief: Relieve `autonomous-implementation-review` Script Byte Headroom

## Goal

Eliminate acute byte-cap headroom pressure on the four tightest `autonomous-implementation-review` scripts currently sitting at `98.6%–98.9%` of their `AGENTS.md` line 92 ceiling (`41,500 B`, enforced offline by `check-candidate`):

1. **Relieve `worker-handoff.mjs` (`41,035 B -> < 40,000 B`, only `465 B` left under `41,500 B` cap):**
   - Consolidate repetitive validation, formatting, and handover-record boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs` without altering any CLI flag, JSON schema, handover contract, or exit code so its byte size drops strictly `< 40,000 B`.
2. **Relieve `review-direct-adapters.mjs` (`40,975 B -> < 40,000 B`, only `525 B` left under `41,500 B` cap):**
   - Tighten repetitive adapter validation and formatting boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs` without altering any client adapter behavior, argument mapping, or read-only invariant so its byte size drops strictly `< 40,000 B`.
3. **Relieve `review-preflight.mjs` (`40,958 B -> < 40,000 B`, only `542 B` left under `41,500 B` cap):**
   - Tighten redundant preflight/diagnostic boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs` without altering any admission, preflight, or fail-closed guard contract so its byte size drops strictly `< 40,000 B`.
4. **Relieve `review-direct-supervisor.mjs` (`40,903 B -> < 40,000 B`, only `597 B` left under `41,500 B` cap):**
   - Tighten repetitive supervisor orchestration/formatting boilerplate inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs` without altering any direct-CLI review orchestration, timeout, or receipt-verification invariant so its byte size drops strictly `< 40,000 B`.
5. **Bump `autonomous-implementation-review` `0.38.12 -> 0.38.13` and `autonomous-orchestration` `1.28.12 -> 1.28.13` across all 14 pre-verified companions:**
   - Update `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`, `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
6. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/autonomous-implementation-review-script-headroom-relief-01m9krhv5n27ea7he72dcrae1j/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`
2. `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/{worker-handoff,review-direct-adapters,review-preflight,review-direct-supervisor}.mjs`
3. `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
4. `docs/{claude-installation,claude-reviewer,openspec-installation,openspec-workflow,worker-runtime}.md`
5. `tests/{claude-packaging,well-known-skills,release-notes}.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any CLI subcommand, flag, JSON output schema, exit code, adapter contract, or fail-closed invariant.
- Each of `worker-handoff.mjs`, `review-direct-adapters.mjs`, `review-preflight.mjs`, and `review-direct-supervisor.mjs` MUST drop strictly `< 40,000 B`.
- Do NOT introduce any new dynamic-path `readFileSync`/`readFile`/`writeFileSync`/`writeFile`/`open`/`openSync`/`createReadStream` helper/wrapper (guarded offline by `script_sast_sinks` and online by Aikido `detect-non-literal-fs-filename`).
- Keep `openspec-delivery` (`1.24.16`), `openspec-development` (`1.24.16`), `wiki-delivery-sync` (`1.16.5`), `delivery-operations` (`1.23.6`), `release-train-supervisor` (`1.14.3`), and `openspec-next` (`0.11.2`) unchanged; keep `low-touch-policy.mjs` untouched (byte-identical dual copies); preserve the 42-file cap on `autonomous-implementation-review` and the 75-file `tests/` inventory.
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 97).

## Done Looks Like

- Targeted reviewer/packaging/doc/metadata tests (`node scripts/test-shard.mjs --files ...`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and all four scripts `< 40,000 B`.
