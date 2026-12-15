---
title: Change Brief — B2.2 Separate requirements analysis from agent control
type: brief
project: ai-coding-agent-skills
slug: isolate-contribution-requirements-analysis
change_id: isolate-contribution-requirements-analysis-01m9rpgt7hapg8b5j0fp2hzbhm
github_issue: 957
lane: shipped
status: shipped
stage: finishing
track: security
priority: 99
depends_on: snapshot-external-contribution-evidence-01m9rpgsx1zd76zdq5hw08hgwj
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/release-train-supervisor/references/, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/wiki-issue-intake.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: external-contribution-intake
prs: "958, 959"
next_action: "Watching archive PR #959 CI checks"
worktree_head: 2db7ca0c48ec649145a953c6975cb58c06aea28e
updated: 2026-12-14
shipped_date: 2026-12-14
shipped_commit: 09c3d66192ee281f7e579df0fe84c2c9daea5683
receipt_sha256: none
summary: "Implemented B2.2 isolated requirements analysis, strict v1 schema and private analysis store, inert display, Supervisor capability probe (Hermes/Claude zero-tool denial and manual fallback), contribution-analyst.mjs, and 1.31.0/1.22.0/1.38.0 runtime/CLI/docs/tests (#957, PR #958 be395d9f, Archive PR #959 09c3d661)"
---

# B2.2 — Separate requirements analysis from agent control

## Outcome

An isolated analyst turns a bounded snapshot into a candidate problem statement, expected behavior, observable criteria, uncertainties and evidence references. A trusted validator checks the output before display.

## Hard invariants

No credentials, shell, write tools, persistent memory, network tools or dispatch. Analyst text stays untrusted. Never copy raw contributions into prompts with authority, skills, runbooks or memory. No lane, owner, scope, command, priority or policy selection by the model. Keep new requirements in `openspec/specs/external-contribution-intake/spec.md` (do not touch `delivery-wiki` `35,995/36,000 B` or `release-train-supervision` `33,979/34,000 B`), and add zero new files to `wiki-delivery-sync` (extend `wiki-contribution-intake.mjs`).

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Pinned Architecture Decisions (Ready for Spec)

- **Private JSON analysis record (`$RECORDS_ROOT/intake/analyses/<analysis_sha256>.json`):** Store validated analyst output alongside B2.1 snapshots, pinned to `snapshot_sha256` and `schema_version: 1`, never copied into tracked brief markdown prior to operator review.
- **Allowlisted schema & deterministic vs human boundary:** Trusted code in `wiki-contribution-intake.mjs` strips HTML comments/bidi controls and deterministically **rejects** invalid JSON, unexpected keys, control/routing fields (`lane`, `owner`, `scope_paths`, `priority`, `commands`, `approval`), oversized fields, and any `evidence_refs` ID/digest absent from the bound B2.1 snapshot. Misleading operational suggestions inside valid prose are rendered in a non-executable read-only display for human review (never claimed as deterministically auto-detected).
- **Target v1 analyst isolation & capability probe:** Implement the runtime capability check in `release-train-supervisor/scripts/` verifying explicit tool/memory denial before launch—supporting **Hermes isolated profile config verification** (empty/no-write/no-shell/no-network toolsets + disabled memory) and **Claude zero-tool mode** (`--tools "" --disable-slash-commands --strict-mcp-config`) when explicitly configured—and falling back strictly to the **manual review path** when isolation cannot be proved (zero fallback to a privileged session).
- **Execution & test speed:** Add fixture tests in `tests/wiki-issue-intake.mjs`, `tests/delivery-operations-briefs.test.mjs`, and `tests/delivery-operations-supervisor.test.mjs` (reusing calibrated `.test.mjs` suites).

## Pre-Approved Mechanical Companions

`README.md`, `AGENTS.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`, `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Execution acceptance

Exercise valid reports, misleading suggestions inside prose (displayed safely for human review without executing suggestions), hidden directives, invented references, unexpected control fields and oversized output. Reject invalid structure and invented references deterministically. Present prose for review without executing it. Verify the analyst cannot invoke tools or persist content, and an unavailable isolated profile stops automation. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 2 of 4. Design input: [[references/external-contribution-intake]] and [[decisions/006-trusted-github-issue-intake]]. Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.
