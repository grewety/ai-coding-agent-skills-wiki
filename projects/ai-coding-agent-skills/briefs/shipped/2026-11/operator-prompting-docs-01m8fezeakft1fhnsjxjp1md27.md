---
title: Change Brief — Operator Prompting Craft & Codex Ergonomics Docs
type: brief
project: ai-coding-agent-skills
slug: operator-prompting-docs
change_id: operator-prompting-docs-01m8fezeakft1fhnsjxjp1md27
github_issue: 86
prs: "87, 88"
lane: shipped
status: shipped
shipped_date: 2026-11-28
updated: 2026-11-28
shipped_commit: eb95501b39a8446ae25888c5f72a24ebda484413
receipt_sha256: 7dd11706c8e6e96ded05068e9b1f5a200581cbd982c28be4150821acb3be36f1
summary: Operator prompting craft, Codex ergonomics docs, and delivery-operations 1.0.1 alignment
---

# Change Brief: Operator Prompting Craft & Codex Ergonomics Docs

## Goal
Enrich `docs/openspec-operator-tutorial.md` (and, if `release-train-operations-skills-01m8dqv8kqjt236es3t80x0syh` is already merged on `main`, align the `delivery-operations` brief template and supervisor references) with plain-language operator prompting craft, goal/brief-authoring rules, the exception/escalation mental model, and Codex approval-prompt ergonomics so external adopters get the full low-touch prompting playbook without needing this wiki. **Fail-closed alternative:** if `delivery-operations` is not yet on `main` at propose time, ship the `docs/` updates standalone and leave skill-template alignment for a follow-up.

## Scope
1. **Plain-language prompting & brief-authoring craft (`docs/openspec-operator-tutorial.md`):**
   - Document the 3–4 turn intent-first rhythm, exceptions-only modifiers (`draft only`, `no commits`, `group 1`, `keep the worktree`, `task-guided`, `explicit`), and why operators never paste `AGENTS.md` policy walls or manual SHAs.
   - Add concise goal/brief authoring rules that make planning reviews converge: state the fail-closed alternative in the goal, separate hard invariants from adaptable legacy assumptions, keep mechanisms out of plans, split planning acceptance from execution acceptance, pin facts from read-only checks before propose, default to Goal-First mode, and avoid ambiguous "stop on a failed check" clauses.
   - Add the plain-language exception flow ("what happens when something goes wrong") and an explicit **Never Auto-Approves** list alongside the existing technical workflow diagrams.
   - Add concise fresh-session rollover rules (phase boundaries / ~60% context, verifying synced skills in a fresh session).
2. **Codex approval-prompt ergonomics (`docs/openspec-operator-tutorial.md` + cross-link from `docs/openspec-operator-runbook.md`):**
   - Document launching Codex directly in the change worktree with writable roots up front (`codex --approve-for-me -C "$CHANGE_WORKTREE" --add-dir "$CHANGE_RECORDS"`), checking `/status`, preferring `apply_patch` and direct `review-candidate.mjs` invocation over heredocs/redirects/compound `set -e` wrappers (which defeat Auto-review prefix rules), and escalating outside the network-blocked `workspace-write` sandbox when `gh auth status` falsely reports an invalid token.
3. **Conditional `delivery-operations` alignment (only if `#77` is on `main`):**
   - Fold the brief-authoring rules (fail-closed alternative, hard invariants vs. adaptable legacy assumptions, no mechanisms) into `wiki-delivery-sync`'s brief template/reference.
   - Ensure `release-train-supervisor` references include the Local-CLI Trust-Boundary Filter and PR-fix 2-packet delta-review pre-bundling tip.

## Hard Invariants
- **Hard invariants:** Preserve all existing OpenSpec authority, exact-plan approval, `finish` publication gates, and independent review rules unchanged; keep all tracked docs/examples free of machine-local paths, usernames, or private host configs; leave `openspec/changes/archive/` immutable; synchronize any touched skill/package versions and build outputs in the same change.
- **Adaptable legacy assumptions:** Existing section layout and phrasing in `docs/openspec-operator-tutorial.md` and `docs/openspec-operator-runbook.md` may be reorganized to present plain-language prompting guidance cleanly without duplicating policy contracts.

## Non-Goals
- Changing runtime review scripts, `change-guard.mjs`, `protected-finish.mjs`, or policy enforcement logic.
- Re-introducing superseded Tier A/B OS-containment documentation or unbuilt Stage 2 external portfolio dispatcher docs.

## Done Looks Like
- **Planning acceptance:** Proposal and design pin exact target files and `#77` baseline status from live `git` before propose, keep implementation mechanisms out of docs scope, and stay strictly within docs (plus `delivery-operations` templates only if `#77` is already merged).
- **Execution acceptance:** `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `git diff --check`, and independent candidate review pass with zero findings.
