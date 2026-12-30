---
title: "Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling"
type: brief
project: ai-coding-agent-skills
slug: dual-model-brief-review-and-dedupe-gate
change_id: dual-model-brief-review-and-dedupe-gate-01mb3r948353jpwdqk2qchv5pz
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-review-gates.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/references/brief-custody.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, openspec/specs/project-brief-review-gate/spec.md, tests/wiki-review-gates.mjs, tests/wiki-brief-grooming.mjs, tests/delivery-operations-briefs-intake.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: project-brief-review-gate
lane: later
status: brief
stage: brief
priority: 11
depends_on: none
prs: []
next_action: "Dual-model re-verify refined brief and promote to Wave 58"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling

> Converts manual two-model `later -> next` brief review and digest-bound attestation recording into a deterministic CLI workflow owned cleanly under `project-brief-review-gate` (shared release companions merge via `PROJECT.md` `parallel_companions`).

## Goal

1. Extend `wiki-review-gates.mjs` (`brief_review_gate`, preserving existing `none` and `required` modes and 5-field `brief-review-hash` compatibility) to support `brief_review_gate: dual` using **scalar frontmatter fields only** (`brief_review_status`/`_by`/`_at`/`_sha256` plus `brief_review_2_status`/`_by`/`_at`/`_family`/`_sha256`, plus optional `brief_review_family` on slot 1 — preserving `brief-scalar` no-list rules):
   - Promotion to `next/` or `now/` requires **two current affirmative `approved` outcomes** bound to the exact current `brief_review_sha256`, with distinct normalized reviewer identities and distinct normalized model families.
   - Any non-approved outcome (`changes_requested`/`rejected`/`revoked`), conflicting/malformed record, stale digest (`brief_review_stale`), duplicate identity/family, or older runtime unfamiliar with `dual` MUST fail closed.
2. Add a `brief-review-record` CLI subcommand (implemented in `wiki-review-gates.mjs` with thin dispatch in `wiki.mjs` — keeping `wiki-briefs.mjs` untouched at 899 lines) with complete write custody:
   - Requires full-file `--expected-sha` compare-and-swap (preventing concurrent attestation overwrites that share the same 5-field review digest), safe path/identity validation, `--dry-run` write-free preview, atomic write preserving unrelated fields, and rejection of contributor-injected review fields in `wiki-contribution-intake.mjs` and `wiki-check.mjs`.
3. Add new advisory dual-review grooming checks under `project-brief-review-gate` (in `wiki-brief-grooming.mjs`, without altering `delivery-wiki/spec.md`'s existing `Offline backlog audit` requirement): broad directory-prefix scope warnings, companion-aware overlap annotations, and advisory semantic-duplicate signals for `later/`-vs-`later/` review packets.

## Scope

- Update `wiki-review-gates.mjs`, `wiki-brief-grooming.mjs`, `wiki-contribution-intake.mjs`, `wiki-check.mjs`, `wiki.mjs`, `wiki-help.mjs`, `references/brief-custody.md`, `wiki-delivery-sync/SKILL.md`, `openspec/specs/project-brief-review-gate/spec.md`, and `tests/wiki-review-gates.mjs`, `tests/wiki-brief-grooming.mjs`, `tests/delivery-operations-briefs-intake.test.mjs`, plus pre-approved mechanical companions (shared companions follow `PROJECT.md` `parallel_companions` union-merge recipes).
- Keep `wiki-briefs.mjs`, `release-train-supervisor/SKILL.md`, and `openspec/specs/delivery-wiki/spec.md` out of scope.

## Hard Invariants

- Preserve `none` and `required` `brief_review_gate` behavior, scalar-only frontmatter (`brief-scalar`), and existing 5-field `brief-review-hash` compatibility; unknown `brief_review_gate` values fail closed.
- Require **two affirmative `approved` attestations** for the exact current digest with distinct normalized reviewer identities and model families (explicitly noting that offline CLI family labels are advisory without external receipts, while digest binding, affirmative outcomes, distinctness, and `--expected-sha` full-file CAS are strictly enforced).
- Reject contributor-injected review metadata at intake (`wiki-contribution-intake.mjs`), keep semantic duplicate signals strictly advisory (never suppressing real path/spec conflicts), and verify every changed packaged script stays **`<= 900` lines AND `<= 50,000` bytes** (`wiki-delivery-sync <= 60` files).

## Non-Goals

- Running automated model inference inside `wiki-check.mjs` or `wiki-brief-grooming.mjs` (offline/deterministic only).
- Modifying `wiki-briefs.mjs`, `openspec/specs/delivery-wiki/spec.md`, or `release-train-supervisor/SKILL.md`.

## Done Looks Like

- `brief_review_gate: dual` enforces two current affirmative digest-bound approvals across `brief-move`, `wave-plan`, `brief-audit`, and `wiki-check`; `brief-review-record` enforces full-file `--expected-sha` CAS, dry-run preview, atomic scalar writes, and intake injection rejection; all unit tests and `check:candidate` pass with every script `<= 900` lines and `<= 50,000` bytes.
