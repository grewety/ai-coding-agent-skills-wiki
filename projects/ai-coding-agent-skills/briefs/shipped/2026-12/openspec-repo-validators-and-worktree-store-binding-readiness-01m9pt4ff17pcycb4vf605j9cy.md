---
title: Change Brief — OpenSpec 2.4 Repo Metadata Validators, Nested Specs & Worktree Dedicated-Store Readiness
type: brief
project: ai-coding-agent-skills
slug: openspec-repo-validators-and-worktree-store-binding-readiness
change_id: openspec-repo-validators-and-worktree-store-binding-readiness-01m9pt4ff17pcycb4vf605j9cy
github_issue: 890
lane: shipped
status: shipped
stage: archiving
prs: "893, 896"
next_action: "PR #893 merged at ee2d312d; queued for batched wave closure archive PR"
worktree_head: 02f8035071077f4e25f8a45d6e02e611a5093ea5
priority: 82
depends_on: none
scope_paths: scripts/validate-openspec-metadata.mjs, scripts/project-openspec-spec.mjs, scripts/worktree-lifecycle.mjs, tests/openspec-metadata.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: delivery-preflight-and-parity, native-delivery-portability
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: ee2d312da3b372155e7e368516d79ca06b565cc7
receipt_sha256: edf37d98c19b405613ec6cd2d9098e27d7672c21
summary: "Extended repository OpenSpec validators and worktree-lifecycle.mjs for OpenSpec 2.4 metadata, nested capability specs, and dedicated store binding readiness"
---

# Change Brief: OpenSpec 2.4 Repo Metadata Validators, Nested Specs & Worktree Dedicated-Store Readiness

## Goal

Update repository-level OpenSpec validation, spec-projection, and worktree-lifecycle scripts (`scripts/validate-openspec-metadata.mjs`, `scripts/project-openspec-spec.mjs`, `scripts/worktree-lifecycle.mjs`) for full OpenSpec 2.4 compatibility—covering `.openspec.yaml` 2.4 metadata keys (`preset`, `skip_specs`, `retire_capabilities`, `initiative`, `affected_areas`, `goal`, `^x-\S+$` extensions), unknown-key and unread-delta detection, nested capability paths (`openspec/specs/<area>/<id>/spec.md`), namespace-nested change directory rejection, and dedicated store checkout binding (`openspec/.local/store-checkout.yaml`) handling across linked worktrees.

## Scope

1. **OpenSpec 2.4 `.openspec.yaml` & Unread-Delta Validation (`scripts/validate-openspec-metadata.mjs`, `scripts/project-openspec-spec.mjs`):**
   - Validate `.openspec.yaml` against OpenSpec 2.4's `ChangeMetadataSchema` (`schema` or `preset` required; `created` `YYYY-MM-DD`; `goal` string; `affected_areas` string array; `initiative: { store, id }` kebab IDs; `skip_specs` and `retire_capabilities` booleans; lowercase `^x-\S+$` extension keys), rejecting unknown stripped keys (`skip_design`, uppercase `X-*`, whitespace `x- *`).
   - Fail closed on `skip_specs: true` contradictions (files present under `changes/<id>/specs/`), unread non-`spec.md` delta Markdown files under `changes/<id>/specs/` (`specs/foo.md`, `specs/foo/delta.md`), and unsupported namespace-nested change folders (`openspec/changes/<area>/<name>/`).
   - Ensure `validate-openspec-metadata.mjs` and `project-openspec-spec.mjs` support multi-segment nested capability paths (`openspec/specs/<area>/<id>/spec.md`) and `retire_capabilities: true` spec removals cleanly.
2. **Linked Worktree Dedicated Store Binding (`scripts/worktree-lifecycle.mjs`):**
   - When `worktree-lifecycle.mjs create` runs on a repository with a valid `<repo>/openspec/.local/store-checkout.yaml` (`openspec store bind`), propagate a worktree-scoped `openspec/.local/store-checkout.yaml` (`project` bound to the linked worktree's canonical path, self-ignored via `openspec/.local/.gitignore`) and remove that propagated local directory cleanly during `retire`.
3. **Specs & Offline Tests:**
   - Update `delivery-preflight-and-parity` and `native-delivery-portability` specs and add offline tests in `tests/openspec-metadata.test.mjs` and `tests/worktree-lifecycle.test.mjs`.

## Hard Invariants

- Do NOT modify any file under `skills/**` so this brief executes 100% in parallel with `wiki-delivery-sync`, `release-train-supervisor`, and `openspec-delivery` Drivers.
- Existing `spec-driven` changes in `grewety/ai-coding-agent-skills` pass identically (`0` failures, `0` warnings, `0` `headroomAlerts` in `check-candidate.mjs`).

## Non-Goals

- Modifying `skills/delivery-operations/**` or `skills/software-development/**`.

## Done Looks Like

- `validate-openspec-metadata.mjs`, `project-openspec-spec.mjs`, and `worktree-lifecycle.mjs` handle all OpenSpec 2.4 metadata, nested spec, unread-delta, and dedicated store-binding cases with full offline test coverage.
