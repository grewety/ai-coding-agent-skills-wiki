---
title: "Change Brief — Eliminate false-positive fleet-status diagnostics for optional bus, budget, inbox, and empty wiki lanes"
type: brief
project: ai-coding-agent-skills
slug: fleet-status-optional-state-diagnostics
change_id: fleet-status-optional-state-diagnostics-01mb1e9286822z3zjw5k4wxaej
github_issue: "1228"
friction_id: fleet-status-optional-state-diagnostics-and-radar-clarity-20261229
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki-fleet-status
lane: shipped
status: shipped
stage: pr-open
priority: 30
depends_on: none
prs: "1229, 1230"
next_action: "Watch PR #1229 CI + Aikido checks"
worktree_head: b2f18a5b242ae657464c3638461ca2cc9b7dbcf0
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: ed95c0efd81f79a12bf6ad116d827957b666de46
review_gates_required: none
receipt_sha256: none
summary: "Eliminated false-positive fleet-status diagnostics for optional bus, budget, inbox, empty lanes, and grantless handovers (#1228, PR #1229)"
---

# Change Brief: Eliminate False-Positive `fleet-status` Diagnostics for Optional Bus, Budget, Inbox, and Empty Wiki Lanes

## Goal

Stop `wiki.mjs fleet-status --json` from reporting false-positive error diagnostics (`12 issues`) on healthy vaults where optional components (Target-Hosted Bus, portfolio budget ledgers, `$RECORDS_ROOT/inbox/`, empty wiki brief lanes, or interactive rotation waves without `grant.json`) are simply unconfigured or empty — while preserving strict fail-closed diagnostics for genuinely corrupt, redirected, symlinked, or unreadable state.

## Scope

1. **Optional budget ledger (`budgetAt` in `wiki-fleet-status.mjs`):** Check regular-file absence cleanly (`lstatSync` with `throwIfNoEntry: false` / `{ missing: true }`). Return `budget: null` with **zero diagnostic** when `portfolio-<project>-budget.json` does not exist; fail closed if it exists and is a symlink, oversized, unreadable, or invalid JSON/schema.
2. **Optional `$RECORDS_ROOT/inbox/` (`pending_notes` in `wiki-fleet-status.mjs`):** After verifying `$RECORDS_ROOT` is a valid owner-private directory, if `inbox/` does not exist (`ENOENT`), return `pending_notes: 0` with **zero diagnostic**; still fail closed if `inbox` exists as a symlink, non-directory, or unreadable directory.
3. **Optional Target-Hosted Bus (`busTarget` in `wiki-fleet-status.mjs`):** Distinguish absent/unconfigured bus (`.vault-state-<hash>` absent, or `bus/target.json` absent when vault state exists cleanly) from redirected/corrupt/conflicting bus state. Return `bus: null` with **zero diagnostic** when unconfigured; preserve `"Redirected or missing directory"` / `"Conflicting vault state"` only for genuine symlink/reparse/corruption anomalies.
4. **Absent empty brief lanes (`snapshot` in `wiki-fleet-status.mjs` + scaffold):** When `projects/<project>/briefs` exists as a valid real directory (non-symlink), treat an absent lane subdirectory (`now`, `next`, `later`, `parked`, `contributed`) as `0` with **zero diagnostic** (still failing closed if a lane entry is a symlink, non-directory, or unreadable). Keep `scaffold.mjs` / `wiki.mjs init` / `project-add` emitting `.gitkeep` in all 5 active lane directories without adding prose to `AGENTS.md` (which sits at `24,574 / 24,576 B` cumulative `byte_caps` headroom).
5. **Clearer train-without-grant classification (`trainStatus` in `wiki-fleet-status.mjs`):** Differentiate a missing `grant.json` alongside interactive/rotation `waves/wave-*/handover.md` from a genuinely corrupt/mismatched `grant.json` without weakening fail-closed runner grant enforcement.
6. **Tests & Mechanical Companions:** Update `tests/wiki-fleet-status.mjs`, `openspec/specs/delivery-wiki-fleet-status/spec.md`, and bump `wiki-delivery-sync` / `@grewety/delivery-wiki` + `delivery-operations` across all pre-approved `openspec-mechanical-companions` (`AGENTS.md` / `skills/delivery-operations/AGENTS.md` must stay under `24,576 B` cumulative `byte_caps` warn threshold!).

## Hard Invariants

- Symlinks, junctions, reparse points, non-owner permissions, corrupt JSON, oversized records, mismatched project/grant identities, and conflicting `.vault-state-*` bindings MUST still fail closed with diagnostics.
- `fleet-status` remains 100% read-only; zero vault writes or vault code execution; zero private file contents leaked.
- `scaffold.mjs` stays <= `46,000 B` (`scriptWarnBytes`) and `AGENTS.md` cumulative chains stay <= `24,576 B` (`agentsChainWarnBytes`).

## Done Looks Like

- `wiki.mjs fleet-status --json` on a clean multi-project vault with no optional bus, no optional budget ledgers, no `inbox/` on idle projects, and empty `wiki` lanes returns **0 false-positive diagnostics** while preserving fail-closed security/corruption diagnostics.
