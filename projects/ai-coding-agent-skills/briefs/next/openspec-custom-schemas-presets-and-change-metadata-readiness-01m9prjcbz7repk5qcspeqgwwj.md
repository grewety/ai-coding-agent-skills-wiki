---
title: Change Brief — OpenSpec Custom Schemas, Linked Presets & Change Metadata Readiness
type: brief
project: ai-coding-agent-skills
slug: openspec-custom-schemas-presets-and-change-metadata-readiness
change_id: openspec-custom-schemas-presets-and-change-metadata-readiness-01m9prjcbz7repk5qcspeqgwwj
github_issue: null
lane: next
status: ready
priority: 66
depends_on: openspec-pointer-bindings-references-and-relationship-health-01m9prjc66b1h94nyd3f205e5q, openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, scripts/validate-openspec-metadata.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations-briefs.test.mjs, tests/openspec-metadata.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, delivery-preflight-and-parity
updated: 2026-12-13
---

# Change Brief: OpenSpec Custom Schemas, Linked Presets & Change Metadata Readiness

## Goal

Align `wiki-delivery-sync` (`wiki-overlap.mjs`, `wiki.mjs` `doctor`/`reconcile`, `wiki-check.mjs`) and `validate-openspec-metadata.mjs` with OpenSpec 2.4's complete `.openspec.yaml` metadata schema (`preset`, `skip_specs`, `retire_capabilities`, `initiative`, `affected_areas`, `goal`, `x-*` extensions), custom workflow `schemas` (`openspec/schemas/<name>/schema.yaml`), linked `presets` (`openspec preset`), scaffolded pre-proposal change directories, and namespace-nested change folder diagnostics.

## Problem Statement

OpenSpec 2.4 expanded per-change metadata (`ChangeMetadataSchema` in `change-metadata/schema.js`) and workflow resolution beyond hardcoded `spec-driven` `proposal.md` layouts:
1. **Scaffolded & Custom-Schema / Preset Changes:** `openspec new change <id>` creates `<root>/openspec/changes/<id>/.openspec.yaml` before `proposal.md` exists, and custom schemas or linked presets (`preset: <name>` in `.openspec.yaml`, `presets:` in `openspec/config.yaml`) can generate artifacts at custom paths (e.g., `rfc/proposal.md` or custom artifact names). Today `readOpenSpecChangeScope` in `wiki-overlap.mjs` unconditionally throws `"Missing or invalid proposal file"` whenever `proposal.md` is absent in an existing change directory.
2. **Full `.openspec.yaml` Metadata & Unknown-Key Diagnostics:** OpenSpec 2.4 recognizes `schema`, `preset`, `created`, `goal`, `affected_areas`, `initiative: { store, id }`, `skip_specs`, `retire_capabilities`, and lowercase `^x-\S+$` extensions, while silently stripping unrecognized keys (such as `skip_design` or malformed `X-Tracker` / `x- foo`). Neither `validate-openspec-metadata.mjs` nor `wiki.mjs doctor` validates the full OpenSpec 2.4 key set, `skip_specs` coherence (flagging `skip_specs: true` when `specs/` contains files or when the wiki brief declares non-`none` `scope_specs`), or `preset`-without-`schema` changes.
3. **Namespace-Nested Change Folders (`#1846`) & Linked Preset Readiness:** Hand-created namespace folders (`openspec/changes/mobile/refresh-token/`) are unsupported in OpenSpec 2.4 (`findNestedChanges`), and changes referencing an unlinked or undownloaded `preset:` fail at runtime unless `wiki.mjs doctor` / `reconcile` surfaces them early.

## Scope

1. **Schema-Aware & Scaffold-Safe Change Scope (`wiki-overlap.mjs`):**
   - In `readOpenSpecChangeScope`, when `<openspecRoot>/changes/<changeId>` exists with a valid `.openspec.yaml` (or custom schema output) but `proposal.md` has not yet been written (or the resolved project-local schema under `openspec/schemas/<schema>/schema.yaml` does not generate root `proposal.md`), read `specs/` deltas and `.openspec.yaml` (`affected_areas`, `skip_specs`) cleanly instead of throwing `"Missing or invalid proposal file"`, while still failing closed if `proposal.md` is a symlink/directory or contains malformed `Goal Contract` JSON.
2. **`.openspec.yaml` 2.4 Validation & `skip_specs` Coherence (`validate-openspec-metadata.mjs`, `wiki.mjs`, `wiki-check.mjs`):**
   - Validate `.openspec.yaml` against OpenSpec 2.4's exact schema (`schema` or `preset` required; `created` `YYYY-MM-DD`; `initiative: { store, id }` kebab IDs; `skip_specs` & `retire_capabilities` booleans; `^x-\S+$` extension keys) and reject unknown stripped keys (`skip_design`, uppercase `X-*`, whitespace `x- *`) with actionable error messages.
   - Surface `skip_specs: true` contradictions (files present under `changes/<id>/specs/`, or active wiki brief declaring `scope_specs` other than `none`) in `doctor --readiness-lint` and `validate-openspec-metadata.mjs`.
3. **Namespace-Nested Change & Linked-Preset Health Checks (`wiki.mjs`, `validate-openspec-metadata.mjs`):**
   - Detect and report unsupported namespace-nested change directories (`openspec/changes/<namespace>/<change>/` lacking root change markers) and verify `openspec/config.yaml` `presets:` links against `.openspec.yaml` `preset:` declarations in `wiki.mjs doctor`.
4. **Specs, Docs & Offline Tests:**
   - Update `delivery-wiki` and `delivery-preflight-and-parity` specs, documentation, and offline tests in `tests/delivery-operations-briefs.test.mjs` and `tests/openspec-metadata.test.mjs`.

## Hard Invariants

- Standard `spec-driven` changes in `grewety/ai-coding-agent-skills` retain strict `proposal.md` frontmatter, `x-issue`, and `github_issue` enforcement.
- Preserve `wiki-delivery-sync` file count (`<= 38`) and script byte caps (`wiki.mjs < 36,000 B`, other split scripts `< 37,000 B`).
- Strictly offline validation (never trigger network preset downloads inside `doctor`, `reconcile`, or `overlap-check`).

## Non-Goals

- Downloading remote preset repositories from `wiki.mjs` (`prepareLinkedPresets` network fetches stay owned by explicit `openspec` CLI invocations).

## Done Looks Like

- Projects using OpenSpec 2.4 custom schemas, linked presets, `skip_specs: true`, `initiative` links, or newly scaffolded `openspec new change` directories pass `overlap-check`, `reconcile`, `doctor`, and `validate-openspec-metadata.mjs`, while invalid `.openspec.yaml` keys, `skip_specs` contradictions, and nested `changes/<ns>/<id>` folders fail closed with clear diagnostics.
