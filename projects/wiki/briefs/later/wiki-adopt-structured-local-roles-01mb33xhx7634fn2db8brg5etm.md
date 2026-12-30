---
title: "Change Brief — Adopt structured _meta/local.md roles and remove hardcoded model pins from tracked wiki docs"
type: brief
project: wiki
slug: wiki-adopt-structured-local-roles
change_id: wiki-adopt-structured-local-roles-01mb33xhx7634fn2db8brg5etm
github_issue: null
scope_paths: AGENTS.md, runbooks/supervisor-dispatch.md, runbooks/adapters/README.md
scope_specs: none
lane: later
status: brief
stage: brief
priority: 19
depends_on: local-structured-role-config-and-rotation-01mb33xhr64wmfesc5w6fbrwr1
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Adopt Structured `_meta/local.md` Roles in Delivery Wiki

## Goal

After the managed `@grewety/delivery-wiki` runtime ships structured `_meta/local.md` `roles:` support:
1. Upgrade this wiki's managed runtime and migrate gitignored `_meta/local.md` frontmatter to declare `roles.supervisor` (`agy`, `gemini-4-hydrogen-high`, `high`), `roles.driver`, and `roles.reviewer.second_opinion`.
2. Replace hardcoded `agy --model gemini-4-hydrogen-high --effort high` strings in tracked `AGENTS.md`, `runbooks/supervisor-dispatch.md`, and `runbooks/adapters/README.md` with references to `_meta/local.md` `roles.supervisor` and `wiki.mjs local-config`.

## Hard Invariants

- Never commit `_meta/local.md` or machine-local paths.
- `node scripts/wiki-check.mjs --strict` passes on Linux, macOS, and Windows CI.

## Done Looks Like

- Zero operator-specific model pins remain in tracked wiki prose; rotation resolves `gemini-4-hydrogen-high --effort high` automatically from `_meta/local.md`.
