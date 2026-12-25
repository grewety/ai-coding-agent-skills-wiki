---
title: "Change Brief — Add opt-in per-project brief review gate enforced by wiki-check and wave-plan"
type: brief
project: ai-coding-agent-skills
slug: optional-project-brief-review-gate
change_id: optional-project-brief-review-gate-01mapwa6y6rpcdxf460g2984ej
github_issue: "1028"
lane: shipped
status: shipped
stage: propose
priority: 30
depends_on: backlog-revisit-and-brief-grooming-01mapvqm9fck5nzpxbzf34tvpr
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, docs/delivery-operations.md, tests/
prs: "1029, 1030"
next_action: "Add optional PROJECT.md brief_review_gate: required configuration enforced fail-closed by wiki-check, wave-plan, and brief-move --lane next using canonical SHA-256 review attestation"
worktree_head: null
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 25f91642be00b1dc128fe698647f37feac9f1ff8
receipt_sha256: none
summary: "Added opt-in brief_review_gate/brief_review_rubric enforcement via wiki-review-gates.mjs, canonical SHA-256 attestations covering scope_specs, read-only brief-review-hash, orphan-page exemption, intake admission exclusion, and 1.36.0/1.27.1/1.44.0 versions (#1028, PR #1029/#1030)"
---

# Change Brief: Add opt-in per-project brief review gate enforced by wiki-check and wave-plan

## Goal

Let individual delivery wikis declare a **tool-enforced** (fail-closed) brief/spec review gate in `projects/<name>/PROJECT.md` without modifying managed runtime scripts, breaking `delivery-wiki upgrade`, or adding friction to wikis that leave the gate off.

## Scope

### 1. Opt-in project configuration in `projects/<name>/PROJECT.md`
- Support optional frontmatter keys (default **off** when omitted):
  - `brief_review_gate: none | required` (default `none`).
  - `brief_review_rubric: <vault-relative path>` (optional pointer to a project-local review checklist/rubric preserved by `delivery-wiki upgrade`).
- Reject unknown values of `brief_review_gate` and unsafe/escaping `brief_review_rubric` paths (must stay inside the vault and resolve to a regular file).

### 2. Review attestation frontmatter on briefs
When `brief_review_gate: required`, eligible briefs in `briefs/next/` and `briefs/now/` must carry a valid review attestation recording:
- `brief_review_status: approved`
- `brief_review_by: <reviewer handle or role>`
- `brief_review_at: <YYYY-MM-DD>`
- `brief_review_sha256: <64-hex SHA-256>` computed over the canonical brief body (and stable scope/invariant frontmatter fields: `title`, `scope_paths`, `depends_on`, excluding mutable live fields like `lane`, `status`, `stage`, `updated`, `prs`, `worktree_head`, `next_action`, and the `brief_review_*` fields themselves) so editing a brief's goal/scope/invariants **invalidates the attestation automatically**.

### 3. Fail-closed CLI enforcement (`wiki-briefs.mjs`, `wiki-wave.mjs`, `wiki-check.mjs`)
- **`wiki.mjs brief-move --lane next` / `--lane now`:** When `brief_review_gate: required`, refuse promotion if attestation is missing, not `approved`, or `brief_review_sha256` does not match the current canonical brief digest—emitting a clear actionable remediation message naming the configured `brief_review_rubric` (if present).
- **`wiki.mjs wave-plan`:** Exclude unreviewed or digest-mismatched briefs in `briefs/next/` with an explicit exclusion reason (`brief_review_missing` / `brief_review_stale`) instead of silently scheduling them.
- **`wiki-check.mjs`:** Report invalid `brief_review_gate` / `brief_review_rubric` values and unreviewed/stale briefs in `briefs/next/` or `briefs/now/` cleanly.
- **`wiki.mjs brief-audit` (from Wave 9):** Surface unreviewed or stale-attestation briefs in `later/` and `next/` during backlog revisit.
- Add a deterministic read-only digest helper (e.g., planned `brief-review-hash --project <name> --change-id <id>`) so reviewers and scripts compute the exact canonical SHA-256 without hand-rolling YAML stripping.

### 4. Docs, compatibility, and tests
- Document opt-in `brief_review_gate` / `brief_review_rubric` and attestation workflow in `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/release-train-supervisor/SKILL.md`, and `docs/delivery-operations.md`.
- Preserve 100% backward compatibility when `brief_review_gate` is omitted or `none`.
- Synchronize versions, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, and `packages/delivery-wiki-cli/package.json`.
- Add unit tests covering: default-off backward compatibility, invalid config values, escaping rubric path rejection, digest stability across mutable live frontmatter (`lane`, `status`, `updated`, `prs`, `worktree_head`), digest invalidation on body/`scope_paths`/`depends_on` edits, `brief-move` refusal, `wave-plan` exclusion reasons, and `wiki-check` reporting.

## Hard Invariants

- **Default off:** Wikis omitting `brief_review_gate` experience zero behavior changes.
- **Upgrade-safe:** Configuration lives in vault-local `projects/<name>/PROJECT.md` and project-local rubric Markdown; never requires editing managed `scripts/*.mjs`.
- **Fail-closed on drift:** Any change to a brief's Goal, Scope, Hard Invariants, `title`, `scope_paths`, or `depends_on` invalidates `brief_review_sha256` and blocks promotion/planning until re-attested.
- **No self-attestation shortcut:** CLI hash helper prints the digest only; it never automatically writes `brief_review_status: approved` or bypasses the review step.
- Keep `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate` green across Linux, macOS, and Windows.

## Non-Goals

- Changing the fixed lane set (`now`, `next`, `later`, `parked`, `contributed`) or `openStatuses`.
- Adding cryptographic PKI signing beyond canonical SHA-256 digest attestation (existing Git/PR custody and `trusted_approvers` remain the identity authority).
- Automatically invoking an external LLM reviewer inside `wiki.mjs`.

## Done Looks Like

- A wiki setting `brief_review_gate: required` in `projects/<name>/PROJECT.md` hard-blocks unreviewed or post-review-edited briefs from entering `next/` or being planned by `wave-plan`, while existing wikis omitting the key run completely unchanged.
- All unit, packaging, documentation, OpenSpec, and candidate checks pass across Linux, macOS, and Windows.

## Planning and evidence

Proposal and issue binding are pending. Use this full identity (`optional-project-brief-review-gate-01mapwa6y6rpcdxf460g2984ej`) for the native proposal and any later archive. Keep execution tasks and delivery evidence with native OpenSpec.
