---
title: ADR 004 — Dataview Dashboards, Directory-Based Lanes, and YYYY-MM Archives
type: decision
status: accepted
updated: 2026-11-28
---

# ADR 004: Dataview Dashboards, Directory-Based Lanes, and `YYYY-MM/` Archives

## Context

In the initial wiki layout ([[decisions/002-lane-based-obsidian-release-train]], [[decisions/003-control-plane-hardening]]), every brief creation, lane change, or closeout mutated shared global Markdown files (`index.md`, `TRAIN.md`, `SHIPPED.md`, `log.md`) and renamed archived briefs from `<change_id>.md` to `archive/YYYY-MM-DD-<change_id>.md`. That created two concrete problems during parallel work:

1. **Merge conflicts on global files:** Two concurrent worktrees creating or shipping independent briefs both modified `index.md`, `TRAIN.md`, `SHIPPED.md`, and `log.md`.
2. **Broken wikilinks on ship & flat-directory bloat:** Adding a `YYYY-MM-DD-` prefix on closeout broke wikilinks to `<change_id>`, and a single `archive/` directory grows unboundedly over time.

## Decision

1. **Directory-based release-train phases (`git mv`, invariant filenames):**
   - Active briefs live in `projects/<name>/briefs/{now,next,later,parked}/<change_id>.md`.
   - Shipped briefs live in `projects/<name>/briefs/shipped/YYYY-MM/<change_id>.md`.
   - `<change_id>.md` is never renamed across its lifecycle; transitions use `git mv` between directories. Basename wikilinks (`[[<change_id>]]`) remain valid forever.
2. **Self-contained frontmatter & `logs/YYYY-MM/`:**
   - Each brief carries all delivery metadata (`project`, `lane`, `status`, `github_issue`, `prs`, `shipped_date`, `shipped_commit`, `receipt_sha256`, `summary`, `updated`) in its YAML frontmatter.
   - Non-release activity notes live as individual files in `logs/YYYY-MM/YYYY-MM-DD-<slug>.md` (`type: log-entry`).
3. **Obsidian Dataview dashboards + CLI fallback:**
   - `index.md`, `TRAIN.md`, `SHIPPED.md`, and `log.md` are static templates containing `dataview` DQL query blocks (`obsidian-dataview`) that dynamically aggregate self-contained briefs and `logs/YYYY-MM/` notes.
   - `node scripts/wiki.mjs view [--project <name>]` renders the exact same directory/frontmatter truth in terminals and CI without requiring the Obsidian UI.
   - `brief-new`, `brief-move`, `brief-ship`, and `log-new` touch only the target brief/log file (and `STATE.md` on `brief-ship`), never editing shared global lists.

## Consequences

- Parallel worktrees can create, move, or ship different briefs with zero merge conflicts on global index/train/shipped/log files.
- `scripts/wiki-check.mjs` enforces directory-to-frontmatter alignment (`lane` matches parent folder, `project` matches project folder, invariant `<change_id>.md` filename, `YYYY-MM` monthly sharding under `shipped/` and `logs/`).
- Obsidian users need the free community [`obsidian-dataview`](https://github.com/blacksmithgu/obsidian-dataview) plugin enabled to view live tables; CLI agents and GitHub viewers can use `node scripts/wiki.mjs view` and inspect the phase directories directly.
