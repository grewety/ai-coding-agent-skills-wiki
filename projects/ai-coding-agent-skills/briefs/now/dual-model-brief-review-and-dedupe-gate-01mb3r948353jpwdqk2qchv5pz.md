---
title: "Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling"
type: brief
project: ai-coding-agent-skills
slug: dual-model-brief-review-and-dedupe-gate
change_id: dual-model-brief-review-and-dedupe-gate-01mb3r948353jpwdqk2qchv5pz
github_issue: "1262"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-review-gates.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/references/brief-custody.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, openspec/specs/project-brief-review-gate/spec.md, tests/wiki-review-gates.mjs, tests/wiki-brief-grooming.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: project-brief-review-gate
lane: now
status: active
stage: proposing
priority: 11
depends_on: none
brief_review_status: approved
brief_review_by: "codex/gpt-6.3-astra + agy/claude-opus-5-5-high"
brief_review_at: 2026-12-30
brief_review_sha256: 2170e3c3363769290196aaf273bb2939c2b17ee1bac5fdb36d8077622e4f4233
prs: []
next_action: "Phase 1 proposing in change/dual-model-brief-review-and-dedupe-gate-01mb3r948353jpwdqk2qchv5pz (#1262)"
worktree_head: 39adfd3a00000000000000000000000000000000
updated: 2026-12-30
---

# Change Brief — Enforce hash-bound dual-model brief review and backlog dedupe in wiki tooling

> Converts manual two-model `later -> next` brief review and digest-bound attestation recording into a deterministic CLI workflow owned cleanly under `project-brief-review-gate` (shared release companions merge via `PROJECT.md` `parallel_companions`).

## Goal

1. Extend `wiki-review-gates.mjs` (`brief_review_gate`, preserving existing `none` and `required` modes and 5-field `brief-review-hash` compatibility) to support `brief_review_gate: dual` using **scalar frontmatter fields only** (`brief_review_status`/`_by`/`_at`/`_family`/`_sha256` plus `brief_review_2_status`/`_by`/`_at`/`_family`/`_sha256` — preserving `brief-scalar` no-list rules):
   - `brief_review_family` remains optional under legacy `none`/`required` modes, and is **mandatory** (missing, blank, or malformed values fail closed with a specific reason) alongside `brief_review_2_family` under `dual` mode.
   - Promotion to `next/` or `now/` requires **two current affirmative `approved` outcomes** bound to the exact current `brief_review_sha256`, with distinct normalized reviewer identities and distinct normalized model families.
   - Any non-approved outcome (`changes_requested`/`rejected`/`revoked`), conflicting/malformed record, stale digest (`brief_review_stale`), duplicate identity/family, missing family, or older runtime unfamiliar with `dual` MUST fail closed.
2. Add a `brief-review-record` CLI subcommand (registered in `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs` `wikiSubcommands` for CLI admission and `wiki-check-hygiene.mjs` doc hygiene, implemented in `wiki-review-gates.mjs` with thin dispatch in `wiki.mjs` — keeping `wiki-briefs.mjs` untouched at 899 lines) with complete write custody:
   - Requires full-file `--expected-sha` compare-and-swap (preventing concurrent attestation overwrites that share the same 5-field review digest), safe path/identity validation, `--dry-run` write-free preview, atomic write preserving unrelated fields, and rejection of contributor-injected review fields in `wiki-contribution-intake.mjs` and `wiki-check.mjs`.
3. Add new advisory dual-review grooming checks under `project-brief-review-gate` (in `wiki-brief-grooming.mjs`, without altering `delivery-wiki/spec.md`'s existing `Offline backlog audit` requirement): broad directory-prefix scope warnings, companion-aware overlap annotations, and advisory semantic-duplicate signals for `later/`-vs-`later/` review packets.

## Scope

- Update `lib.mjs` (`wikiSubcommands`), `scaffold.mjs` (version bump companion only), `wiki-review-gates.mjs`, `wiki-brief-grooming.mjs`, `wiki-contribution-intake.mjs`, `wiki-check.mjs`, `wiki.mjs`, `wiki-help.mjs`, `references/brief-custody.md`, `wiki-delivery-sync/SKILL.md`, `openspec/specs/project-brief-review-gate/spec.md`, and `tests/wiki-review-gates.mjs`, `tests/wiki-brief-grooming.mjs`, `tests/delivery-operations-briefs-intake.test.mjs`, plus the full `wiki-delivery-sync` mechanical companion set from root `AGENTS.md` (shared companions follow `PROJECT.md` `parallel_companions` union-merge recipes).
- Keep `wiki-briefs.mjs`, `release-train-supervisor/SKILL.md`, and `openspec/specs/delivery-wiki/spec.md` out of scope.

## Hard Invariants

- Preserve `none` and `required` `brief_review_gate` behavior, scalar-only frontmatter (`brief-scalar`), and existing 5-field `brief-review-hash` compatibility; unknown `brief_review_gate` values fail closed.
- Under `dual` mode, require **two affirmative `approved` attestations** for the exact current digest with mandatory non-empty `brief_review_family` and `brief_review_2_family`, distinct normalized reviewer identities, and distinct normalized model families (explicitly noting that offline CLI family labels are advisory without external receipts, while digest binding, affirmative outcomes, family presence/distinctness, and `--expected-sha` full-file CAS are strictly enforced).
- Reject contributor-injected review metadata at intake (`wiki-contribution-intake.mjs`), keep semantic duplicate signals strictly advisory (never suppressing real path/spec conflicts), and verify every changed packaged script stays **`<= 900` lines AND `<= 50,000` bytes** (`wiki-delivery-sync <= 60` files).

## Non-Goals

- Running automated model inference inside `wiki-check.mjs` or `wiki-brief-grooming.mjs` (offline/deterministic only).
- Modifying `wiki-briefs.mjs`, `openspec/specs/delivery-wiki/spec.md`, or `release-train-supervisor/SKILL.md`.

## Done Looks Like

- `brief_review_gate: dual` enforces two current affirmative digest-bound approvals with mandatory distinct `brief_review_family` / `brief_review_2_family` across `brief-move`, `wave-plan`, `brief-audit`, and `wiki-check`; `brief-review-record` is registered in `lib.mjs` `wikiSubcommands` and enforces full-file `--expected-sha` CAS, dry-run preview, atomic scalar writes, and intake injection rejection; all unit tests and `check:candidate` pass with every script `<= 900` lines and `<= 50,000` bytes.
