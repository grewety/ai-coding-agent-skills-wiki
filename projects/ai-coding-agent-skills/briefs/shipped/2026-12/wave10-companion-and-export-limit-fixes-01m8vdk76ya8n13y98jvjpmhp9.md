---
title: "Change Brief — Wave 10 Friction Fixes: Mechanical Companion List and Direct-CLI 64 KiB Export Limit"
type: brief
project: ai-coding-agent-skills
slug: wave10-companion-and-export-limit-fixes
change_id: wave10-companion-and-export-limit-fixes-01m8vdk76ya8n13y98jvjpmhp9
github_issue: 186
lane: shipped
status: shipped
stage: archiving
prs: "187, 188"
worktree_head: edd4271d2a8d5e8c77cc18272193e7cdc88acd5c
next_action: "Watching archive PR #188 checks before squash merge and closeout"
scope_paths: AGENTS.md, README.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-operator-runbook.md, docs/openspec-workflow.md, docs/worker-runtime.md, skills/autonomous-ai-agents/autonomous-implementation-review, openspec/specs/contained-independent-review, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/review-direct.test.mjs
scope_specs: contained-independent-review
depends_on: none
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: dc2316c7
receipt_sha256: none
summary: "Added docs/worker-runtime.md to AGENTS.md openspec-mechanical-companions with packaging guard, raised Direct-CLI whole-file export cap to 128 KiB (131,072 B) with boundary + offline --verify tests, and synced autonomous-implementation-review 0.36.0 / autonomous-orchestration 1.26.0 (PRs #187, #188)"
---

# Change Brief: Wave 10 Friction Fixes: Mechanical Companion List and Direct-CLI 64 KiB Export Limit

## Goal
Eliminate the two Wave 10 delivery frictions observed during Issue `#183` (`[[delivery-docs-spec-wording-and-edge-case-cleanup-01m8s9psn0h5yskardzp5dkj2g]]`):
1. Synchronize `AGENTS.md` `openspec-mechanical-companions` with packaging-enforced version-pin docs by adding `docs/worker-runtime.md` (and adding a guard test so future packaging-checked guides cannot drift from `openspec-mechanical-companions`).
2. Unblock Direct-CLI `review-candidate.mjs --prepare` when touching `docs/openspec-workflow.md` (`65,683` B) or `tests/review-direct.test.mjs` (`65,661` B), which currently exceed the hardcoded `65,536`-byte `fileLimit` in `review-inputs.mjs`.

## Scope
- `AGENTS.md`: add `docs/worker-runtime.md` to `openspec-mechanical-companions` for both `skills/software-development/openspec-delivery` and `skills/autonomous-ai-agents/autonomous-implementation-review`.
- `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` (and `openspec/specs/contained-independent-review/spec.md` + `docs/claude-reviewer.md` if the limit changes): raise the per-file whole-file export cap cleanly (e.g., to `131,072` B / 128 KiB while keeping `totalLimit` and packet sizing bounded) — or split/trim the two >64 KiB files if keeping 64 KiB is preferred in planning — so Direct-CLI `--prepare` succeeds on `docs/openspec-workflow.md` and `tests/review-direct.test.mjs`.
- Synchronize `autonomous-implementation-review` (`0.35.0 -> 0.36.0`) and `autonomous-orchestration` (`1.25.0 -> 1.26.0`) version pins across companion docs and packaging tests if `skills/autonomous-ai-agents/autonomous-implementation-review/**` is modified.
- Focused tests proving `docs/worker-runtime.md` is covered by `openspec-mechanical-companions` and Direct-CLI export handles >64 KiB files (or keeps all repo files under the enforced limit).

## Hard Invariants
- Keep `skills/autonomous-ai-agents/autonomous-implementation-review` at `<= 50` files (currently `50 / 50` — add zero new files inside this skill) and every core script `<= 55,000` bytes.
- Keep all promoted specs `<= 45,000` bytes.
- Preserve whole-file byte sealing, secret/path scanning, and exact-head custody in Direct-CLI review exports.

## Non-Goals
- No changes to the Wave-Train grant schema, review budget model, or `openspec-delivery` core scripts.

## Done Looks Like
- `AGENTS.md` `openspec-mechanical-companions` includes `docs/worker-runtime.md` with a regression check against packaging tests.
- Direct-CLI `review-candidate.mjs --prepare` succeeds cleanly on changes touching `docs/openspec-workflow.md` and `tests/review-direct.test.mjs`.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass.
