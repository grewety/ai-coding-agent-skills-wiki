---
title: "Change Brief — Rename private feedback/ intake directory to inbox/ with legacy fallback"
type: brief
project: ai-coding-agent-skills
slug: rename-feedback-dir-to-inbox
change_id: rename-feedback-dir-to-inbox-01maxv4nq4rpztw81w7db0k4r7
github_issue: 1134
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, tests/feedback-loop.mjs, tests/delivery-operations-briefs.test.mjs, tests/documentation.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, README.md, AGENTS.md, CHANGELOG.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, openspec/specs/delivery-wiki/spec.md
scope_specs: delivery-wiki
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 8
depends_on: none
prs: "1135, 1136"
next_action: none
worktree_head: 300c3674bcc3fe227bdd1d958c371322867572be
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 5d84b9cf584352d088b3503a44114ff35d020d61
review_gates_required: none
receipt_sha256: none
summary: Generalized private cross-wiki intake directory to inbox/ with legacy feedback/ fallback, fail-closed directory validation, and inbox-first deduplication (PR 1135, 1136; release-train-supervisor 1.31.15 in delivery-operations 1.49.22)
---

# Change Brief: Rename private `feedback/` intake directory to `inbox/` with legacy fallback

## Goal

Generalize the private cross-wiki intake directory under `$RECORDS_ROOT` from `feedback/` to **`inbox/`** (per explicit operator choice) so it naturally covers bug reports, operational observations, CI findings, and general cross-project proposals—while preserving a clean backwards-compatible read fallback for any pre-existing notes left in legacy `feedback/` directories and avoiding any collision with the existing `intake/<project>/<change_id>.json` custody ledger.

## Scope

1. Update `skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs` so `intake` scans `$RECORDS_ROOT/inbox/` as the primary untrusted intake directory (and falls back to / merges legacy `$RECORDS_ROOT/feedback/` notes transparently without breaking existing callers or duplicating items).
2. Update references, specs, and docs (`skills/delivery-operations/release-train-supervisor/references/wave-train.md`, `references/self-improvement-loop.md`, `docs/delivery-operations.md`, `openspec/specs/delivery-wiki/spec.md`) to use `inbox/` as the canonical private intake directory (documenting legacy `feedback/` read compatibility).
3. Update `tests/feedback-loop.mjs`, `tests/delivery-operations-briefs.test.mjs`, and `tests/documentation.test.mjs` to test `inbox/` primary intake, legacy `feedback/` fallback, and deduplication across both directories.
4. Bump `release-train-supervisor` skill version and its owning marketplace plugin version plus all required `openspec-mechanical-companions` (`SKILL.md`, `skills/delivery-operations/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, affected `docs/*.md`, `tests/{claude-packaging,well-known-skills,release-notes,documentation}.test.mjs`).

## Hard Invariants

- Treat all `inbox/` and legacy `feedback/` notes strictly as untrusted data; preserve every security, symlink, containment, and schema validation check in `feedback-loop.mjs`.
- Do not collide with `intake/<project>/<change_id>.json` custody retention files.
- Keep `README.md` strictly below `15,200 B` (`readmeWarnBytes`) and maintain zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.
- Update all affected mechanical companions in the same change.

## Non-Goals

- Renaming the `intake/<project>/` custody directory or removing the `feedback-loop.mjs` CLI entrypoint filename (preserve external CLI invocation compatibility unless explicitly requested).

## Done Looks Like

- `$RECORDS_ROOT/inbox/` is the canonical private intake directory across `feedback-loop.mjs`, specs, docs, and tests, legacy `$RECORDS_ROOT/feedback/` notes remain safely readable without duplication, and all verification/packaging/headroom checks pass cleanly.
