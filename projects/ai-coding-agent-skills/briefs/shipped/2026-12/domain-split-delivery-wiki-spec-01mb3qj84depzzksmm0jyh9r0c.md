---
title: "Change Brief — Split monolithic delivery-wiki spec along domain boundaries for higher parallelism"
type: brief
project: ai-coding-agent-skills
slug: domain-split-delivery-wiki-spec
change_id: domain-split-delivery-wiki-spec-01mb3qj84depzzksmm0jyh9r0c
github_issue: "1253"
scope_paths: openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-context/spec.md, openspec/specs/delivery-wiki-recap/spec.md, openspec/specs/delivery-wiki-planning/spec.md, tests/openspec-metadata.test.mjs
scope_specs: delivery-wiki, delivery-wiki-context, delivery-wiki-recap, delivery-wiki-planning
lane: shipped
status: shipped
stage: review
priority: 10
depends_on: none
brief_review_status: approved
brief_review_by: "codex/gpt-6.3-astra + agy/claude-opus-5-5-high"
brief_review_at: 2026-12-30
brief_review_sha256: e0fa052c9dd2adc063e76790303f7466e51b683d9a0502cd90360da740d94791
prs: "1255, 1256"
next_action: "Watch PR #1255 CI checks (3737103a, Stage 2 R1 + Neon APPROVE), merge via Refinery, archive, and brief-ship"
worktree_head: 3737103a02b83c567abf79a041b6f24a03d1d456
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 7c0c191fbc0495780b3087243c954925019e638c
review_gates_required: none
receipt_sha256: none
summary: "Split monolithic delivery-wiki spec into delivery-wiki, delivery-wiki-context, delivery-wiki-recap, and delivery-wiki-planning (38 requirements, 121 scenarios)"
---

# Change Brief — Split monolithic delivery-wiki spec along domain boundaries for higher parallelism

> Removes the `40,505`-byte `openspec/specs/delivery-wiki/spec.md` single-file contention and headroom bottleneck (above the `38,250`-byte warning threshold after `supervisor-stage-context-compiler` shipped) so concurrent `wiki-delivery-sync` briefs can execute in parallel in Wave 59+.

## Goal

Split cohesive requirement domains out of `openspec/specs/delivery-wiki/spec.md` into three dedicated capability specs (`delivery-wiki-context`, `delivery-wiki-recap`, `delivery-wiki-planning`) while keeping `project-brief-review-gate` under its existing independent capability and preserving 100% requirement traceability and normalized requirement/scenario semantics verbatim.

## Scope

- Author native OpenSpec change deltas under `openspec/changes/<change_id>/specs/`:
  - `REMOVED` deltas (each with explicit `Reason` and `Migration`) in `openspec/changes/<change_id>/specs/delivery-wiki/spec.md`.
  - `ADDED` deltas (each with a `## Purpose` section) in `openspec/changes/<change_id>/specs/delivery-wiki-context/spec.md`, `delivery-wiki-recap/spec.md`, and `delivery-wiki-planning/spec.md`.
- **Deterministic requirement allocation (agreed upfront):**
  - `delivery-wiki-context`: Supervisor stage-context compiler (`wiki.mjs context`), boot projection, completeness markers, and read-only context compilation requirements.
  - `delivery-wiki-recap`: Wave recap, friction mining, drift audit orchestration, pitfalls audit/budget, and retrospective evidence requirements.
  - `delivery-wiki-planning`: `wave-plan`, `overlap-check`, `parallel_companions`, `Offline backlog audit`, `Guarded backlog changes`, and readiness-lint planning requirements.
  - `delivery-wiki`: Core vault structure, brief lifecycle (`brief-new`/`brief-move`/`brief-ship`), `reconcile`, `view`, `doctor`, and managed runtime baseline requirements.
- Include a complete before-and-after requirement-name, scenario-count, and normalized-text-hash traceability table in `design.md` proving zero omissions, zero duplicate ownership, and zero weakened assertions.
- Verify no existing tests, docs, or drift-audit fixtures break on moved requirement paths; update `tests/openspec-metadata.test.mjs` only if capability/metadata checks require it (keep `scripts/check-candidate.mjs` generic limits untouched).
- Verify canonical `openspec/specs/delivery-wiki*.md` projections via `check:candidate` `archive_projection` and post-archive validation; downstream wiki-side `scope_specs` rebinding happens separately in the wiki repo after archive.

## Hard Invariants

- Preserve every existing requirement, scenario, security rule, and normative contract byte-for-byte in meaning during the split (zero weakened assertions, duplicate ownership, or silent omissions).
- Keep all four projected/canonical spec files comfortably below warning headroom (`< 38,250` bytes).
- Zero runtime CLI or skill code changes.

## Non-Goals

- Changing runtime CLI behavior, altering `scripts/limits.json`, or modifying `openspec/specs/project-brief-review-gate/spec.md`.

## Done Looks Like

- Change-local `REMOVED`/`ADDED` deltas validate cleanly with `openspec validate --all --strict` and `npm run validate:openspec -- --require-issue`; projected post-archive specs (`delivery-wiki`, `delivery-wiki-context`, `delivery-wiki-recap`, `delivery-wiki-planning`) all sit `< 38,250` bytes with complete normalized traceability in `design.md`; `npm test` and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero `delivery-wiki` headroom alerts.
