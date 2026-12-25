---
title: "Change Brief — Add on-demand backlog revisit workflow and safe brief drop/reprioritize helpers"
type: brief
project: ai-coding-agent-skills
slug: backlog-revisit-and-brief-grooming
change_id: backlog-revisit-and-brief-grooming-01mapvqm9fck5nzpxbzf34tvpr
github_issue: "1025"
lane: shipped
status: shipped
stage: propose
priority: 35
depends_on: workflow-next-step-skill-hints-01mapvdkme2eeskcv45f728n60
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, docs/delivery-operations.md, docs/getting-started.md, tests/
prs: "1026, 1027"
next_action: "Add /release-train-supervisor revisit [<project>] backlog grooming mode plus safe wiki.mjs brief-audit, brief-drop, and brief-reprioritize helpers with operator-confirmed Backlog Revisit Cards"
worktree_head: null
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 9b5988fee2869e153a39c9c353ffa655749a0782
receipt_sha256: none
summary: "Added modular wiki-brief-grooming.mjs (brief-audit, brief-drop, brief-reprioritize), Supervisor revisit entrypoint with Backlog Revisit Card, wiki-check wikilink self-dependency hardening, docs invocation table, and 1.35.0/1.27.0/1.43.0 versions (#1025, PR #1026/#1027)"
---

# Change Brief: Add on-demand backlog revisit workflow and safe brief drop/reprioritize helpers

## Goal

Give operators a dedicated, safe, on-demand way to **revisit and groom open briefs** (`next/`, `later/`, `parked/`) *before* starting a new wave—detecting stale or superseded briefs, safely dropping/superseding them, and reprioritizing or re-sequencing execution order without manually hand-editing frontmatter or waiting for an end-of-wave retrospective.

## Verified Findings

Inspected at `grewety/ai-coding-agent-skills` commit `144a3720` and `ai-coding-agent-skills-wiki` commit `83b28f9`:

- **Grooming only happens implicitly at wave closeout:** `runbooks/supervisor-dispatch.md` §8 (Question 7: *Plan Overhaul & Re-Prioritization*) and `AGENTS.md` (*Delete-on-supersede*) describe dropping superseded briefs and reordering `briefs/next/` only at the end of a wave; there is no on-demand `/release-train-supervisor revisit [<project>]` entrypoint before starting a new run.
- **Missing safe CLI primitives in `wiki.mjs`:** `wiki.mjs` provides `brief-new`, `brief-move`, and `brief-ship`, but lacks:
  - a read-only staleness/supersede audit across `next/`, `later/`, and `parked/`,
  - a safe `brief-drop` / `brief-supersede` command that checks reverse `depends_on` references and wikilinks before `git rm`, and
  - a safe `brief-reprioritize` command that updates `priority:` / `depends_on:` with CAS (`--expected-sha`) validation and previews the resulting `wave-plan` ordering.
- **Sequencing:** Depends on `workflow-next-step-skill-hints-01mapvdkme2eeskcv45f728n60` (both extend `release-train-supervisor/SKILL.md`, `decision-gate-bridge.mjs`, `wave-train.mjs`, and `wiki-briefs.mjs`), and sequences after Wave 7 (`headroom-domain-splits-01mapn3ckpmca6619f1qs95ags`).

## Scope

### 1. Read-only backlog audit helper (`wiki.mjs brief-audit`)
Add the planned `brief-audit --project <name> [--json] [--root <dir>]` subcommand (read-only) to inspect all open briefs in `next/`, `later/`, and `parked/` and report:
- **Stale `scope_paths`:** declared paths that no longer exist on the bound product checkout's `main` (when locally bound and clean).
- **Dependency status:** briefs in `later/` whose `depends_on` prerequisites are already shipped (promotion candidates) vs. briefs in `next/` with unmet/broken `depends_on`.
- **Overlap & supersede signals:** pairs with overlapping `scope_paths` across `next/`/`later/`, open briefs sharing a `superseded_by` target, or recently shipped briefs in `shipped/` touching identical `scope_paths` (flagged as *possible supersede — human verify*).
- **Age & lane summary:** ranked view alongside current `wave-plan` order.

### 2. Safe CLI mutation helpers (`wiki.mjs brief-drop` and `wiki.mjs brief-reprioritize`)
- **`brief-drop --project <name> --change-id <id> [--superseded-by <id>] [--reason <text>] [--dry-run | --commit] [--expected-sha <sha256>]`:**
  - Refuses to drop an active `briefs/now/` brief or any brief still referenced by another open brief's `depends_on` (unless all dependents are updated first), listing exact blocking dependents.
  - Enforces the `Delete-on-supersede` policy cleanly via `git rm` (never moving superseded briefs into `briefs/shipped/`), optionally recording the drop/supersede provenance note or verifying `--superseded-by` resolves to a valid active/shipped brief, and running `wiki-check` invariants before returning.
