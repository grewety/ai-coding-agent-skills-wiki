---
title: "Change Brief — Reduce contained-independent-review, openspec-integration, and README headroom pressure"
type: brief
project: ai-coding-agent-skills
slug: reduce-spec-and-readme-headroom-alerts
change_id: reduce-spec-and-readme-headroom-alerts-01mb0rhavrwvkj3kc0fc782ydz
github_issue: "1216"
scope_paths: README.md, openspec/specs/contained-independent-review/spec.md, openspec/specs/openspec-integration/spec.md
scope_specs: contained-independent-review, openspec-integration
lane: shipped
status: shipped
stage: merged-pending-archive
priority: 30
depends_on: none
prs: "1217, 1219, 1220"
next_action: "Batch OpenSpec archive after Wave-52 PRs (#1216)"
worktree_head: b9c0a0d6dcd758400ba91c48c6279455123e39f5
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 63851ec94ba8b4adf689a6919c3c167c8beaf17f
review_gates_required: none
receipt_sha256: none
summary: "Split contained-independent-review and openspec-integration specs and compressed README headroom below alerts (PR #1217, #1219, #1220; #1216)"
---

# Change Brief: Reduce contained-independent-review, openspec-integration, and README headroom pressure

## Goal

Relieve real `check-candidate` `headroomAlerts` observed in Wave-50:
- `README.md`: `15,188 B` (`12 B` below `15,200 B` warning / `16,000 B` cap).
- `openspec/specs/contained-independent-review/spec.md`: `41,851 B` (above `38,250 B` warning).
- `openspec/specs/openspec-integration/spec.md`: `38,778 B` (above `38,250 B` warning).

## Hard Invariants

- Tighten prose/duplicated version history or split long specification capabilities cleanly without dropping any requirement (`SHALL`/`MUST`), scenario, or normative contract.
- Keep all `tests/documentation.test.mjs`, `openspec validate --all --strict`, and `check:candidate` checks green with zero `headroomAlerts` on these files.

## Done Looks Like

- `README.md`, `contained-independent-review/spec.md`, and `openspec-integration/spec.md` drop below `scripts/limits.json` headroom warning thresholds without behavior or test regressions.
