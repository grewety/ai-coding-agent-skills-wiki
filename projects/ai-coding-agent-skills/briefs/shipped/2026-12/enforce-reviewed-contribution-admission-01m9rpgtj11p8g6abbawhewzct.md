---
title: Change Brief — B2.3 Bind admission to the reviewed outcome and source
type: brief
project: ai-coding-agent-skills
slug: enforce-reviewed-contribution-admission
change_id: enforce-reviewed-contribution-admission-01m9rpgtj11p8g6abbawhewzct
github_issue: 960
lane: shipped
status: shipped
stage: pr-open
track: security
priority: 98
depends_on: isolate-contribution-requirements-analysis-01m9rpgt7hapg8b5j0fp2hzbhm, hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/release-train-supervisor/references/, skills/software-development/openspec-delivery/references/, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/wiki-issue-intake.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: external-contribution-intake
prs: "961, 962"
next_action: "Watch PR #961 CI checks at 8a8c8967 and merge when green"
worktree_head: 8a8c8967194d14edb3f364ffc3d089c9292898c3
updated: 2026-12-14
shipped_date: 2026-12-14
shipped_commit: 9b47b206546dd37b062b99fa144ac03c32a2124a
receipt_sha256: none
summary: "Bound contribution admission to reviewed outcome tuple, trust anchors, security ack, and verified Hermes transport (#960, PRs #961 and #962)."
---

# B2.3 — Bind admission to the reviewed outcome and source

## Outcome

The operator reviews the precise requirements, exclusions, sensitive areas, source revision and separate side effects. Promotion and dispatch verify the same decision across automated and declared manual intake. Dispatch uses the verified supervisor profile from `hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn` when Hermes is selected and passes reviewed fields only, never raw contribution text.

## Hard invariants

Only trusted code may authorize a transition. Preserve ADR 006 checks. Never infer execution authority from outcome approval. Use pre-existing trusted policy, never policy proposed by the contribution. No contributed code execution. Keep new requirements in `openspec/specs/external-contribution-intake/spec.md` (do not touch `delivery-wiki`, `release-train-supervision`, or `openspec-integration` specs), keep `openspec-delivery` changes reference-only so `openspec-delivery/SKILL.md` (`30,008 B`) stays unchanged, and add zero new files to `wiki-delivery-sync`.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Pinned Architecture Decisions (Ready for Spec)

- **Admission enforcement boundary:** Enforce admission, drift verification, and reviewed-fields-only prompt projection in `wiki-delivery-sync` (`brief-move`, `wave-plan`, `wiki-contribution-intake.mjs`) and `release-train-supervisor` (`driver-prompt.mjs` / dispatch preflight) prior to `openspec-propose`, avoiding `openspec-delivery/scripts/` churn and cross-bundle version coupling.
- **Canonical admission tuple & policy digest:** Bind `evidence_sha256`, `analysis_sha256` (or `reviewed_brief_sha256` over stable reviewed fields excluding mutable `lane`, `status`, `stage`, `updated`, `next_action`, `worktree_head`, `prs`), and `admission_policy_sha256` computed deterministically over `PROJECT.md` `trusted_approvers`, `trusted_lifecycle_sha256` / `lifecycle_policy`, `merge_authority`, and B2 admission rule version. Emit a concise field-level review diff when any digest drifts.
- **Deterministic security-review gate:** Classify scope/candidate paths against sensitive categories (`skills/**`, `.github/**`, `scripts/**`, `package*.json`, `*hook*`, `*install*`, `*memory*`, `openspec/config*`, `AGENTS.md`) and require explicit security-review acknowledgment before promotion/dispatch when matched.
- **Revocation & legacy compatibility:** Honor both GitHub (`wave:hold`, `/hold`, unapproved state) and local hold (`status: held` / `review_revoked`); legacy non-intake briefs created before B2 without `intake_origin` or `evidence_sha256` continue working unchanged, while `github-issue-<n>` and `intake_origin: external-manual` briefs fail closed without valid digests.

## Pre-Approved Mechanical Companions

`README.md`, `AGENTS.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`, `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Execution acceptance

Bind evidence, reviewed requirements and policy digests. Test drift in each, PR merge-base changes, edited comments, revoked approval, holds, offline checks and manual origin gaps. Block stale decisions and show a review diff. Prove dispatch refuses on Hermes binding/description drift when Hermes is selected and passes reviewed fields only. Require explicit security review for instructions, memory, permissions, hooks, installers, dependencies, CI, publishing, validators and approval rules. An unchanged approved fixture reaches only normal planning with provenance and no raw directives. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 3 of 4. Design input: [[references/external-contribution-intake]] and [[decisions/006-trusted-github-issue-intake]]. Hermes profile-binding foundation split to `hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn`. Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.
