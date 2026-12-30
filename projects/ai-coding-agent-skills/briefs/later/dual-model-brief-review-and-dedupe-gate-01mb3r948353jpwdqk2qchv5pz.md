---
title: "Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling"
type: brief
project: ai-coding-agent-skills
slug: dual-model-brief-review-and-dedupe-gate
change_id: dual-model-brief-review-and-dedupe-gate-01mb3r948353jpwdqk2qchv5pz
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-review-gates.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/delivery-wiki/spec.md, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations.test.mjs
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 11
depends_on: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
prs: []
next_action: "Include in dual-model pre-Wave-58 review and promote after PR 1246 merges"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling

> Converts manual two-model `later -> next` brief review and backlog cleanup/deduplication from ad hoc prose into a deterministic, hash-bound CLI workflow.

## Goal

1. Extend `wiki-review-gates.mjs` (`brief_review_gate`) to support a `dual` mode requiring **two independent model/agent reviews** (distinct harness/model families) bound to the brief's exact `brief_review_sha256` (`brief-review-hash`), automatically skipping re-review on untouched approved briefs while immediately flagging `brief_review_stale` whenever any dedupe, cleanup, or overhaul edit changes `title`, `scope_paths`, `scope_specs`, `depends_on`, or `body`.
2. Extend `wiki-brief-grooming.mjs` (`brief-audit` and `revisit`) to detect `later/`-vs-`later/` duplicate/overlapping candidates (including `wave-*` feedback/drift stubs and broad `scope_paths` directory prefixes) and run automatically as the pre-`next/` grooming workflow.
3. Add explicit `brief-review-record` / `brief-review-hash --dual` CLI support so incorporated feedback and dual reviewer attestations live in validated frontmatter without prose-only tracking.

## Scope

- Update `wiki-review-gates.mjs`, `wiki-brief-grooming.mjs`, `wiki.mjs`, `wiki-help.mjs`, `wiki-check.mjs`, `release-train-supervisor/SKILL.md`, `openspec/specs/delivery-wiki/spec.md`, and `tests/delivery-operations-briefs-intake.test.mjs` / `tests/delivery-operations.test.mjs`.

## Hard Invariants

- Never re-review an untouched brief whose content digest still matches its valid dual-review `brief_review_sha256`.
- Any body or frontmatter contract edit (`title`, `scope_paths`, `scope_specs`, `depends_on`, `body`) must invalidate the prior review (`brief_review_stale`) before promotion to `next/`.
- Enforce distinct reviewer families/identities in `dual` mode (fail closed on self-attestation or duplicate reviewer model).

## Non-Goals

- Running automated model inference inside `wiki-check.mjs` or `wiki-brief-grooming.mjs` itself (tools remain offline, deterministic, and read-only on `audit`).

## Done Looks Like

- Projects opting into `brief_review_gate: dual` automatically skip re-reviewing unchanged marked `later/` briefs, automatically trigger re-review when dedupe/overhaul edits a brief, and flag semantic/path overlaps before `brief-move --lane next` promotes briefs into `next/`.
