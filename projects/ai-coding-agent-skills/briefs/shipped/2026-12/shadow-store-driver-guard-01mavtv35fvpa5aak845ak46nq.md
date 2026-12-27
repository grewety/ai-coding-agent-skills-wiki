---
title: Change Brief — Forbid product-repo openspec writes for shadow-store projects
type: brief
project: ai-coding-agent-skills
slug: shadow-store-driver-guard
change_id: shadow-store-driver-guard-01mavtv35fvpa5aak845ak46nq
github_issue: "1094"
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, skills/delivery-operations/release-train-supervisor/references/dispatch.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json
scope_specs: release-train-supervision, delivery-wiki
lane: shipped
status: shipped
stage: proposing
prs: "1095, 1096"
next_action: "Driver proposing, freezing, implementing, and verifying issue 1094 in linked worktree"
worktree_head: null
updated: 2026-12-27
track: loop-improvement
priority: 8
depends_on: none
shipped_date: 2026-12-27
shipped_commit: b1f33d1b
review_gates_required: none
receipt_sha256: none
summary: "Guard shadow/external-store projects against product openspec/ writes across readiness lint, Driver prompt bytes, and pre-integration tree checks (#1094)"
---

# Change Brief: Forbid product-repo openspec writes for shadow-store projects

## Goal

Prevent sandboxed Drivers from creating untracked `openspec/` directories inside product repositories when a project stores its OpenSpec specs in a shadow/external store inside the delivery wiki vault, and warn before integration if untracked `openspec/` stubs appear.

## Scope

- Detect shadow-store projects in `wave-plan --readiness-lint` / dispatch planning (for example, `projects/<project>/openspec/specs/` present in the wiki vault or external-store mode configured while the product repo has no tracked `openspec/` directory).
- Automatically inject an explicit invariant into generated Driver prompts (`driver-prompt.mjs` and `references/dispatch.md` templates): never create an `openspec/` directory inside the product repository; keep all OpenSpec specs in the wiki/external store.
- Add a pre-merge / pre-integration check warning (or fail-closed guard for configured external-store projects) when an untracked `openspec/` directory exists in the product worktree so stub files cannot be blindly copied over richer shadow specs.
- Add unit tests covering shadow-store detection, prompt invariant injection, and untracked `openspec/` detection in synthetic temp repos.
- Keep `skills/delivery-operations/AGENTS.md` untouched and keep both `release-train-supervision` and `delivery-wiki` specs strictly below `45,000` B.

## Hard Invariants

- Never auto-delete user files or overwrite existing specs in the wiki shadow store without explicit diff verification.
- Never hardcode machine-local paths, usernames, project names, or terminal addresses in tracked repository files.
- Keep `shadow-store` prompt injection purely declarative/subordinate to `AGENTS.md` and operator phase grants.

## Non-Goals

- Changing how in-repo OpenSpec projects store `openspec/` files.
- Automatically migrating existing shadow stores into `openspec store setup`.

## Done Looks Like

- Shadow-store / external-store projects receive an automatic prompt invariant forbidding product-repo `openspec/` creation.
- Readiness lint and pre-integration checks detect untracked `openspec/` directories in shadow-store product worktrees.
- Unit tests pass across POSIX and Windows with synthetic fixtures, and docs explain the guardrail clearly.
