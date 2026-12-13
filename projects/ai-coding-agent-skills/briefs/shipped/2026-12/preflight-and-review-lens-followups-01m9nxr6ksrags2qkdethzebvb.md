---
title: Change Brief — Preflight ratchet and planning-lens review follow-ups
type: brief
project: ai-coding-agent-skills
slug: preflight-and-review-lens-followups
change_id: preflight-and-review-lens-followups-01m9nxr6ksrags2qkdethzebvb
github_issue: 880
lane: shipped
status: shipped
stage: implementing
prs: "882, 884"
next_action: Driver W123-A running propose -> finish-ready
priority: 90
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/check-candidate-contracts.mjs, tests/check-candidate.test.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-receipt.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, docs/claude-reviewer.md, docs/openspec-review-configuration.md, tests/review-candidate.test.mjs
scope_specs: delivery-preflight-automation, contained-independent-review
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 3582aa174578637b69fa4fd267c634c802a9e4ea
receipt_sha256: none
summary: "Preflight one-way ratchet, split preflight scenario, ratchet boundary test, planning-rubric negative/legacy replay tests and historical rubric set, AgY regeneration docs, worker-handoff authority order"
---

# Change Brief: Preflight ratchet and planning-lens review follow-ups

## Goal

Fix every concrete low finding from the independent reviews of #874 (SKILL.md size cap) and #878 (planning review lenses). Operator directive, 2026-12-12: "fix all the findings".

## Findings to fix

From #874 (R1 on `6ca371e8`):

1. The `openspec-delivery` ratchet is a fixed constant (30,154 B), so it does not tighten when the file shrinks. Make `check-candidate` fail when a ratchet ceiling is above the skill's current size, so a ratchet must be lowered in the same change that shrinks the file. A one-way ratchet with no slack. Document this in the error message and in `AGENTS.md`.
2. The canonical `delivery-preflight-automation` scenario "OpenSpec Delivery cannot grow" puts two WHEN/THEN pairs in one scenario. Split it into a pass scenario and a fail scenario with a MODIFIED delta.
3. Add a boundary test: a non-ratcheted skill at exactly 24,000 B, beside a ratcheted one, keeps its own default ceiling.

From #878 (R1 on `0a13a8df`):

4. Add a negative test proving a candidate-mode launch that carries `planningRubric` is rejected, and a test for a fallback launch that carries the marker.
5. Document that static AgY approach qualifications bind a per-packet `promptSha256` and must be regenerated after a planning-prompt change (for example, the lenses), in the reviewer docs.
6. Make the legacy non-Direct-CLI (Hermes/Pi) packet route record `planningRubric` in its launch evidence, so the rubric version is visible on every route. Keep old receipts byte-compatible.
7. In `worker-handoff.md`, put the scope/authority sentence before the lens guidance.

## Hard Invariants

- Existing pinned receipts and prompts replay byte-for-byte.
- No existing skill fails `check-candidate` on `origin/main` content. 0 new headroomAlerts.
- `openspec-delivery/SKILL.md` must not grow.
- Lens authority is unchanged: advisory unless charter drift or unimplementable ambiguity.

## Non-Goals

- Shrinking `openspec-delivery/SKILL.md`.
- Editing archived changes (`openspec/changes/archive/` is immutable; the #875 `design.md` wording finding stays as recorded).

## Done Looks Like

- Every finding above is fixed with a test or doc change. `check-candidate` and the targeted tests pass.
