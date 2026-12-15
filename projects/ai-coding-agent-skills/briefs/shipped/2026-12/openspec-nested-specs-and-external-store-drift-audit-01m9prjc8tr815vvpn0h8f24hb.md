---
title: Change Brief — Wiki OpenSpec 2.4 Nested-Spec Drift Audit, Custom Schemas, Presets & Lifecycle Inspection
type: brief
project: ai-coding-agent-skills
slug: openspec-nested-specs-and-external-store-drift-audit
change_id: openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb
github_issue: 897
prs: "899, 901"
lane: shipped
status: shipped
stage: archiving
next_action: "PR #899 merged at f59f5a20; preparing Wave 126 batched OpenSpec archive closure PR at 7665bbfc"
worktree_head: 7665bbfc86b8de22a7b7520c21281bc5a00bd56c
priority: 70
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/AGENTS.md, AGENTS.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-workflow.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: f59f5a2015264ca5b74b322a9b402a7276f939dd
receipt_sha256: de4999cc01be7f1ee159c4e756abdd7a2d3e3e00
summary: "Completed OpenSpec 2.4 nested-spec & dual-root retired-spec drift audits, scaffold/preset readiness checks, and offline lifecycle_sha256 trust pinning in wiki-delivery-sync 1.20.0 (#897, PR #899, Archive #901)"
---

# Change Brief: Wiki OpenSpec 2.4 Nested-Spec Drift Audit, Custom Schemas, Presets & Lifecycle Inspection

## Goal

Complete OpenSpec 2.4 parity inside `wiki-delivery-sync` (scoped strictly to `wiki-delivery-sync` so it runs **in parallel** with `release-train-supervisor` / `openspec-delivery` Drivers), covering nested capability specs + dual-root external-store/retired-spec drift audits in `wiki-wave-recap.mjs`, scaffold-safe / custom-schema / linked-preset change scope & `.openspec.yaml` 2.4 diagnostics, and strict read-only `lifecycle:` inspection + `lifecycle_sha256` trust pinning (consolidating `openspec-custom-schemas-presets-and-change-metadata-readiness-01m9prjcbz7repk5qcspeqgwwj`).

## Scope

1. **Nested Capability Specs, Capability Retirement & Dual-Root Drift Audit (`wiki-wave-recap.mjs`, `wiki-check.mjs`):**
   - Accept multi-segment capability keys (`validSpecKey`, e.g. `area/subcap`) across `shippedCapabilities`, `auditDrift --all-specs`, and `wiki-check.mjs` `scope_specs`.
   - Snapshot Git-backed OpenSpec store `HEAD` (`store_head`) alongside product `HEAD` (`head`) when a project uses an external or pointer-bound store so `wave-recap` drift audits verify spec citations against the store and code citations against `repository_root`.
   - Handle `retire_capabilities: true` cleanly when a shipped change removed and deleted a retired `openspec/specs/<cap>/spec.md`.
2. **Custom Schemas, Linked Presets & `.openspec.yaml` 2.4 Readiness (`wiki-overlap.mjs`, `wiki.mjs`, `wiki-check.mjs`):**
   - Allow scaffolded `openspec new change` directories (`.openspec.yaml` present before `proposal.md`) and custom-schema / `preset:` changes with non-root artifact paths in `readOpenSpecChangeScope` without throwing `"Missing or invalid proposal file"`.
   - Surface `.openspec.yaml` 2.4 unknown stripped keys, `skip_specs: true` contradictions, unlinked `presets:`, and unsupported namespace-nested `openspec/changes/<area>/<name>/` folders in `doctor` / `reconcile`.
3. **Read-Only `lifecycle:` Inspection & `trusted_lifecycle_sha256` (`scaffold-paths.mjs`, `wiki-env-probe.mjs`, `wiki.mjs`):**
   - Strictly parse and validate `openspec/config.yaml` `lifecycle:` blocks offline (`actions`, `triggers`, `mode: suggest | auto`, duplicate-key/alias rejection, pointer-root rejection), emit `lifecycle_sha256` in `env-probe` / `doctor`, and flag unpinned `mode: auto` lifecycle triggers during `reconcile` / `wave-plan --readiness-lint` unless pinned via `trusted_lifecycle_sha256` or `lifecycle_policy`.
4. **Spec & Offline Tests:**
   - Update `delivery-wiki` spec and add offline regression coverage in `tests/delivery-operations-briefs.test.mjs`.

## Hard Invariants

- Do NOT touch `release-train-supervisor/**`, `openspec-delivery/**`, `scripts/validate-openspec-metadata.mjs`, or `tests/delivery-operations-supervisor.test.mjs` so this brief executes in parallel with sibling Drivers.
- Keep `wiki-delivery-sync` at `38` files, `wiki.mjs < 36,000 B`, and all split scripts `< 37,000 B` (`0` `headroomAlerts`).

## Non-Goals

- Executing `lifecycle:` actions or downloading remote presets over the network.

## Done Looks Like

- `wiki-delivery-sync` passes offline tests for nested specs, external-store & retired-capability drift audits, custom schemas/presets/`.openspec.yaml` 2.4 checks, and `lifecycle_sha256` inspection with zero `headroomAlerts`.
