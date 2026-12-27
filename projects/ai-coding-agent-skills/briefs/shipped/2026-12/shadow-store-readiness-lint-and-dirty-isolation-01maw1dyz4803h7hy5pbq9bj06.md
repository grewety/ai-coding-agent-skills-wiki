---
title: Change Brief — Shadow-store readiness-lint and multi-project dirty isolation
type: brief
project: ai-coding-agent-skills
slug: shadow-store-readiness-lint-and-dirty-isolation
change_id: shadow-store-readiness-lint-and-dirty-isolation-01maw1dyz4803h7hy5pbq9bj06
github_issue: "1097"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json
scope_specs: delivery-wiki
lane: shipped
status: shipped
stage: planning
prs: "1101, 1102"
next_action: "Phase 1 planning & charter-v1 (#1097)"
worktree_head: 7a245a39312325dec00fa1e3135953d9e115bf9a
updated: 2026-12-27
track: loop-improvement
priority: 9
depends_on: none
shipped_date: 2026-12-27
shipped_commit: 4e1f41274fff51837c18628a7924442ae6b5eeef
review_gates_required: none
receipt_sha256: none
summary: "Resolved shadow/external store scope_specs and spec-path readiness-lint plus scoped sibling-dirt isolation for read-only wave-plan --project (wiki-delivery-sync 1.39.13, bundle 1.49.15)"
---

# Change Brief: Shadow-store readiness-lint and multi-project dirty isolation

## Goal

Eliminate two multi-project / shadow-store frictions observed in `wiki-delivery-sync` during a bounded Wave-Train run:
1. `wave-plan --readiness-lint` emits false `missing scope openspec/specs/<cap>` warnings for projects whose OpenSpec store lives inside the vault (shadow store) rather than in the product repository.
2. A sibling project's uncommitted `brief-move` in a shared multi-project vault causes `wiki.mjs wave-plan --project <other-project>` to hard-fail with `Wiki primary checkout dirty`, even when the target project's own lane, briefs, and product checkout are completely clean.

## Friction Context (Sanitized)

- **Friction key 1:** `shadow-store-readiness-lint-missing-scope`
- **Observed behavior 1:**
  - Command: `node scripts/wiki.mjs wave-plan --project <project-a> --readiness-lint --json`
  - Output: `<change-id> has missing scope openspec/specs/<cap>`
  - Actual state: `<vault>/projects/<project-a>/openspec/specs/<cap>/spec.md` exists and is valid; `<project-a>` uses a standalone OpenSpec shadow store (no `openspec/` in product repo).
- **Friction key 2:** `wave-plan-blocked-by-sibling-project-dirty-move`
- **Observed behavior 2:**
  - Sibling `<project-b>` has a staged `RM projects/<project-b>/briefs/next/<id>.md -> projects/<project-b>/briefs/now/<id>.md` in the shared vault.
  - Command: `node scripts/wiki.mjs wave-plan --project <project-a> --json`
  - Exit 1: `Wiki primary checkout dirty: <vault>; settle tracked and untracked changes`
  - Meanwhile `brief-move --project <project-a>` and `git commit --only -- <project-a paths>` both succeed without touching `<project-b>`.

## Scope

1. In `readiness-lint` (`wiki-wave.mjs` / `wiki.mjs`), resolve `scope_specs` against the project's registered shadow/external OpenSpec store root (when configured and verified) in addition to the product checkout's `openspec/specs/`. Only warn when the spec is absent from the authoritative store for that project.
2. For `wave-plan --project <name>`, decide and implement safe isolation semantics (or clear diagnostic guidance):
   - Option A (preferred if safe): scope the dirty-checkout block for read-only `--project <name>` planning to paths affecting `<name>` (`projects/<name>/**`, root shared config/scripts), emitting a non-blocking warning naming the unrelated dirty sibling project path(s).
   - Option B: if vault-wide cleanliness remains a hard invariant, surface the exact dirty paths in the error message and explicitly document the recommended linked-worktree or `--only` workflow for concurrent multi-project Supervisors.
3. Add unit tests covering:
   - shadow-store project with existing `projects/<p>/openspec/specs/<cap>/spec.md` produces zero false `missing scope` warnings,
   - shadow-store project with genuinely missing spec still emits the warning,
   - multi-project vault with unrelated dirty sibling brief under `projects/<other>/briefs/` matches the chosen isolation contract.

## Hard Invariants

- Never weaken dirty-checkout protection for the target project itself or for write commands that modify shared vault files.
- Never leak machine-local paths or silently commit/discard unrelated sibling changes.
- Preserve existing in-repo OpenSpec project validation unchanged.

## Non-Goals

- Auto-committing or reconciling another project's uncommitted changes.
- Disabling strict dirty checks for `wiki-check` or vault-wide mutations.

## Done Looks Like

- `wave-plan --project <shadow-project> --readiness-lint --json` passes with zero false `missing scope` warnings when specs exist in the shadow/external store.
- Concurrent multi-project Supervisors do not hit opaque dirty-checkout failures from unrelated sibling `brief-move` operations (or receive exact path-scoped diagnostics).
- Targeted unit tests cover both cases and pass.
