---
title: Change Brief — Wiki Bootstrap & Baseline-Tracked Upgrade Runbook
type: brief
project: ai-coding-agent-skills
slug: wiki-bootstrap-and-upgrade-runbook
change_id: wiki-bootstrap-and-upgrade-runbook-01m8txbrjbb76psa5pr47csd55
github_issue: 178
lane: shipped
status: shipped
stage: finishing
prs: "180, 181"
worktree_head: 8551bff6caa9955f9b0b70ee9b9e7cb4a6c4d9a2
next_action: "Waiting for PR #180 checks and Aikido Deep Review to settle"
track: feature
priority: 10
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
depends_on: none
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 4002c42e24055666e15cc8b635231e3a47f77707
receipt_sha256: none
summary: "Packaged agent-executable Bootstrap & Migration Runbook, secret-free baseline provenance persistence, and user-facing bootstrap/upgrade prompts (wiki-delivery-sync 1.6.0)"
---

# Change Brief: Wiki Bootstrap & Baseline-Tracked Upgrade Runbook

## Goal

Package an agent-executable **Bootstrap & Migration Runbook** inside `wiki-delivery-sync`, record non-secret **baseline version/revision provenance** inside every bootstrapped vault (`init` / `upgrade`), and add copy-paste **user-facing Bootstrap & Update Prompts** to `docs/delivery-operations.md` so an AI agent can guide an operator step-by-step when bootstrapping a new delivery-wiki environment for a new set of projects **and** when migrating an existing vault as `ai-coding-agent-skills` evolves. **Fail-closed alternative:** never overwrite customized vault files silently during upgrade; always preview diffs (`upgrade --dry-run`), verify the recorded baseline revision/version against the installed skill package before proposing migrations, and require explicit operator confirmation before mutating either the vault or target repositories.

## Scope

1. **Baseline Revision / Provenance Persistence (`skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` & `scripts/wiki.mjs`):**
   - Store a tracked, secret-free baseline provenance record (e.g. `skill_version`, `baseline_revision` / template manifest SHA-256, `bootstrapped_at`, `last_upgraded_at`) in the vault's managed metadata when `wiki.mjs init` runs, and update it when `wiki.mjs upgrade` applies cleanly.
   - Expose read-only baseline inspection / diffing in `wiki.mjs upgrade --dry-run` (and `doctor`) so an agent can see the exact baseline version/revision the vault was created or last upgraded from, what changed in the installed `wiki-delivery-sync` package since that baseline, and which user-customized files need guided manual merge.
2. **Agent-Executable Bootstrap & Migration Runbook (`skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md` & `SKILL.md`):**
   - Step-by-step agent playbook for bootstrapping a new delivery-wiki environment: vault `init --dry-run` / `init`, `project-add` for one or more repositories, optional voice/adapter setup, target-repo opt-in (`openspec init`, `AGENTS.md` markers, gitignored reciprocal pointer), and verification (`doctor --online`, `wiki-check.mjs`, `reconcile --online`).
   - Step-by-step agent playbook for upgrading/migrating an existing vault: read recorded baseline revision/version, run `upgrade --dry-run`, inspect drift between baseline and current package templates/scripts, guide the user through safe manual merges without losing local customizations, and verify with `wiki-check.mjs` and `doctor`.
3. **User-Facing Prompts & Synchronized Docs (`docs/delivery-operations.md`, `README.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `.claude-plugin/marketplace.json`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`):**
   - Add concise, copy-paste **Bootstrap a New Delivery Wiki** and **Upgrade an Existing Delivery Wiki** prompts in `docs/delivery-operations.md`, each stating its exact side-effect authority (displaying a prompt grants no write authority; previews precede writes).
   - Synchronize `wiki-delivery-sync` skill version, `delivery-operations` bundle version, and documentation version pins.
4. **Specs & Tests (`openspec/specs/delivery-wiki`, `tests/delivery-operations.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/documentation.test.mjs`):**
   - Add OpenSpec delta requirements and focused tests verifying baseline provenance creation on `init`, baseline readback & diff preview on `upgrade --dry-run`, fail-closed preservation of customized files, secret-free provenance hygiene, and synchronized docs/packaging/prompt authority statements.

## Hard Invariants

- Never write machine-local absolute paths, usernames, hostnames, or secrets into the tracked baseline provenance record.
- `upgrade` MUST remain fail-closed: preview with `--dry-run` first, refuse to clobber unowned or user-modified files silently, and preserve all existing briefs, decisions, and local bindings.
- Displaying user-facing bootstrap/upgrade prompts in docs MUST explicitly state their side-effect authority boundary (preview before write, separate authorization for vault and target repos).
- Keep `openspec/specs/delivery-wiki/spec.md <= 45,000` bytes and `skills/delivery-operations/wiki-delivery-sync <= 50` files.

## Non-Goals

- Auto-mutating target repositories or silently overwriting operator-customized `AGENTS.md`, `_meta/voice.md`, or runbooks during `init` or `upgrade`.
- Requiring live network access to read local baseline provenance or run `upgrade --dry-run`.

## Done Looks Like

- A user can copy a short prompt from `docs/delivery-operations.md` to have an AI agent bootstrap a new multi-project delivery wiki with baseline provenance recorded automatically.
- Later, when `ai-coding-agent-skills` evolves, the user can copy the update prompt to have an AI agent compare the vault's recorded baseline against the installed `wiki-delivery-sync` package and guide them safely through the migration.
- All specs, docs, skill/bundle versions, and tests (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass.
