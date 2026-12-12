---
title: Change Brief — Wave-Closeout Spec-vs-Code Drift Audit
type: brief
project: ai-coding-agent-skills
slug: wave-closeout-spec-code-drift-audit
change_id: wave-closeout-spec-code-drift-audit-01m9nq5y2gyb26jarm95v28pht
github_issue: 872
lane: shipped
status: shipped
stage: implementing
prs: "875, 876"
next_action: Driver W121-A running propose -> finish-ready
priority: 70
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations-supervisor.test.mjs
scope_specs: release-train-supervision, delivery-wiki
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: cba01f7f
receipt_sha256: none
summary: Wave-closeout spec-vs-code drift audit scoped to shipped scope_specs (opt-in --all-specs); confirmed cited findings become deduplicated Later briefs
---

# Change Brief: Wave-Closeout Spec-vs-Code Drift Audit

## Goal

Add a read-only semantic drift audit, modeled on EGM's `/egm-drift-report`, that compares the canonical `openspec/specs/<capability>/spec.md` files with the current code and docs. It runs at wave closeout, limited to the capabilities touched by the changes the wave shipped (`scope_specs`). Each confirmed divergence becomes a brief.

## Problem Statement

`wiki.mjs reconcile` detects drift between briefs and live git/GitHub state, and archive merges keep the specs updated one change at a time. However, nothing checks whether the 22 canonical specs still describe what the code actually does after many incremental changes. The risk is that specs gradually stop matching behavior, which misleads future fresh-context Drivers and reviewers.

## Scope

1. In `wave-recap`, add a deterministic step that derives the touched capability set from shipped briefs' `scope_specs`, plus an optional `--all-specs` full sweep.
2. Run one fresh read-only reviewer per touched capability, given the spec plus the code paths it names. The reviewer emits `spec-ahead`, `code-ahead` or `contradiction` findings with repo-relative citations.
3. Write findings to the wave recap. Confirmed items are promoted through the existing brief-first path, deduplicated against `now`/`next`/`later`.
4. Add offline tests for touched-set derivation, deduplication, and a zero-finding no-op.

## Hard Invariants

- Read-only on the product repository: no spec or code edits by the audit itself.
- Spend stays within existing automatic caps; the full sweep requires explicit opt-in.
- Anti-self-perpetuation rule applies: only cited, confirmed divergences become briefs.
- Archive immutability and public-repo hygiene are preserved.

## Non-Goals

- Auditing `openspec/changes/archive/`.
- Auto-remediating drift.
- Adopting the EGM plugin or its file layout (`YYYY-MM-DD_DRIFT_REPORT.md`).

## Done Looks Like

- A wave closeout lists drift findings (or a clean result) for the touched capabilities, and any confirmed divergence appears as a deduplicated brief.
- Supervisor tests and `check-candidate` pass with zero new headroom alerts.
