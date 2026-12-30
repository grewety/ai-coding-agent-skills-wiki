---
title: "Change Brief — Split monolithic delivery-wiki spec along domain boundaries for higher parallelism"
type: brief
project: ai-coding-agent-skills
slug: domain-split-delivery-wiki-spec
change_id: domain-split-delivery-wiki-spec-01mb3qj84depzzksmm0jyh9r0c
github_issue: null
scope_paths: openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-context/spec.md, openspec/specs/delivery-wiki-recap/spec.md, openspec/specs/delivery-wiki-planning/spec.md, tests/openspec-metadata.test.mjs
scope_specs: delivery-wiki, delivery-wiki-context, delivery-wiki-recap, delivery-wiki-planning
lane: later
status: brief
stage: brief
priority: 10
depends_on: none
prs: []
next_action: "Dual-model verify rewritten brief and promote to Wave 58"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Split monolithic delivery-wiki spec along domain boundaries for higher parallelism

> Removes the `40,505`-byte `openspec/specs/delivery-wiki/spec.md` single-file contention and headroom bottleneck (above the `38,250`-byte warning threshold after `supervisor-stage-context-compiler` shipped) so concurrent `wiki-delivery-sync` briefs can execute in parallel in Wave 59+.

## Goal

Split cohesive requirement domains out of `openspec/specs/delivery-wiki/spec.md` into three dedicated capability specs (`delivery-wiki-context`, `delivery-wiki-recap`, `delivery-wiki-planning`) while keeping `project-brief-review-gate` under its existing independent capability and preserving 100% requirement traceability and normative semantics verbatim.

## Scope

- Use proper OpenSpec `REMOVED` deltas (with `Reason`/`Migration`) in `openspec/specs/delivery-wiki/spec.md` and `ADDED` deltas in new capabilities `openspec/specs/delivery-wiki-context/spec.md`, `openspec/specs/delivery-wiki-recap/spec.md`, and `openspec/specs/delivery-wiki-planning/spec.md`.
- Include a complete before-and-after requirement-name and scenario-count traceability table in `design.md` proving zero omissions, zero duplicate ownership, and zero weakened security assertions.
- Update `tests/openspec-metadata.test.mjs` only if needed for capability/metadata assertions; keep generic `scripts/check-candidate.mjs` limits untouched.
- Downstream wiki-side `scope_specs` rebinding on open `later/` briefs is performed separately in the wiki repo after archive (not product scope).

## Hard Invariants

- Preserve every existing requirement, scenario, security rule, and normative contract byte-for-byte in meaning during the split (zero weakened assertions or silent omissions).
- Keep all four resulting spec files comfortably below warning headroom (`< 38,250` bytes).
- Zero runtime CLI or skill code changes.

## Non-Goals

- Changing runtime CLI behavior, altering `scripts/limits.json`, or modifying `project-brief-review-gate/spec.md`.

## Done Looks Like

- `openspec/specs/delivery-wiki/spec.md`, `delivery-wiki-context/spec.md`, `delivery-wiki-recap/spec.md`, and `delivery-wiki-planning/spec.md` are all `< 38,250` bytes with complete traceability in `design.md` (listing exact requirement IDs owned by each new capability so wiki briefs can rebind cleanly post-archive).
- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm test`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero `delivery-wiki` headroom alerts.
