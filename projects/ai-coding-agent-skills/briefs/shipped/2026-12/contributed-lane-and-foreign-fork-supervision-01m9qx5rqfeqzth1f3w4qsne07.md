---
title: Change Brief — Add Contributed Lane and Foreign-Upstream Fork Support to Wiki and Supervisor
type: brief
project: ai-coding-agent-skills
slug: contributed-lane-and-foreign-fork-supervision
change_id: contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07
github_issue: 941
prs: "#942, #943"
lane: shipped
status: shipped
stage: archiving
next_action: "Monitoring archive PR #943 checks before squash merge"
worktree_head: 651a62424515a88cdd574ba41f6cb5f6f4ac81b3
priority: 82
depends_on: external-store-env-probe-parity-01m9r623c4ns708h4q282fwhqq
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/references/closeout.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-publication-evidence.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/templates/change-brief.md, skills/delivery-operations/wiki-delivery-sync/templates/release-train.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, docs-lab/multi-repo/zero-footprint-fork-contributions.md, docs-lab/multi-repo/delivery-wiki-and-skills.md, docs-lab/multi-repo/stores-and-pointers.md, docs-lab/guides/release-train-supervision.md, docs-lab/reference/cli.md, docs-lab/reference/glossary.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-workflows.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: foreign-fork-contributions, pr-watch-snapshot
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: de3f320b88c5ae007ccdbc575f08027a0ef7aa51
receipt_sha256: none
summary: "Added contributed lane, merge_authority: external, upstream reconciliation, cross-fork pr-watch-snapshot, and end-to-end fork tutorial (wiki-delivery-sync 1.28.0, release-train-supervisor 1.21.0, delivery-operations 1.35.0)"
---

# Change Brief: Add Contributed Lane and Foreign-Upstream Fork Support to Wiki and Supervisor

## Goal

Add first-class foreign-upstream contribution support to `wiki-delivery-sync` and `release-train-supervisor` — introducing an explicit `merge_authority` boundary (`operator | external`), two-remote fork-to-upstream metadata (`upstream_repository` / optional `upstream_branch`), and a dedicated **`contributed`** pre-shipped lane (`briefs/contributed/<change_id>.md`) — together with synchronized guides, skill instructions, and end-to-end fork contribution tutorials so operators using sibling external OpenSpec stores can track, submit, hand off, and close cross-fork pull requests cleanly.

## Problem Statement

Sibling external OpenSpec stores (`openspec_mode: external-store`) already keep forked product repositories free of delivery files, but `wiki-delivery-sync` and `release-train-supervisor` still assume **operator-owned integration into a single `origin` repository**:

1. **No accurate lane for submitted external PRs (`now` vs `parked` vs `shipped`):**
   - Leaving a submitted cross-fork PR in `briefs/now/` triggers 14-day `stale-brief` warnings, consumes a global Driver slot in `wave-plan`, expects an active linked worktree in `reconcile`, and keeps Supervisor polling timers running indefinitely while waiting on external maintainers.
   - Moving it to `briefs/shipped/YYYY-MM/` is false (not merged yet, may still require rebases/review changes or be closed unmerged, and `shipped/` satisfies `depends_on`).
   - Holding it in `briefs/parked/` conflates completed, review-ready upstream PRs with paused, blocked, or abandoned work.
2. **Terminology clarity (`contributed` over `published`):**
   - `published` is already used inside `openspec-delivery` for internal finish readiness (`publish-ready`) and post-merge skill distribution (`release.state: "published"`). Using **`contributed`** unambiguously denotes operator-completed work submitted to an external maintainer who owns the merge gate.
3. **Single-remote (`origin`) assumption across reconciliation, CI checks, and supervision:**
   - `PROJECT.md`, `reconcile --online`, `doctor --online`, `pr-watch-snapshot.mjs`, and `wave-train.md` (`Refinery`) assume branches base off `origin/<default>`, PRs live on `origin`, and the operator runs protected merges there.
   - In a foreign-fork contribution, branches base off `upstream/<default>`, push to `origin` (the fork), and open cross-fork PRs against `upstream_repository`; Refinery merge claims do not apply because the operator lacks upstream merge authority.

