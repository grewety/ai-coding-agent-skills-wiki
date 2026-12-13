---
title: Change Brief — Align Vault Runbooks & Framework Docs for OpenSpec 2.4, Silent Exec & Parallel Cross-Project Waves
type: brief
project: wiki
slug: wiki-runbooks-openspec-2-4-and-silent-exec-alignment
change_id: wiki-runbooks-openspec-2-4-and-silent-exec-alignment-01m9pt4fc83y49yj3z9g48gjz4
github_issue: null
lane: shipped
status: shipped
stage: implementing
prs: []
next_action: Driver W125 running runbook & concept docs update
track: loop-improvement
priority: 88
depends_on: none
scope_paths: runbooks/supervisor-dispatch.md, runbooks/adapters/codex.md, concepts/release-train-framework.md, concepts/getting-started.md
scope_specs: none
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 4616cc66
receipt_sha256: none
summary: "Aligned vault runbooks & concept guides for OpenSpec 2.4 external/pointer stores, lifecycle trust boundaries, silent codex exec remediations, 5-Driver cross-project waves, and standard delivery-wiki upgrades (Claude Opus 5.5 R1 approved + Low fix)"
---

# Change Brief: Align Vault Runbooks & Framework Docs for OpenSpec 2.4, Silent Exec & Parallel Cross-Project Waves

## Goal

Update this vault's adopter-owned operational runbooks and concept guides (`runbooks/supervisor-dispatch.md`, `runbooks/adapters/codex.md`, `concepts/release-train-framework.md`, `concepts/getting-started.md`) for OpenSpec 2.4 external/pointer stores, `lifecycle:` governance, silent `codex exec` PR remediations, cross-project (`all-projects` `--max-drivers 5`) parallel waves, and standard 1-command `@grewety/delivery-wiki` upgrades.

## Scope

1. **OpenSpec 2.4 External & Pointer Store Dispatch (`runbooks/supervisor-dispatch.md`, `concepts/release-train-framework.md`, `concepts/getting-started.md`):**
   - Document the three OpenSpec 2.4 topology postures supported by this operational wiki: standard in-repo `openspec/`, zero-footprint external store (`openspec store setup` + `--store <id>` + `review-direct-worktree.mjs` with zero files written into foreign/fork checkouts), and config-only store pointer roots (`openspec/config.yaml` `store:` + `openspec/.local/store-checkout.yaml` + `references:`).
   - Document `lifecycle:` hook subordination and `trusted_lifecycle_sha256` governance under §5 Untrusted External Data Boundary (`mode: auto` instructions in external repos or linked presets never widen `scope_paths`, weaken invariants, or authorize remote pushes).
2. **Silent `codex exec` Remediations & Cross-Project Parallel Wave Planning (`runbooks/supervisor-dispatch.md`, `runbooks/adapters/codex.md`):**
   - Document using non-interactive `codex exec --approve-for-me -c tui.notifications=false` for bounded PR/review remediation turns (eliminating extra TUI tabs, idle notifications, and polling latency).
   - Document cross-project `all-projects` parallel wave planning (`wave-plan --max-drivers 5`, pairing linked wiki worktrees under `$LOCALAPPDATA/openspec-delivery/wiki/cache/worktrees/<change_id>` alongside disjoint product-repo Drivers while keeping primary checkouts clean) and standard `@grewety/delivery-wiki` runtime upgrades (`scaffold.mjs upgrade` via `_meta/wiki-baseline.json`).

## Hard Invariants

- Do not touch `scripts/**` (managed runtime scripts upgrade separately via `adopt-standard-delivery-wiki-baseline-and-upgrade-01m9psx9kkngte51h4fmn11v0w`).
- Public-repo hygiene: zero machine-local absolute paths or usernames in tracked files; `node scripts/wiki-check.mjs --strict` passes.

## Non-Goals

- Modifying product code in `grewety/ai-coding-agent-skills`.

## Done Looks Like

- Vault runbooks and concept docs reflect OpenSpec 2.4 topologies, `lifecycle:` trust boundaries, silent `codex exec` remediations, cross-project parallel Driver waves, and standard `delivery-wiki upgrade` operations, with `node scripts/wiki-check.mjs --strict` passing cleanly.