- **`brief-reprioritize --project <name> --change-id <id> [--priority <int>] [--depends-on <ids|none>] [--dry-run | --commit] [--expected-sha <sha256>]`:**
  - Validates nonnegative integer `priority` and valid `depends_on` IDs (rejecting cycles and self-references), updates frontmatter and `updated` UTC date atomically, and outputs the refreshed `wave-plan` ranking preview.

### 3. `/release-train-supervisor revisit [<project>]` entrypoint and Backlog Revisit Card
- Extend `release-train-supervisor/SKILL.md` (`argument-hint: "[next [<project>] | revisit [<project>] | wave-train [<project>] ...]"`) and `decision-gate-bridge.mjs` / `wave-train.mjs` argument validation to accept `revisit [<project>]`.
- Procedure:
  1. Run `wiki.mjs brief-audit --project <name> --json` + `wiki.mjs wave-plan --project <name> --readiness-lint --json` (read-only first).
  2. Present one numbered **Backlog Revisit Card** grouping proposed actions into:
     - **Drop / supersede** (stale or absorbed briefs),
     - **Promote / defer** (`later` ↔ `next` ↔ `parked`), and
     - **Reprioritize / re-sequence** (`priority` / `depends_on` changes + resulting parallel/sequential wave preview).
  3. Apply **only** the operator-approved items via `brief-drop`, `brief-reprioritize`, and `brief-move`, verify `wiki-check --strict`, preview/commit per repo rules, and stop cleanly (suggesting `/release-train-supervisor` or `wave-train` as an advisory next step—never auto-dispatching).

### 4. Documentation, runbook alignment, and tests
- Document `revisit`, `brief-audit`, `brief-drop`, and `brief-reprioritize` in `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/release-train-supervisor/SKILL.md`, `docs/delivery-operations.md`, and `docs/getting-started.md` (and synchronize skill versions, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, and `packages/delivery-wiki-cli/package.json` per `PROJECT.md`).
- Add unit tests covering:
  - `brief-audit` stale path, met-dependency, overlap, and supersede-candidate detection,
  - `brief-drop` refusal on `briefs/now/`, refusal on live reverse `depends_on`, `--dry-run`, `--expected-sha` CAS guard, and clean `git rm`,
  - `brief-reprioritize` cycle rejection, CAS guard, frontmatter update, and `wave-plan` reordering, and
  - `revisit [<project>]` argument validation in `release-train-supervisor`.

## Hard Invariants

- **Zero unattended deletions or reprioritizations:** `revisit` MUST present a Backlog Revisit Card and obtain explicit operator approval before calling `brief-drop`, `brief-reprioritize`, or `brief-move`.
- **Never drop active `briefs/now/` work or break `depends_on` integrity:** `brief-drop` fails closed if the target is in `now/` or referenced by another open brief's `depends_on`.
- **Delete-on-supersede preserved:** Dropped/superseded briefs are removed via `git rm` (retaining Git history), never archived into `briefs/shipped/`.
- **Zero auto-dispatch:** Completing `revisit` leaves the vault clean and stops without claiming leases or launching Drivers.
- Keep `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate` green across Linux, macOS, and Windows.

## Non-Goals

- Automatically deleting or mutating briefs during `wave-plan`, `heartbeat`, or `/release-train-supervisor next`.
- Editing or closing GitHub issues automatically during `brief-drop`.
- Replacing the mandatory end-of-wave 7-question retrospective (though §8 Question 7 can reuse the new `brief-drop` / `brief-reprioritize` primitives).

## Done Looks Like

- Running `/release-train-supervisor revisit [<project>]` audits open briefs, surfaces stale/superseded/reorder candidates in one Backlog Revisit Card, applies only approved drops/moves/reprioritizations via safe CAS-guarded `wiki.mjs` commands, and exits with a verified clean vault and refreshed wave order.
- All unit, packaging, documentation, OpenSpec, and candidate checks pass across Linux, macOS, and Windows.

## Planning and evidence

Proposal and issue binding are pending. Use this full identity (`backlog-revisit-and-brief-grooming-01mapvqm9fck5nzpxbzf34tvpr`) for the native proposal and any later archive. Keep execution tasks and delivery evidence with native OpenSpec.
