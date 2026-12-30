---
title: "Change Brief — Tag default-path idle records_root ENOENT provenance in wiki fleet-status"
type: brief
project: ai-coding-agent-skills
slug: fleet-status-idle-records-provenance
change_id: fleet-status-idle-records-provenance-01mb33xkkj6r4gzqvrrejfcfd5
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wiki-fleet-status.mjs, packages/delivery-wiki-cli/package.json, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: delivery-wiki-fleet-status
lane: later
status: brief
stage: brief
priority: 30
depends_on: none
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Tag Default-Path Idle `records_root` ENOENT Provenance in `wiki fleet-status`

> Follow-up from Wave 55 Slot 2 (`radar-tooltip-dedup-and-idle-records-clarity-01mb2xtzc22ztx4ztrvsr9v6ax`, Decision 6).

## Goal

In `wiki-fleet-status.mjs`, distinguish an uninitialized default `$RECORDS_ROOT/<project>` directory on an idle project (`lanes.now === 0`) from a missing explicitly-configured `records_root` by emitting an explicit, backward-compatible provenance/severity classification in `fleet-status --json` so Delivery Radar can safely hide the red issue badge for untouched default idle projects while keeping missing custom paths and all custody/permission/symlink/corruption errors strictly counted.

## Hard Invariants

- Read-only schema v1 backward compatibility preserved.
- Explicitly-configured missing `records_root`, symlinks, junctions, unsafe permissions, and corrupt JSON ALWAYS remain actionable error diagnostics.

## Done Looks Like

- `wiki-fleet-status.mjs` tags default-path idle `ENOENT` cleanly with deterministic tests, ready for Delivery Radar to consume without breaking `1.42.4` compatibility.