## Scope

1. **Project Merge-Authority & Upstream Topology Schema (`wiki-delivery-sync`):**
   - Support optional, backward-compatible `PROJECT.md` frontmatter fields:
     - `merge_authority: operator | external` (default `operator` when omitted)
     - `upstream_repository: <owner/name>` (validated portable owner/repo; paired with `merge_authority: external`)
     - optional `upstream_branch: <branch>` (defaulting to upstream default branch when omitted)
   - Support optional `--merge-authority` and `--upstream-repository` flags on `project-add` (preserving offline preview + confirmation contract).
   - Add `contributed` to the canonical lane inventory (`briefs/contributed/<change_id>.md`), ordered immediately before `shipped` in `wiki.mjs view`, `templates/release-train.md`, and scaffolded `TRAIN.md` Dataview boards.
   - Scaffold `projects/<name>/briefs/contributed/.gitkeep` in `starterFiles()` and `registrationFiles()`, with additive backward-compatible `wiki.mjs upgrade`.
2. **CLI Lifecycle, Validation & Two-Remote Reconciliation (`wiki.mjs`, `wiki-briefs.mjs`, `wiki-check.mjs`, `wiki-overlap.mjs`, `wiki-wave.mjs`):**
   - Support `brief-new --lane contributed`, `brief-move --lane contributed` (bidirectional `now` ↔ `contributed`, `contributed` → `parked`, and `contributed` → `shipped/YYYY-MM/` via `brief-ship`), plus metadata fields `upstream_pr`, `contributed_date`, and `contributed_commit` (`status: contributed`).
   - Validate `briefs/contributed/<change_id>.md` in `wiki-check.mjs` (`lane: contributed`, `status: contributed`, portable HTTPS `upstream_pr` URL matching `upstream_repository` when declared, valid `contributed_date`, valid commit SHA `contributed_commit`) and `PROJECT.md` `merge_authority` / `upstream_repository`.
   - Exclude `briefs/contributed/` from the 14-day `stale-brief` warning, active Driver slot consumption, `shippedIds` (so `depends_on` still requires verified upstream merge in `shipped/YYYY-MM/`), and `wave-plan` dispatch, while preserving global single-copy `<change_id>` uniqueness across all lanes and `shipped/YYYY-MM/`.
   - Update `reconcile` and `doctor` so `briefs/contributed/` never reports missing-worktree or fork-PR drift; with explicit `--online`, inspect `upstream_pr` against `upstream_repository` (and report clearly when a contributed PR is `MERGED`, `CLOSED`, or `CHANGES_REQUESTED`) and check main CI health against `upstream_repository` when `merge_authority: external`.
3. **Supervisor Handoff & Cross-Fork PR Watch (`release-train-supervisor`):**
   - Document and enforce the `merge_authority: external` handoff boundary across `SKILL.md`, `references/driver-safeguards.md`, `references/wave-train.md`, and `references/cli-efficiency.md`:
     - Base Driver worktrees off the verified `upstream/<default>` commit (fetching `upstream` separately from `origin`), push the feature branch to `origin`, and open/track the cross-fork PR on `upstream_repository`.
     - Skip `Refinery` merge claims when `merge_authority: external`; once contributor gates, independent review, and cross-fork PR publication pass, transition `now` → `contributed` and retire active Driver monitoring timers cleanly.
     - Re-enter `contributed` → `now` only on review feedback/rebase requests, `contributed` → `shipped/YYYY-MM/` after verified upstream merge + external-store archive, or `contributed` → `parked` if closed unmerged/superseded.
   - Ensure `scripts/pr-watch-snapshot.mjs` supports watching cross-fork PRs on `upstream_repository` cleanly without assuming head and base belong to the same GitHub repository.
