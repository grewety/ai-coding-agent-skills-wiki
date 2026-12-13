---
title: Change Brief — OpenSpec Lifecycle Hooks Inspection, Trust Pinning & Supervisor Safeguards
type: brief
project: ai-coding-agent-skills
slug: openspec-lifecycle-hooks-trust-and-supervisor-safeguards
change_id: openspec-lifecycle-hooks-trust-and-supervisor-safeguards-01m9prjcej0czg5hcwk5z4sgg6
github_issue: null
lane: next
status: ready
priority: 62
depends_on: openspec-pointer-bindings-references-and-relationship-health-01m9prjc66b1h94nyd3f205e5q, orca-driver-notification-suppression-and-supervisor-only-alerts-01m9ps9cznexbtjk75ydxbfg91, openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb, openspec-custom-schemas-presets-and-change-metadata-readiness-01m9prjcbz7repk5qcspeqgwwj, openspec-delivery-external-store-custody-01m9ppadczt3qcyqteembbwysb
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, skills/software-development/AGENTS.md, docs/delivery-operations.md, docs/openspec-workflow.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations-supervisor.test.mjs, tests/openspec-policy.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, release-train-supervision, openspec-planning-and-freeze
updated: 2026-12-13
---

# Change Brief: OpenSpec Lifecycle Hooks Inspection, Trust Pinning & Supervisor Safeguards

## Goal

Inspect, validate, and govern OpenSpec 2.4 `lifecycle:` workflow hooks (`change.{create,apply,archive}.{before,completed}` and `custom.*` actions/triggers in `openspec/config.yaml` and linked presets) across `wiki-delivery-sync`, `release-train-supervisor`, and `openspec-delivery` so malformed lifecycle blocks are caught offline and untrusted `mode: auto` agent instructions can never bypass Driver phase grants or scope containment.

## Problem Statement

OpenSpec 2.4 introduced `lifecycle:` in `openspec/config.yaml` (and linked presets), allowing repositories to attach free-text agent `instructions` with `mode: suggest | auto` to `change.create.{before,completed}`, `change.apply.{before,completed}`, `change.archive.{before,completed}`, and `custom.<segment>` triggers (`openspec lifecycle actions --json`):
1. **Silent config failures:** OpenSpec's forgiving `readProjectConfig` ignores `lifecycle:`, so duplicate `lifecycle:` keys, YAML alias bombs, unknown hook names, or `lifecycle:` blocks placed on a store-pointer `openspec/config.yaml` fail only when a workflow checkpoint runs unless `wiki.mjs doctor` / `env-probe` validates them up front.
2. **Prompt-injection & authority-escalation hazard in autonomous waves:** Because `lifecycle.actions.<id>.instructions` are arbitrary natural-language agent directives injected into `openspec instructions {create,apply,archive} --json`, an unreviewed or mutated `mode: auto` lifecycle trigger in a foreign/forked repository or third-party preset could instruct an autonomous Driver to run network commands, `git push`, modify files outside `scope_paths`, or skip review gates.

## Scope

1. **Strict Read-Only `lifecycle:` Inspection & Validation (`scaffold-paths.mjs`, `wiki.mjs`, `wiki-env-probe.mjs`):**
   - Implement strict offline parsing and validation of `lifecycle:` (`actions` + `triggers`, built-in hooks + `custom.<kebab>(.<kebab>)*`, `mode: suggest | auto`, duplicate-key and alias rejection, and store-pointer `lifecycle:` rejection matching OpenSpec 2.4 `readLifecycleConfigForRoot`).
   - Report configured `lifecycle` hooks, modes (`auto` vs `suggest`), and a deterministic SHA-256 digest (`lifecycle_sha256`) in `wiki-env-probe.mjs` and `wiki.mjs doctor` / `reconcile`.
2. **Lifecycle Trust Pinning & Driver Safeguards (`wiki.mjs`, `release-train-supervisor`, `openspec-delivery`):**
   - Allow optional `trusted_lifecycle_sha256` (or `lifecycle_policy: ignore | suggest-only | pinned`) in `PROJECT.md` / `_meta/local.md`: when unpinned `mode: auto` lifecycle triggers are present in a target repository or preset, `reconcile` and `wave-plan --readiness-lint` surface an explicit governance warning / readiness blocker until pinned or set to `suggest-only`/`ignore`.
   - Document and enforce in `release-train-supervisor` (`SKILL.md`, `references/driver-safeguards.md`) and `openspec-delivery` (`references/delivery-policy.md`) that `lifecycle:` instructions are subordinate to the operator brief and phase grant: Drivers MUST never treat `lifecycle:` text as authority to widen `scope_paths`, weaken hard invariants, run remote Git/GitHub mutations, or skip verification gates.
3. **Specs, Docs & Offline Regression Tests:**
   - Update `delivery-wiki`, `release-train-supervision`, and `openspec-planning-and-freeze` specs, docs, and offline tests in `tests/delivery-operations-supervisor.test.mjs` and `tests/openspec-policy.test.mjs`.

## Hard Invariants

- Repositories with no `lifecycle:` block in `openspec/config.yaml` behave 100% identically with zero extra config fields required.
- `wiki-delivery-sync` and `doctor` never execute lifecycle actions (inspection is strictly read-only data parsing).
- Preserve `wiki-delivery-sync` file inventory (`<= 38` files), `release-train-supervisor/SKILL.md` character headroom, and per-script byte caps (`wiki.mjs < 36,000 B`, other split scripts `< 37,000 B`).

## Non-Goals

- Executing arbitrary shell hooks from `openspec/config.yaml` inside `wiki.mjs` (`worktree-lifecycle.mjs` remains governed by its own schemaVersion-1 hook contract).

## Done Looks Like

- `wiki.mjs doctor`, `reconcile`, and `env-probe` validate OpenSpec 2.4 `lifecycle:` blocks offline, compute `lifecycle_sha256`, block unpinned `mode: auto` lifecycle drift before autonomous wave dispatch, and enforce strict Driver phase-grant subordination across `release-train-supervisor` and `openspec-delivery`.
