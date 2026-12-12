---
title: Change Brief — Planning Review Zoom-Out and Comprehension Lenses
type: brief
project: ai-coding-agent-skills
slug: planning-review-zoom-out-and-comprehension-lenses
change_id: planning-review-zoom-out-and-comprehension-lenses-01m9nq5y057hdzm27hbdqrarhv
github_issue: 877
lane: shipped
status: shipped
stage: implementing
prs: "878, 879"
next_action: Driver W122-A running propose -> finish-ready
priority: 80
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/orchestration-core.mjs, skills/software-development/openspec-delivery/references/delivery-policy.md, docs/openspec-review-configuration.md, NOTICE, CHANGELOG.md, .claude-plugin/marketplace.json, tests/
scope_specs: contained-independent-review, openspec-planning-and-freeze
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 4e174403
receipt_sha256: none
summary: "Zoom-Out and Comprehension lenses (EGM, Apache-2.0) in the single planning review packet; advisory unless charter drift or unimplementable ambiguity; legacy prompts replay byte-for-byte"
---

# Change Brief: Planning Review Zoom-Out and Comprehension Lenses

## Goal

Add two named review lenses to the pre-freeze planning review. Each lens is taken from the [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model) (EGM, Apache-2.0):

1. **Zoom-Out (skeptical architect):** flags speculative scope (YAGNI), defensive over-engineering, mechanisms added to refill the backlog, and existing infrastructure the plan should reuse instead of building new.
2. **Comprehension (naive reader):** flags undefined terms, assumed context, and compressed prose that a reader without the conversation cannot follow. Overly dense `SHALL` sentences in capability specs are a known example.

## Problem Statement

`charter-v1` checks a plan against its charter, and open High/Medium findings block. It does not check whether the plan should exist at this size, or whether its text is clear to a fresh reader. This project shows the cost of that gap:

- `2649a6c` had to add an anti-self-perpetuation stop rule.
- `openspec-delivery/SKILL.md` is about 30 KB.
- Some canonical specs (for example, `contained-independent-review`) are written in heavily compressed prose.

EGM's evidence is that fresh reviewers with explicit lenses catch exactly these blind spots, which a self-review by the drafting agent misses.

## Scope

1. Add Zoom-Out and Comprehension rubric sections to the planning review packet prompt. Prefer rubric sections in the existing single `charter-v1` packet. Use a second packet only if evidence shows a single packet dilutes the findings.
2. Map lens findings onto the existing severity model. Zoom-Out and Comprehension findings may block only when they show charter drift or an unimplementable ambiguity; otherwise they are Low/advisory and are recorded for the operator at `finish`.
3. Adapt the lens text from EGM `agents/zoom_out.md`, `agents/comprehension.md` and `resources/document_standards/zoom-out-standard.md`, with Apache-2.0 attribution (NOTICE or an inline source note).
4. Add offline tests proving that the packet carries both lenses and that receipt and verdict parsing are unchanged.

## Hard Invariants

- Packet sealing, hashing, receipts, fresh-session independence and offline replay stay byte-compatible for existing pinned protocols. Only new packets carry the lenses.
- Review spend stays inside the existing automatic cap of `$30.00` / 12 reviews per change.
- Lenses never grant freeze, approval, execution or remote authority.
- No EGM runtime dependency and no plugin install requirement.

## Non-Goals

- Adopting EGM's human-gated five-stage pipeline, its synthesizer, or its brainstorm swarm.
- Applying the lenses to candidate (code) review.
- Rewriting existing specs; Comprehension findings on archived or canonical text become separate briefs.

## Done Looks Like

- The planning review emits lens-tagged findings, and one real change shows at least one Zoom-Out or Comprehension finding (or a clean pass) recorded in its review report.
- Existing receipt replay tests pass unchanged, and `check-candidate` reports zero new headroom alerts.
