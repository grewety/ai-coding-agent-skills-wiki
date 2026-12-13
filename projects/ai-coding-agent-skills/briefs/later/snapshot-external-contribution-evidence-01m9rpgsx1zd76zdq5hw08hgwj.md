---
title: Change Brief — B2.1 Capture external evidence without executing it
type: brief
project: ai-coding-agent-skills
slug: snapshot-external-contribution-evidence
change_id: snapshot-external-contribution-evidence-01m9rpgsx1zd76zdq5hw08hgwj
github_issue: null
lane: later
status: brief
stage: brief
track: security
priority: 100
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts, tests/wiki-issue-intake.mjs, docs/delivery-operations.md
scope_specs: delivery-wiki
prs: []
next_action: Review scope and confirm planning authority
worktree_head: null
updated: 2026-12-13
---

# B2.1 — Capture external evidence without executing it

## Outcome

A maintainer can inspect a bounded, reproducible snapshot of a public issue or PR, including explicitly selected comments and attachment metadata. Manual transfers declare their origin and use the same evidence record.

## Hard invariants

Keep ADR 006 identity pins, holds and issue hash checks. Default to metadata only. No checkout, link traversal, automatic attachment download, install, execution, promotion or publication. Keep private evidence outside tracked notes.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Planning acceptance

Map existing issue and manual entry paths, distinguish inbound PRs from outbound Contributed records, and define canonical serialization, size limits, retention and compatibility for older briefs. Verify scope and prerequisites against the integrated baseline before requesting plan approval.

## Execution acceptance

Synthetic fixtures bind repository, kind, number, retrieval time, title/body digest and selected item identities and digests. PR evidence includes base, head, merge base and effective diff digest. Separate observation time from content identity. Replays deduplicate; changed content, incomplete pagination, oversized data or uncertain external origin hold intake. Prove no side effects beyond authorized evidence storage. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 1 of 4. Design input: [B2 research](../../../../references/external-contribution-intake.md) and [ADR 006](../../../../decisions/006-trusted-github-issue-intake.md). Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.