---
title: Change Brief — B2.4 Isolate exceptional evaluation of contributed code
type: brief
project: ai-coding-agent-skills
slug: contain-contributed-code-evaluation
change_id: contain-contributed-code-evaluation-01m9rpgtwmy3ca75q2p0td6ev5
github_issue: 963
lane: shipped
status: shipped
stage: pr-open
track: security
priority: 97
depends_on: enforce-reviewed-contribution-admission-01m9rpgtj11p8g6abbawhewzct
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/release-train-supervisor/references/, skills/software-development/openspec-delivery/references/, skills/delivery-operations/AGENTS.md, docs/worker-runtime.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations-supervisor.test.mjs, tests/wiki-issue-intake.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: isolated-contribution-evaluation
prs: "964, 965"
next_action: "Ship B2.4 brief after PR #964 and PR #965 merged"
worktree_head: dc3ffc7e1a7fc82d25a33dea911fa50cbd8a2961
updated: 2026-12-14
shipped_date: 2026-12-14
shipped_commit: dc3ffc7e1a7fc82d25a33dea911fa50cbd8a2961
receipt_sha256: none
summary: "Isolated exceptional contribution evaluation via single-use signed grants, Bubblewrap/Podman containment, and verified disposal (#963, PRs #964 and #965)."
---

# B2.4 — Isolate exceptional evaluation of contributed code

## Outcome

When static evidence cannot answer a review question, a separately authorized evaluator can run only the approved operation against the exact contribution revision in a disposable environment. Ordinary intake remains non-executing.

## Hard invariants

No host credentials, writable host mounts, shared caches or default network access. A worktree alone is insufficient. Treat logs and artifacts as untrusted evidence. Never publish or reuse an environment automatically. Keep new requirements in `openspec/specs/isolated-contribution-evaluation/spec.md` (do not touch `release-train-supervision` at `33,979/34,000 B` or `exclusive-worker-runtime`), and keep `openspec-delivery` changes reference-only so `openspec-delivery/SKILL.md` (`30,008 B`) stays unchanged.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Pinned Architecture Decisions (Ready for Spec)

- **Standalone disposable evaluator (`release-train-supervisor/scripts/`):** Implement a dedicated single-operation evaluator CLI (`evaluate-contribution.mjs`) under `release-train-supervisor/scripts/`, separate from `autonomous-implementation-review/scripts/run-implementer.mjs` so worker-runtime custody stays decoupled and cross-bundle churn is avoided.
- **Concrete v1 isolation providers & fail-closed default:** Support **Linux unprivileged Bubblewrap (`bwrap`)** and **rootless unprivileged container** (`--cap-drop=ALL --security-opt=no-new-privileges:true --network=none`, read-only repo checkout mount, ephemeral tmpfs workdir, strict CPU/memory/wall-clock/log-byte bounds, verified teardown); **deny-by-default (fail closed)** on Windows and macOS unless an explicitly verified isolation provider passes preflight.
- **Revision-bound single-run grant:** Require a separate explicit grant binding exact contribution commit/merge-base SHA, single allowed argv, resource caps, and disposable workdir cleanup proof before launch.
- **CI portability & speed:** Add deterministic mock-provider and preflight tests in `tests/delivery-operations-supervisor.test.mjs` (running on all three CI OSes without shard recalibration) and gate live Linux kernel-namespace fixture tests with the `--portable` skip convention on Windows/macOS. Exclude a general hosting platform and automatic deployment to adopting wikis.

## Pre-Approved Mechanical Companions

`README.md`, `AGENTS.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Execution acceptance

Use harmless fixtures to verify isolation before launch, revision and grant checks, resource bounds, cancellation, cleanup and evidence handling. Missing isolation, changed revision or failed cleanup blocks reuse and reports a hold. Verify no privileged retry or log-driven tool call. Run the full B2 regression matrix (`tests/wiki-issue-intake.mjs`, `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`), document operator controls and distinguish real runtime qualification from mocks. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 4 of 4. Design input: [[references/external-contribution-intake]] and [[decisions/006-trusted-github-issue-intake]]. Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.
