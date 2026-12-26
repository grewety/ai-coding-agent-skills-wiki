---
title: Wave feedback — headroom near miss
type: brief
project: ai-coding-agent-skills
slug: wave-headroom-near-miss
change_id: wave-headroom-near-miss-01maqtbb00nbjvgsmtsjbtqa97
github_issue: "1060"
lane: shipped
status: shipped
stage: pr-open
prs: "1062, 1064"
priority: 12
depends_on: none
gate: full-delivery
track: loop-improvement
scope_paths: openspec/specs/delivery-wiki/spec.md, openspec/specs/release-train-supervision/spec.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/
scope_specs: delivery-wiki, release-train-supervision
worktree_head: 3df50815
next_action: "Watching PR #1062 CI checks"
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 0080473c771e869dbcb61ab95a75811eb36b0bac
review_gates_required: none
receipt_sha256: none
summary: "Split delivery-wiki and release-train-supervision specs into delivery-wiki-onboarding and herdr-supervision (<=33.6 KB each), trimmed wiki-delivery-sync/SKILL.md to 17,375 B (1.39.4), and synced delivery-operations 1.49.3"
---

# Wave feedback — headroom near miss

Address near-cap headroom alerts observed during Wave 16 `check-candidate.mjs` on archive HEAD `743111c9`:

- `openspec/specs/delivery-wiki/spec.md`: `44,977 / 45,000` B (`23` B margin)
- `openspec/specs/release-train-supervision/spec.md`: `44,950 / 45,000` B (`50` B margin)
- `skills/delivery-operations/wiki-delivery-sync/SKILL.md`: `23,823 / 24,000` B (`177` B margin) and `47 / 60` package files
- `skills/software-development/openspec-delivery`: `47 / 60` package files

Wave wave-16 recorded 1 event(s).
Verification record: waves/wave-16/wave-record.json (SHA-256 51300308c74a2f06f38585af1a700372293828a5b3c0780326885860bbdc2b77)
Friction log: waves/wave-16/friction.json (SHA-256 1c2b7292cf055532361d7a9eaed5688089119c84cff8e683fafad319bd0d1016)

## Scope

Split or factor overflowing OpenSpec capabilities (`delivery-wiki`, `release-train-supervision`) and trim/move inline tables out of `wiki-delivery-sync/SKILL.md` into `references/` before the next capability addition hits the `45,000` B / `24,000` B hard limits.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.
