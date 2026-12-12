---
title: Change Brief — Relieve delivery-wiki Spec (31,997 B) and wiki-delivery-sync (38/38 Files) Headroom
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-and-package-headroom
change_id: delivery-wiki-spec-and-package-headroom-01m9msv0sm9g7xpm5a39y3trbz
github_issue: 802
prs: "804, 806"
lane: shipped
status: shipped
stage: archived
summary: "Relieve delivery-wiki Spec (31,997 B) and wiki-delivery-sync (38/38 Files) Headroom"
track: loop-improvement
priority: 95
depends_on: none
worktree_head: 6d8ba1b6
next_action: Wave 107-A Driver implementing delivery-wiki spec headroom, 42-file limit, and check-candidate-contracts fixes
scope_paths: openspec/specs/delivery-wiki, AGENTS.md, scripts/check-candidate-contracts.mjs, tests/check-candidate.test.mjs, tests/well-known-skills.test.mjs, tests/claude-packaging.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: df8bc6f7
receipt_sha256: none
---

# Change Brief: Relieve `delivery-wiki` Spec (`31,997 B`) & `wiki-delivery-sync` (`38/38` Files) Headroom

## Goal

Follow-up to Wave 105 (`wave-2026-12-12-w105`, superseding raw `wave-headroom-near-miss-01m9krs900n6x2tndndmc42q87`) and Wave 106-B (`#798`) addressing the remaining `delivery-wiki` headroom pinch points and `check-candidate-contracts.mjs` R1 advisories:

1. **Relieve `openspec/specs/delivery-wiki/spec.md` (`31,997 B` — only `3 B` below `32,000 B`):**
   - Author concise `## MODIFIED Requirements` OpenSpec delta(s) tightening verbose prose inside `delivery-wiki/spec.md` without dropping any requirement, scenario, `SHALL` obligation, or `only` exclusivity constraint, bringing projected size cleanly below `30,000 B` (`>= 2,000 B` headroom).
2. **Unlock file headroom on `wiki-delivery-sync` (`38/38` files -> `<= 42` files under Hermes's `50`-file limit):**
   - Align `wiki-delivery-sync` with the Wave 105 `openspec-delivery` (`44/46`) and `autonomous-implementation-review` (`42/45`) headroom pattern by raising its file ceiling from `38` to `42` files in `openspec/specs/delivery-wiki/spec.md` (via delta), `AGENTS.md`, `scripts/check-candidate-contracts.mjs`, `tests/check-candidate.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/claude-packaging.test.mjs`.
3. **Close Wave 106-B (`#798`) Claude Opus 5.5 R1 low-severity `check-candidate-contracts.mjs` advisories:**
   - Scope the `warn at N` / `warning at N` script-headroom assertion so unrelated warnings (e.g., a spec headroom warning at `38,250 bytes`) do not fail falsely, while catching both comma-formatted and unformatted legacy script caps (`42,000`, `42000`, `42 KB`, `41,500`, `41500`, `37,500`, `37500`, `38,500`, `38500`).
   - Allow `skills/delivery-operations/AGENTS.md` to document package limits for both `wiki-delivery-sync` (`42`) and `release-train-supervisor` (e.g., `23`/`25`) instead of rejecting any package count other than `wiki-delivery-sync`'s ceiling.
   - Add focused regression tests in `tests/check-candidate.test.mjs`.

## Scope

1. OpenSpec delta for `openspec/specs/delivery-wiki/spec.md`
2. `AGENTS.md`, `scripts/check-candidate-contracts.mjs`, `tests/check-candidate.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/claude-packaging.test.mjs`
3. OpenSpec change artifacts under `openspec/changes/delivery-wiki-spec-and-package-headroom-01m9msv0sm9g7xpm5a39y3trbz/`

## Hard Invariants

- Do NOT edit `openspec/specs/**` directly (`main_spec_edits` rule); preserve all normative `SHALL` obligations, `only` counts, and scenario headings (`0` `spec-semantic-lint` errors, `0` standalone `\bMUST\b` tokens).
- Keep projected `delivery-wiki/spec.md` strictly `< 30,000 B` and preserve Hermes's `50`-file ceiling.
- Do NOT touch `scripts/spec-semantic-lint.mjs`, `tests/openspec-metadata.test.mjs`, `openspec/specs/native-test-scheduling`, or `openspec/specs/contained-independent-review` (100% disjoint from Wave 107-B `spec-semantic-lint-setext-and-spec-headroom-01m9mv9yn40fhfm96ynfaqbg0k`).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/well-known-skills.test.mjs,tests/claude-packaging.test.mjs,tests/openspec-metadata.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
