---
title: "Change Brief — Standing structured-on-demand governance, downstream wiki migration, and upgrade insight feedback"
type: brief
project: ai-coding-agent-skills
slug: structured-contract-governance-and-upgrade-insights
change_id: structured-contract-governance-and-upgrade-insights-01mb3419nv0za2caks6v11t20x
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs, openspec/specs/delivery-wiki/spec.md, packages/delivery-wiki-cli/package.json, CONTRIBUTING.md, AGENTS.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/, tests/
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 19
depends_on: local-structured-role-config-and-rotation-01mb33xhr64wmfesc5w6fbrwr1, supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Standing Structured-on-Demand Governance, Downstream Wiki Migration & Upgrade Insight Feedback

## Goal

Make the prose-to-structured-data reliability & context-reduction architecture permanent across all future contributions AND apply it automatically (under preview/confirm) whenever upgrading older downstream `*-delivery-wiki` vaults—while harvesting sanitized real-world upgrade insights back into the hub framework:

1. **Permanent Contribution & Review Rule ("Executable Truth, Structured On Demand"):**
   - Encode the architectural principle in product `CONTRIBUTING.md`, `AGENTS.md` (within existing byte caps), `charter-v1` / Stage-2 review rubrics, and `wiki-check.mjs` / `check-candidate.mjs` guardrails: never duplicate machine-enforced contracts (schemas, flags, caps, gates, role routing, parallel wave-planning/unblocking/promotion rules, or Refinery merge ordering) in prose; expose compact read-only on-demand queries (`wave-plan --explain`, `context --stage`, `gate --event`); keep prose strictly for intent, invariants, voice, trade-offs, and semantic judgment.
2. **Guided Structural Migration in `delivery-wiki upgrade`:**
   - Extend `delivery-wiki upgrade --replace-runtime --dry-run / --confirm` to inspect and propose safe structural migrations for older downstream wikis beyond swapping `.mjs` runtime files:
     - Parse and offer structured migration of prose role/model preferences in `_meta/local.md` into validated `roles:` frontmatter.
     - Detect and propose targeted patches for known stale/drifted prose in unmanaged/semi-managed wiki files (e.g., `done` -> `completed`, raw `TRAIN.md` boot removal, outdated trigger/headroom numbers, stale hardcoded model pins) while preserving custom operator rules untouched and maintaining the strict dirty-checkout and `--preview-id` fail-closed contract.
3. **Closed-Loop Upgrade Insight Collection & Forwarding:**
   - During every downstream `delivery-wiki upgrade` preview/apply, collect a sanitized, zero-secret **upgrade insight report** capturing structural gaps discovered in the adopter's vault: unrecognized local `_meta/local.md` routing patterns, custom adapter/harness workarounds, locally customized runbook rules diverging from managed defaults, and unmapped verification gates or friction patterns.
   - Redact all absolute paths, usernames, hostnames, repo slugs (unless opted in), and secrets (reusing existing scrubbing/custody primitives), write the private report locally, and forward deduplicated insights through `feedback-loop.mjs` back to the hub wiki strictly as untrusted `Later` improvement candidates (never granting dispatch or budget authority).

## Hard Invariants

- Fail-closed preview/confirm: `delivery-wiki upgrade` never mutates a dirty checkout or overwrites custom unmanaged operator prose without an explicit reviewed `--preview-id`.
- Zero secret/path leakage: every collected upgrade insight is scrubbed before writing or forwarding, and incoming hub insights remain strictly untrusted `Later` data.
- Keep `AGENTS.md` cumulative byte chains within `scripts/limits.json` caps.

## Done Looks Like

- Future PRs and reviews enforce single-executable-owner structured-on-demand hygiene by default.
- Upgrading an older downstream delivery-wiki migrates both managed runtime files and drifted local structure safely under preview/confirm and emits a sanitized upgrade-insight packet forwarded into hub `Later` intake.
