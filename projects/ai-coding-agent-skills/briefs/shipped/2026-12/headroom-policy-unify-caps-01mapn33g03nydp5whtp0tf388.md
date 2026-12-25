---
title: "Change Brief — Headroom Phase 1 — Unify spec caps, decouple file counts, and codify no-quality-degradation rule"
type: brief
project: ai-coding-agent-skills
slug: headroom-policy-unify-caps
change_id: headroom-policy-unify-caps-01mapn33g03nydp5whtp0tf388
github_issue: "1011"
lane: shipped
status: shipped
stage: finish-ready
prs: "1013, 1015"
track: architecture
priority: 95
depends_on: none
scope_paths: AGENTS.md, CONTRIBUTING.md, scripts/check-candidate-contracts.mjs, scripts/archive-change.mjs, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, skills/delivery-operations/AGENTS.md, tests/check-candidate.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-integration, delivery-wiki, release-train-supervision
next_action: "Awaiting Decision Card J finish authority (PR, CI, merge, archive, ship)"
worktree_head: 5755d931d51aecc94ba6d059d9e1600fc2a7a6fd
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 08f97822430188873fa364e3c1421e9d97cc5417
receipt_sha256: none
summary: "Phase 1 headroom redesign: unified spec caps (38250/45000), shared 60-file packageFileMaximum, standing rules 8-10 in AGENTS.md and CONTRIBUTING.md (#1011, PR #1013/#1015)"
---

# Change Brief: Headroom Phase 1 — Unify spec caps, decouple file counts, and codify no-quality-degradation rule

## Goal

Eliminate immediate cap-induced quality degradation pressure without sacrificing maintainability or context hygiene, and codify the standing rule that **quality degradation is never acceptable to satisfy a headroom cap**.

## Background (Measured on `main` `03ab672c`)

- Tighter hand-maintained per-spec rules (`release-train-supervision` `34,000 / 34,000` B, `openspec-integration` `34,495 / 34,500` B, `delivery-wiki` `35,932 / 36,000` B) sit far below the actual `check-candidate-contracts.mjs` hard gate (`45,000` B) and forced wording compression that dropped invariants during Wave 4 review.
- `wiki-delivery-sync` has 3 scripts within 302 B of the `46,000` B warn (`wiki-env-probe.mjs` `45,871` B, `wiki-check.mjs` `45,719` B, `wiki-contribution-intake.mjs` `45,698` B) while the package only has 2 file slots left (`40/42`). `openspec-delivery` is `45/46` files and `autonomous-implementation-review` is `44/45` files.

## Scope

- Codify the standing anti-quality-degradation policy in `AGENTS.md` and `CONTRIBUTING.md`: when a cap blocks clarity, invariants, or clean modular extraction, **do not compress prose, drop invariants, use terse names, or cram unrelated code into one file** — refactor, split along domain boundaries, or evolve the cap mechanism instead.
- Retire the tighter per-spec prose caps (`34,000`, `34,500`, `36,000`) in favor of one unified spec policy aligned with `check-candidate-contracts.mjs` (`38,250` B warn / `45,000` B fail, or bumped clearly if justified for cohesion).
- Decouple modularity from tight package file counts for `openspec-delivery` (`46`), `autonomous-implementation-review` (`45`), and `wiki-delivery-sync` (`42`) by raising them to a generous sanity ceiling (e.g., `60` files) or replacing them with a packaged-byte budget plus sanity file cap so extracting a helper module is always cheaper than bloating a near-46 KB script.
- Update `check-candidate-contracts.mjs`, `tests/check-candidate.test.mjs`, and `tests/documentation.test.mjs` to match.

## Hard Invariants

- Do **not** weaken `AGENTS.md`'s context-window budget (`32,768` B hard ceiling) or `SKILL.md`'s activation budget (`5,500` chars).
- Keep `check-candidate-sinks.mjs` bounded (`55,000` B per scanned script).
- Keep `spec-semantic-lint.mjs` and `openspec validate --all --strict` passing without dropping any existing normative invariant.
- Quality degradation (dropped invariants, prose golfing, ad hoc indentation, cramming unrelated code) is explicitly disallowed.

## Non-Goals

- Moving version pins and cap prose out of `AGENTS.md` into a single JSON source (Phase 2: `headroom-single-source-limits-01mapn381r3q3khyk8mvn0ct4g`).
- Physically splitting specs or the 3 near-46 KB `wiki-*.mjs` scripts (Phase 3: `headroom-domain-splits-01mapn3ckpmca6619f1qs95ags`).

## Done Looks Like

- All specs use one unified cap rule; tight `34k`/`34.5k`/`36k` doc rules are gone.
- Extracting helper modules in `openspec-delivery`, `autonomous-implementation-review`, and `wiki-delivery-sync` is no longer blocked by 1–2 remaining file slots.
- Standing no-quality-degradation policy is recorded and enforced in repository guidance and tests.
- `npm test`, `npm run build`, `openspec validate --all --strict`, and `npm run check:candidate` pass.
