---
title: Change Brief — SKILL.md Size Cap for All Skills
type: brief
project: ai-coding-agent-skills
slug: skill-body-size-cap-for-all-skills
change_id: skill-body-size-cap-for-all-skills-01m9nq5y4zpnhaqzfkvmbjzwj4
github_issue: 873
lane: shipped
status: shipped
stage: implementing
prs: "874, 876"
next_action: Driver W121-B running propose -> finish-ready
priority: 60
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/check-candidate-contracts.mjs, tests/check-candidate.test.mjs, AGENTS.md, CHANGELOG.md
scope_specs: delivery-preflight-automation
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 27c32bf9
receipt_sha256: none
summary: "Default 24,000 B SKILL.md cap with 85% warning for every packaged skill; fail-only ratchet for openspec-delivery at 30,154 B"
---

# Change Brief: SKILL.md Size Cap for All Skills

## Goal

Extend `check-candidate` so that every packaged `SKILL.md` has a fail cap and a headroom warning, not just `autonomous-implementation-review` (6,499 characters today). The default ceiling follows EGM's tested 24,000-byte skill-body limit. Any skill already above the default gets an explicit per-skill ratchet ceiling at its current size, so the check passes today and the skill cannot grow further.

## Problem Statement

`check-candidate.mjs` records `skillChars` for every skill but caps only the reviewer skill. `openspec-delivery/SKILL.md` is about 30 KB and `wiki-delivery-sync/SKILL.md` about 16 KB, both with no ceiling. A SKILL.md body is loaded into the agent's context on every use, so unbounded growth raises token cost and lowers instruction adherence for every Driver turn.

## Scope

1. Add a default per-skill `SKILL.md` cap with a headroom warning at 85%. Keep the existing stricter reviewer cap.
2. Add explicit per-skill ratchet entries, at the current measured size, for any skill above the default. Each entry carries a short rationale.
3. Add tests for the default cap, ratchet entries, warning emission and `headroomAlerts` reporting.
4. Document the cap in `AGENTS.md`.

## Hard Invariants

- The check is deterministic, offline and fast.
- No existing skill fails on introduction: ratchets start at current sizes.
- The existing reviewer cap and the spec/script byte caps are unchanged.

## Non-Goals

- Splitting or shrinking `openspec-delivery/SKILL.md`. If the ratchet produces real pressure later, that is a separate brief, under the anti-self-perpetuation rule.

## Done Looks Like

- Every packaged skill has an enforced SKILL.md ceiling, with zero new headroom alerts at introduction.
- `npm test` and `check-candidate` pass.
