---
title: "Change Brief — Split monolithic delivery-wiki spec along domain boundaries for higher parallelism"
type: brief
project: ai-coding-agent-skills
slug: domain-split-delivery-wiki-spec
change_id: domain-split-delivery-wiki-spec-01mb3qj84depzzksmm0jyh9r0c
github_issue: null
scope_paths: openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-context/spec.md, openspec/specs/delivery-wiki-recap/spec.md, openspec/specs/delivery-wiki-planning/spec.md, scripts/check-candidate.mjs, tests/documentation.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 13
depends_on: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
prs: []
next_action: "Groom and promote right after PR 1246 merges"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Split monolithic delivery-wiki spec along domain boundaries for higher parallelism

> Removes the 40.5 KB `delivery-wiki/spec.md` single-file contention & headroom bottleneck so concurrent `wiki-delivery-sync` briefs can execute in parallel.

## Goal

Split cohesive requirement domains out of `openspec/specs/delivery-wiki/spec.md` (`40,505` bytes after PR #1246, above the `38,250` warning cap and forcing strict serialization across 5+ `later/` briefs) into dedicated capability specs (such as context compilation, recap/pitfalls, and overlap/planning schemas) while preserving 100% requirement traceability and normative text verbatim.

## Scope

- Reorganize `openspec/specs/delivery-wiki/spec.md` into cohesive domain specs (`delivery-wiki-*`), update spec cross-references/metadata checks, and verify byte caps + `openspec validate --all --strict`.
- Update affected open `later/` briefs' `scope_specs` references after archive so downstream waves unlock parallel execution across those newly independent specs.

## Hard Invariants

- Preserve every existing requirement, scenario, security rule, and normative contract byte-for-byte in meaning during the split (zero weakened assertions).
- Keep all resulting spec files below warning headroom (`< 38,250` bytes).

## Non-Goals

- Changing runtime CLI behavior or dropping existing `delivery-wiki` requirements.

## Done Looks Like

- `openspec/specs/delivery-wiki/spec.md` and extracted domain specs are all comfortably below warning headroom, `openspec validate --all --strict` + `check:candidate` pass cleanly with zero headroom alerts on `delivery-wiki`, and previously serialized `wiki-delivery-sync` briefs become mutually parallelizable.
