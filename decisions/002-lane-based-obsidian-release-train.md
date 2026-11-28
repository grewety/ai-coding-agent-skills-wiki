---
title: ADR 002 — Lane-Based Obsidian Wiki Release Train
type: decision
status: superseded
superseded_by: decisions/004-dataview-directory-lanes
date: 2026-11-27
---

# ADR 002: Lane-Based Obsidian Wiki Release Train

## Context
Maintaining a single `OVERVIEW.md` workbook in a personal cloud-workbook folder grew to ~95 KB as historical closure essays, live session state, roadmap tables, and operational runbooks tangled together. Traditional ticket trackers (Jira/GitHub Projects) add unnecessary UI friction and duplicate local Markdown context.

## Decision
1. Move the operational control plane into a dedicated public Obsidian vault repository (`grewety/ai-coding-agent-skills-wiki`) modeled on [`Ar9av/obsidian-wiki`](https://github.com/Ar9av/obsidian-wiki).
2. Separate concerns cleanly:
   - `hot.md` + `STATE.md` (< 40 lines) for zero-bloat fresh-session resume.
   - `TRAIN.md` with **lane-based ordering** (`Now / Next / Later / Parked`) and 1-page `briefs/` instead of fractional item numbers (`0.5`, `4.5`, `5.5`).
   - `SHIPPED.md` as a 1-row-per-release index (relying on Git and `openspec/changes/archive/` for full history).
   - `.gitignored` `_meta/local.md` for machine-local paths and host pins so the vault stays public-safe.
3. Package the reusable Supervisor and Wiki-Sync workflows as a 2-skill opt-in bundle (`release-train-supervisor` + `wiki-delivery-sync`) inside `grewety/ai-coding-agent-skills`.

## Consequences
- Fresh Supervisor sessions boot in ~100 lines instead of 95 KB.
- Personal cloud-workbook notes remain decoupled from public project operations.
- The wiki serves as both the live release train and the practical reference implementation of the upcoming `delivery-operations` skill bundle.
