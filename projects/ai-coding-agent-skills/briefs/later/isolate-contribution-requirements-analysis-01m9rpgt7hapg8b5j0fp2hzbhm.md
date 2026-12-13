---
title: Change Brief — B2.2 Separate requirements analysis from agent control
type: brief
project: ai-coding-agent-skills
slug: isolate-contribution-requirements-analysis
change_id: isolate-contribution-requirements-analysis-01m9rpgt7hapg8b5j0fp2hzbhm
github_issue: null
lane: later
status: brief
stage: brief
track: security
priority: 99
depends_on: snapshot-external-contribution-evidence-01m9rpgsx1zd76zdq5hw08hgwj
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor/references, tests/wiki-issue-intake.mjs
scope_specs: delivery-wiki, release-train-supervision
prs: []
next_action: Wait for predecessor shipment and confirm planning authority
worktree_head: null
updated: 2026-12-13
---

# B2.2 — Separate requirements analysis from agent control

## Outcome

An isolated analyst turns a bounded snapshot into a candidate problem statement, expected behavior, observable criteria, uncertainties and evidence references. A trusted validator checks the output before display.

## Hard invariants

No credentials, shell, write tools, persistent memory, network tools or dispatch. Analyst text stays untrusted. Never copy raw contributions into prompts with authority, skills, runbooks or memory. No lane, owner, scope, command, priority or policy selection by the model.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Planning acceptance

Define an allowlisted, bounded schema and a runtime capability check. Specify the manual review path when a profile cannot prove isolation. No automation fallback to a privileged session. Verify scope and prerequisites against the integrated baseline before requesting plan approval.

## Execution acceptance

Exercise valid reports, misleading suggestions inside prose, hidden directives, invented references, unexpected control fields and oversized output. Reject invalid structure deterministically. Present prose for review without executing it. Verify the analyst cannot invoke tools or persist content, and an unavailable isolated profile stops automation. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 2 of 4. Design input: [B2 research](../../../../references/external-contribution-intake.md) and [ADR 006](../../../../decisions/006-trusted-github-issue-intake.md). Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.