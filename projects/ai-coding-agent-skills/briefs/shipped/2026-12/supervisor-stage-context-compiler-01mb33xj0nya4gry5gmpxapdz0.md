---
title: "Change Brief — P0.1: Project- and stage-scoped Supervisor boot and context compiler"
type: brief
project: ai-coding-agent-skills
slug: supervisor-stage-context-compiler
change_id: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
github_issue: "1245"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/, skills/delivery-operations/wiki-delivery-sync/templates/, openspec/specs/delivery-wiki/spec.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md
scope_specs: delivery-wiki
lane: shipped
status: shipped
stage: review
priority: 20
depends_on: local-structured-role-config-and-rotation-01mb33xhr64wmfesc5w6fbrwr1
prs: "1246, 1248"
next_action: "Watch PR #1246 CI checks, merge via Refinery on green, archive, and brief-ship"
worktree_head: 7fab9b818b108d8acb8813d793f48cf56ee0feff
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 7dd6715d7c195bbceed0c6ba42f1d901ccf1f859
review_gates_required: none
receipt_sha256: none
summary: "Project- and stage-scoped Supervisor boot and context compiler (#1245)"
---

# Change Brief: Project- and Stage-Scoped Supervisor Boot & Context Compiler (P0.1)

> Tri-model ROI synthesis (Opus 5.6 High + Codex Astra 6.3 High + Gemini Neon High): largest Supervisor context-window win (~40-64 KB / 10-16k tokens saved per session).

## Goal

Add a `context` subcommand (`wiki.mjs` `context --project <name|all> --stage <boot|plan|dispatch|monitor|review|finish|closeout|rotate> [--change-id <id>] --json`, building on `recap`, `reconcile --json`, and `view`) that compiles a compact, deterministic, completeness-checked JSON projection containing only the bindings, active briefs, drift, holds, effective roles, and required references for the current project and stage—replacing unconditional reading of every `PROJECT.md`, `TRAIN.md`, and full `supervisor-dispatch.md` at boot.

## Hard Invariants

- Read-only; zero mutations or grants.
- Explicit completeness markers (never silent character truncation of mandatory policy).
- Brief goals, invariants, and non-goals stay prose and are read in full for the active change.

## Done Looks Like

- Fresh Supervisor boot consumes `wiki.mjs context --stage boot --json` (cutting boot load from ~24-27k tokens toward ~3-5k tokens) with full test coverage.
