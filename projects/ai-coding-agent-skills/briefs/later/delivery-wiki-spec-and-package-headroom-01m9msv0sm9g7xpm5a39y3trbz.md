---
title: Change Brief — Relieve delivery-wiki Spec (31,997 B) and wiki-delivery-sync (38/38 Files) Headroom
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-and-package-headroom
change_id: delivery-wiki-spec-and-package-headroom-01m9msv0sm9g7xpm5a39y3trbz
github_issue: null
lane: later
status: ready
stage: brief
track: loop-improvement
priority: 82
depends_on: none
scope_paths: openspec/specs/delivery-wiki, AGENTS.md, tests/well-known-skills.test.mjs, tests/claude-packaging.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-12
---

# Change Brief: Relieve `delivery-wiki` Spec (`31,997 B`) & `wiki-delivery-sync` (`38/38` Files) Headroom

## Goal

Follow-up to Wave 105 (`wave-2026-12-12-w105`, superseding raw `wave-headroom-near-miss-01m9krs900n6x2tndndmc42q87`) addressing the two remaining headroom pinch points observed at archive closeout:

1. **Relieve `openspec/specs/delivery-wiki/spec.md` (`31,997 B` — only `3 B` below `32,000 B`):**
   - Author concise `## MODIFIED Requirements` OpenSpec delta(s) tightening verbose prose inside `delivery-wiki/spec.md` without dropping any requirement, scenario, `SHALL` obligation, or `only` exclusivity constraint, bringing projected size cleanly below `30,000 B` (`>= 2,000 B` headroom).
2. **Unlock file headroom on `wiki-delivery-sync` (`38/38` files -> `<= 42` files under Hermes's `50`-file limit):**
   - Align `wiki-delivery-sync` with the Wave 105 `openspec-delivery` (`44/46`) and `autonomous-implementation-review` (`42/45`) headroom pattern by raising its file ceiling from `38` to `42` files in `openspec/specs/delivery-wiki/spec.md` (via delta), `AGENTS.md`, `tests/well-known-skills.test.mjs`, and `tests/claude-packaging.test.mjs`.

## Scope

1. OpenSpec delta for `openspec/specs/delivery-wiki/spec.md`
2. `AGENTS.md`, `tests/well-known-skills.test.mjs`, `tests/claude-packaging.test.mjs`
3. OpenSpec change artifacts under `openspec/changes/delivery-wiki-spec-and-package-headroom-01m9msv0sm9g7xpm5a39y3trbz/`

## Hard Invariants

- Do NOT edit `openspec/specs/**` directly (`main_spec_edits` rule); preserve all normative `SHALL` obligations, `only` counts, and scenario headings (`0` `spec-semantic-lint` errors).
- Keep projected `delivery-wiki/spec.md` strictly `< 30,000 B` and preserve Hermes's `50`-file ceiling.
