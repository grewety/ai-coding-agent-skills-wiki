---
title: Change Brief — B2.3 Bind admission to the reviewed outcome and source
type: brief
project: ai-coding-agent-skills
slug: enforce-reviewed-contribution-admission
change_id: enforce-reviewed-contribution-admission-01m9rpgtj11p8g6abbawhewzct
github_issue: null
lane: later
status: brief
stage: brief
track: security
priority: 98
depends_on: isolate-contribution-requirements-analysis-01m9rpgt7hapg8b5j0fp2hzbhm
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/release-train-supervisor, skills/software-development/openspec-delivery/references, tests/wiki-issue-intake.mjs
scope_specs: delivery-wiki, release-train-supervision, openspec-integration
prs: []
next_action: Wait for predecessor shipment and confirm planning authority
worktree_head: null
updated: 2026-12-13
---

# B2.3 — Bind admission to the reviewed outcome and source

## Outcome

The operator reviews the precise requirements, exclusions, sensitive areas, source revision and separate side effects. Promotion and dispatch verify the same decision across automated and declared manual intake. Dispatch also resolves its supervising profile from tracked bindings and host-local `_meta/local.md` (`<repo-slug>-supervisor`), verifies it against the pinned profile description, and fails closed on mismatch — the dispatcher receives reviewed fields only, never raw contribution text.

## Hard invariants

Only trusted code may authorize a transition. Preserve ADR 006 checks. Never infer execution authority from outcome approval. Use pre-existing trusted policy, never policy proposed by the contribution. No contributed code execution.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Planning acceptance

Inventory promotion, wave selection, resumption and handover callers. Define stable reviewed fields excluding mutable lane bookkeeping, reviewer identity, revocation, migration and fail-closed behavior while older clients coexist. Extend the private-vault template with the per-project supervisor-profile slot and add validation that fails closed on a missing profile, a description that does not name this vault, or a binding that resolves to the director profile. Verify scope and prerequisites against the integrated baseline before requesting plan approval.

## Execution acceptance

Bind evidence, reviewed requirements and policy digests. Test drift in each, PR merge-base changes, edited comments, revoked approval, holds, offline checks and manual origin gaps. Block stale decisions and show a review diff. Prove dispatch refuses on binding or description drift, a missing supervisor profile and a director-as-supervisor misconfiguration, and that the dispatched session receives reviewed fields only. Require explicit security review for instructions, memory, permissions, hooks, installers, dependencies, CI, publishing, validators and approval rules. An unchanged approved fixture reaches only normal planning with provenance and no raw directives. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 3 of 4. Design input: [B2 research](../../../../references/external-contribution-intake.md) and [ADR 006](../../../../decisions/006-trusted-github-issue-intake.md). Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.