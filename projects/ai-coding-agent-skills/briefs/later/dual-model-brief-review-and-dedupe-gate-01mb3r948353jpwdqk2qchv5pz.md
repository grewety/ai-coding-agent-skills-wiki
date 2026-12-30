---
title: "Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling"
type: brief
project: ai-coding-agent-skills
slug: dual-model-brief-review-and-dedupe-gate
change_id: dual-model-brief-review-and-dedupe-gate-01mb3r948353jpwdqk2qchv5pz
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-review-gates.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/references/brief-custody.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, openspec/specs/project-brief-review-gate/spec.md, tests/wiki-review-gates.mjs, tests/wiki-brief-grooming.mjs, tests/delivery-operations-briefs-intake.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: project-brief-review-gate
lane: later
status: brief
stage: brief
priority: 11
depends_on: none
prs: []
next_action: "Dual-model verify rewritten brief and promote to Wave 58"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling

> Converts manual two-model `later -> next` brief review and backlog cleanup/deduplication from ad hoc prose into a deterministic, digest-bound CLI workflow under `project-brief-review-gate`.

## Goal

1. Extend `wiki-review-gates.mjs` (`brief_review_gate`, preserving existing `none` and `required` modes and the existing 5-field normalized digest) to support a `dual` mode requiring **two independent review attestations** (distinct normalized reviewer identities and model families, explicit review outcomes, digest binding to `brief_review_sha256`, and stale-write `--expected-sha` rejection), skipping re-review on untouched approved briefs while immediately flagging `brief_review_stale` whenever edits change `title`, `scope_paths`, `scope_specs`, `depends_on`, or normalized `body`.
2. Add a `brief-review-record` CLI subcommand (keeping logic delegated inside `wiki-review-gates.mjs` / `wiki-brief-grooming.mjs` so `wiki-briefs.mjs` stays `<= 900` lines and `wiki.mjs` stays under cap) and update intake stable-field projections (`wiki-contribution-intake.mjs`) and `wiki-check.mjs` allowlists so recording dual review attestations never corrupts admission integrity.
3. Extend `wiki-brief-grooming.mjs` (`brief-audit` and `revisit`, building on its existing `pathsOverlap` scan) with companion-aware reporting, broad directory-prefix detection, and advisory semantic-duplicate signals for `later/`-vs-`later/` backlog grooming (`wave-*` stubs and near-duplicate briefs).

## Scope

- Update `wiki-review-gates.mjs`, `wiki-brief-grooming.mjs`, `wiki-briefs.mjs`, `wiki-contribution-intake.mjs`, `wiki-check.mjs`, `wiki.mjs`, `wiki-help.mjs`, `references/brief-custody.md`, `wiki-delivery-sync/SKILL.md`, `openspec/specs/project-brief-review-gate/spec.md`, and `tests/wiki-review-gates.mjs`, `tests/wiki-brief-grooming.mjs`, `tests/delivery-operations-briefs-intake.test.mjs`, plus pre-approved mechanical companions.
- Keep `release-train-supervisor/SKILL.md` out of scope.

## Hard Invariants

- Preserve existing `none` and `required` `brief_review_gate` behavior and the existing 5-field `brief-review-hash` compatibility.
- Clearly document and enforce that offline CLI family attestation is advisory unless bound to external receipts, while exact `brief_review_sha256` digest binding, distinct normalized reviewer identity/family checks, and fail-closed promotion blocking on stale/missing/duplicate attestations are strictly enforced.
- Semantic duplicate signals remain advisory (never silently dropping briefs); any edit to `title`, `scope_paths`, `scope_specs`, `depends_on`, or normalized `body` invalidates prior approval (`brief_review_stale`) before `next/` or `now/` promotion.
- Respect `wiki-briefs.mjs <= 900` lines, `wiki.mjs <= 50,000` bytes, and `wiki-delivery-sync <= 60` files.

## Non-Goals

- Running automated model inference inside `wiki-check.mjs` or `wiki-brief-grooming.mjs` (tools remain offline, deterministic, and read-only on `audit`).
- Modifying `openspec/specs/delivery-wiki/spec.md` or `release-train-supervisor/SKILL.md`.

## Done Looks Like

- Projects opting into `brief_review_gate: dual` record and verify two distinct digest-bound reviewer attestations via `wiki.mjs`, skip re-review on untouched approved briefs, fail closed on edits/stale digests/duplicate families/missing reviews, and surface companion-aware + broad-prefix + semantic-duplicate grooming signals in `brief-audit` with full unit test coverage and green `check:candidate`.