4. **Documentation, Instructions & Tutorials (Required in the Same Change):**
   - Update `docs-lab/multi-repo/zero-footprint-fork-contributions.md` into a complete end-to-end tutorial covering sibling store setup, two-remote (`origin` + `upstream`) fork registration (`merge_authority: external`, `upstream_repository`), submitting a cross-fork PR, transitioning to `briefs/contributed/`, handling review/rebase feedback, and shipping after upstream merge.
   - Update `docs-lab/multi-repo/delivery-wiki-and-skills.md`, `docs-lab/multi-repo/stores-and-pointers.md`, `docs-lab/guides/release-train-supervision.md`, `docs-lab/reference/cli.md`, `docs-lab/reference/glossary.md`, `docs/delivery-operations.md`, `skills/delivery-operations/AGENTS.md`, `README.md`, and `AGENTS.md` with the `contributed` lane, `merge_authority: external` contract, and updated lane/workflow diagrams.
   - Keep `openspec-mechanical-companions` synchronized (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, and packaging/docs tests).
5. **OpenSpec Specs & Regression Tests:**
   - Capture the normative requirements in a new dedicated capability spec (`openspec/specs/foreign-fork-contributions/spec.md`) plus targeted updates to `openspec/specs/pr-watch-snapshot/spec.md`, keeping `openspec/specs/delivery-wiki/spec.md` (`<= 36,000 B`) and `openspec/specs/release-train-supervision/spec.md` (`<= 34,000 B`) strictly within their byte ceilings.
   - Add deterministic offline regression tests in `tests/delivery-operations.test.mjs`, `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, and `tests/documentation.test.mjs`.

## Sequencing Note

- Sequence after any active Wave touching `wiki-delivery-sync` / `release-train-supervisor` (such as Wave 132 `#928`) before promoting from `later/` to `next/`.
- Companion brief `openspec-delivery-foreign-upstream-contribution-custody-01m9qx5s2sd9zjtj9r0a2egkpq` builds on this vocabulary for `openspec-delivery` custody and squash/rebase closeout.

## Hard Invariants

- **Backward-compatible default:** Vaults and projects without `merge_authority` default to `operator` and behave 100% identically; pre-`contributed` vaults upgrade cleanly via `wiki.mjs upgrade`.
- **Strict `contributed` boundary:** `contributed` holds only published, review-ready work gated by external merge authority — never incomplete/paused work (`parked`), never operator-mergeable PRs (`now`), and never satisfies `depends_on` until moved to `briefs/shipped/YYYY-MM/`.
- **Invariant `<change_id>.md` & single copy:** Moving into/out of `briefs/contributed/` preserves `<change_id>.md` verbatim via `git mv`; duplicate `<change_id>` copies remain rejected across all lanes and `shipped/YYYY-MM/`.
- **Offline-by-default CLI:** Zero GitHub network calls unless `--online` is explicitly passed; never auto-create, mutate, or merge upstream PRs from `wiki.mjs`.
- **Caps & hygiene:** Respect all root `AGENTS.md` ceilings (`wiki-delivery-sync <= 42` files, `SKILL.md <= 24,000 B`, scripts `< 46,000 B` warning / `<= 50,000 B` hard cap, `delivery-wiki/spec.md <= 36,000 B`, `release-train-supervision/spec.md <= 34,000 B`) and keep all examples synthetic with zero machine-local paths.

## Non-Goals

- Modifying `openspec-delivery` cryptographic custody, `change-guard.mjs`, or `protected-finish.mjs` for squash/rebase upstream merges (owned by `openspec-delivery-foreign-upstream-contribution-custody-01m9qx5s2sd9zjtj9r0a2egkpq`).
- Supporting OpenSpec stores nested inside a delivery wiki vault (sibling Git stores remain the canonical design).
- Automating upstream PR creation or merging from `wiki.mjs`.

## Done Looks Like

- `wiki-delivery-sync` and `release-train-supervisor` support `merge_authority: external`, `upstream_repository`, and `briefs/contributed/<change_id>.md` across CLI commands, validation, reconciliation, wave planning, upgrades, and cross-fork PR watching.
- All documentation, skill instructions, and tutorials (especially `docs-lab/multi-repo/zero-footprint-fork-contributions.md` and `docs/delivery-operations.md`) are updated and synchronized in the same change.
- Affected `node --test` suites, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass with zero `headroomAlerts`.
