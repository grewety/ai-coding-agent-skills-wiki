---
title: ADR 003 — Control-Plane Hardening
type: decision
status: superseded
superseded_by: decisions/004-dataview-directory-lanes
date: 2026-11-27
---

# ADR 003: Control-Plane Hardening

## Context
The first vault draft kept the same incident in `hot.md` and `projects/<repo>/STATE.md`, hardcoded one harness's commands in the bootstrap contract, and had no check that would stop a public-repo path leak. Comparable Markdown control planes (`Ar9av/obsidian-wiki`, Open-GSD) already use a lock and a small mutation tool. `kkonstvol-lab/obsidian-memory` keeps a correction inbox that a human promotes.

## Decision
1. `STATE.md` is the only live narrative. `hot.md` is a cross-project index under 500 words.
2. `scripts/wiki-check.mjs` fails closed on path and secret leaks, broken wikilinks, brief identity, lane agreement, and the size budgets. A pre-commit hook and a GitHub Action run it.
3. `scripts/wiki.mjs` owns `brief-new`, `brief-move`, `brief-ship`, and `reconcile`, with an advisory lock and atomic replace.
4. Harness command flags live in `runbooks/adapters/`. Governance prose stays harness-neutral.
5. `projects/wiki/` is the self-improvement project. `corrections.md` is an inbox. An operator decision promotes a row into a brief or into `runbooks/pitfalls.md`.

## Consequences
- A second project does not require a second copy of an incident paragraph.
- The same vault can be supervised from more than one harness.
- Process changes have a lane and an audit row instead of an unreviewed edit.
