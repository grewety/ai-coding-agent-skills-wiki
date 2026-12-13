---
title: Change Brief — B2.4 Isolate exceptional evaluation of contributed code
type: brief
project: ai-coding-agent-skills
slug: contain-contributed-code-evaluation
change_id: contain-contributed-code-evaluation-01m9rpgtwmy3ca75q2p0td6ev5
github_issue: null
lane: later
status: brief
stage: brief
track: security
priority: 97
depends_on: enforce-reviewed-contribution-admission-01m9rpgtj11p8g6abbawhewzct
scope_paths: skills/delivery-operations/release-train-supervisor, skills/software-development/openspec-delivery/references, docs/worker-runtime.md, docs/delivery-operations.md
scope_specs: exclusive-worker-runtime, release-train-supervision
prs: []
next_action: Wait for predecessor shipment and confirm planning authority
worktree_head: null
updated: 2026-12-13
---

# B2.4 — Isolate exceptional evaluation of contributed code

## Outcome

When static evidence cannot answer a review question, a separately authorized evaluator can run only the approved operation against the exact contribution revision in a disposable environment. Ordinary intake remains non-executing.

## Hard invariants

No host credentials, writable host mounts, shared caches or default network access. A worktree alone is insufficient. Treat logs and artifacts as untrusted evidence. Never publish or reuse an environment automatically.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Planning acceptance

Identify supported isolation providers, resource limits, teardown proof and grant format. Keep unsupported platforms deny-by-default. Exclude a general hosting platform and any automatic deployment to adopting wikis. Verify scope and prerequisites against the integrated baseline before requesting plan approval.

## Execution acceptance

Use harmless fixtures to verify isolation before launch, revision and grant checks, resource bounds, cancellation, cleanup and evidence handling. Missing isolation, changed revision or failed cleanup blocks reuse and reports a hold. Verify no privileged retry or log-driven tool call. Run the full B2 regression matrix, document operator controls and distinguish real runtime qualification from mocks. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 4 of 4. Design input: [B2 research](../../../../references/external-contribution-intake.md) and [ADR 006](../../../../decisions/006-trusted-github-issue-intake.md). Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.