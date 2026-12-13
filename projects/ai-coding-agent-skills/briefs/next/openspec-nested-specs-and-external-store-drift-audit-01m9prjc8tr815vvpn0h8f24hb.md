---
title: Change Brief — Nested Capability Specs, Capability Retirement & External-Store Drift Audit
type: brief
project: ai-coding-agent-skills
slug: openspec-nested-specs-and-external-store-drift-audit
change_id: openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb
github_issue: null
lane: next
status: ready
priority: 70
depends_on: openspec-pointer-bindings-references-and-relationship-health-01m9prjc66b1h94nyd3f205e5q, orca-driver-notification-suppression-and-supervisor-only-alerts-01m9ps9cznexbtjk75ydxbfg91
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, scripts/validate-openspec-metadata.mjs, scripts/project-openspec-spec.mjs, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations-supervisor.test.mjs, tests/openspec-metadata.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, delivery-preflight-and-parity
updated: 2026-12-13
---

# Change Brief: Nested Capability Specs, Capability Retirement & External-Store Drift Audit

## Goal

Make wave-closeout spec-drift auditing (`wiki-wave-recap.mjs`), vault validation (`wiki-check.mjs`), and OpenSpec metadata/spec projection scripts (`validate-openspec-metadata.mjs`, `project-openspec-spec.mjs`) 100% compatible with OpenSpec 2.4 nested capability paths (`openspec/specs/<area>/<id>/spec.md`), external/pointer-bound OpenSpec stores, intentional capability retirement (`retire_capabilities: true`), and unread delta-file detection.

## Problem Statement

OpenSpec 2.4 (`spec-discovery.js` `#1353` and `change-metadata/schema.js` `#1302`) supports multi-segment nested capability IDs (`openspec/specs/<area>/<id>/spec.md`), capability retirement via `.openspec.yaml` `retire_capabilities: true`, and unread delta detection (`specs/foo.md` or `specs/foo/delta.md` instead of `specs/foo/spec.md`). Today:
1. `shippedCapabilities` in `wiki-wave-recap.mjs` checks `slugPattern.test(key)` (single segment only), hard-crashing on any nested capability ID containing `/` (even though `validSpecKey` in `wiki-briefs.mjs` accepts `/`), and `auditDrift --all-specs` matches `/^openspec\/specs\/([^/]+)\/spec\.md$/`, silently skipping nested capability specs.
2. `productSnapshot` and `driftRequest` in `wiki-wave-recap.mjs` read `openspec/specs/<capability>/spec.md` exclusively from `repository_root` (`git ls-tree HEAD`), causing wave-closeout spec-drift audits to crash with `"Missing canonical spec"` on every external-store or pointer-bound OpenSpec project where `openspec/specs/` lives in the store repository while implementation code lives in `repository_root`.
3. When a shipped change sets `retire_capabilities: true` and archives the removal of a capability's final requirement (deleting `openspec/specs/<capability>/spec.md`), `driftRequest` throws `"Missing canonical spec"` instead of recognizing verified capability retirement.
4. Stray delta Markdown files under `openspec/changes/<id>/specs/` not named `spec.md` (`specs/auth.md`, `specs/auth/delta.md`) are matched by artifact globs in OpenSpec `status` while ignored by `archive`; `validate-openspec-metadata.mjs` should fail closed on unread delta files just like OpenSpec 2.4 `findUnreadDeltaFiles`.

## Scope

1. **Nested Capability Spec Support (`wiki-wave-recap.mjs`, `wiki-check.mjs`, `project-openspec-spec.mjs`):**
   - Accept multi-segment capability keys validated by `validSpecKey` (e.g. `area/subcap`, bounded depth, no traversal) across `shippedCapabilities`, `auditDrift --all-specs` (`^openspec/specs/(.+)/spec\.md$`), `wiki-check.mjs` `scope_specs` validation, and `project-openspec-spec.mjs`.
2. **Dual-Root External-Store Spec-Drift Audit (`wiki-wave-recap.mjs`, `self-improvement-loop.md`):**
   - When a project uses an external or pointer-bound OpenSpec store, snapshot the Git-backed store `HEAD` (`store_head`) for `openspec/specs/**` and `openspec/changes/archive/**` alongside the product repository `HEAD` (`head`) for implementation files and citations.
   - Validate spec-side citations against the store snapshot and implementation-side citations against the product snapshot, recording `store_head` in emitted drift requests when external-store mode is active.
3. **Capability Retirement (`retire_capabilities: true`) & Unread Delta Detection (`wiki-wave-recap.mjs`, `validate-openspec-metadata.mjs`):**
   - If `openspec/specs/<capability>/spec.md` is absent at closeout because a shipped change archived in that wave declared `retire_capabilities: true` in `.openspec.yaml` with `REMOVED Requirements`, treat the capability as cleanly retired (emitting zero drift request or a verified `retired_capabilities` entry) while still failing closed if an unretired capability spec is missing.
   - Reject non-`spec.md` Markdown files containing delta headings (`## ADDED|MODIFIED|REMOVED|RENAMED Requirements`) under `openspec/changes/<id>/specs/` in `validate-openspec-metadata.mjs`.
4. **Specs, Docs & Tests:**
   - Update `delivery-wiki` and `delivery-preflight-and-parity` specs, `self-improvement-loop.md`, and offline tests in `tests/delivery-operations-supervisor.test.mjs` and `tests/openspec-metadata.test.mjs`.

## Hard Invariants

- Single-repo projects with flat `openspec/specs/<id>/spec.md` capabilities produce identical drift requests and hashes when no external store is configured.
- Read-only on both product and store repositories during drift auditing.
- Preserve `wiki-delivery-sync` file inventory (`<= 38` files) and per-script byte caps (`< 37,000 B`), with `0` `headroomAlerts` in `check-candidate.mjs`.

## Non-Goals

- Auditing non-Git unversioned external store folders in `wave-recap` (fail closed with a clear diagnostic requiring a Git-committed store `HEAD` for cryptographic drift audit reproducibility).

## Done Looks Like

- `wave-recap` drift audits succeed across nested `area/capability` specs, external-store projects (`store_head` + `code_head`), and `retire_capabilities: true` removals; unread delta files under `changes/<id>/specs/` fail closed locally before review.
