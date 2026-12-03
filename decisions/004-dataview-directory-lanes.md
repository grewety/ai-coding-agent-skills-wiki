---
title: ADR 004 — Dataview Dashboards, Directory-Based Lanes, Brief-Owned State, and YYYY-MM Archives
type: decision
status: accepted
updated: 2026-11-28
---

# ADR 004: Dataview Dashboards, Directory-Based Lanes, Brief-Owned State, and `YYYY-MM/` Archives

## Context

In the initial wiki layout (retired ADRs 002 and 003, preserved in Git history), every brief creation, lane change, or closeout mutated shared global Markdown files (`index.md`, `TRAIN.md`, `STATE.md`, `SHIPPED.md`, `log.md`, `corrections.md`) and renamed archived briefs from `<change_id>.md` to `archive/YYYY-MM-DD-<change_id>.md`. That created three concrete problems during parallel work:

1. **Merge conflicts on global files:** Concurrent worktrees creating, updating, or shipping independent briefs collided on `index.md`, `TRAIN.md`, `STATE.md`, `SHIPPED.md`, `log.md`, and `corrections.md`.
2. **Broken wikilinks on ship & flat-directory bloat:** Adding a `YYYY-MM-DD-` prefix on closeout broke wikilinks to `<change_id>`, and a single `archive/` directory grows unboundedly over time.
3. **Duplicate status surfaces:** Embedding `STATE.md` inside `TRAIN.md` duplicated per-change status, and splitting `SHIPPED.md` and `corrections.md` outside the lane model added unnecessary file types.

## Decision

1. **Directory-based release-train states (`git mv`, invariant filenames):**
   - Active briefs live in `projects/<name>/briefs/{now,next,later,parked}/<change_id>.md`.
   - Shipped briefs live in `projects/<name>/briefs/shipped/YYYY-MM/<change_id>.md` (`shipped` is simply the terminal state of the train).
   - `<change_id>.md` is never renamed across its lifecycle; transitions use `git mv` between directories. Basename wikilinks (`[[<change_id>]]`) remain valid forever.
2. **Brief-owned live state & unified observations (no `STATE.md`, `SHIPPED.md`, or `corrections.md`):**
   - Each brief carries its own live state (`project`, `lane`, `status`, `stage`, `github_issue`, `prs`, `next_action`, `worktree_head`, `updated`) and, on closeout, its shipping stamp (`shipped_date`, `shipped_commit`, `receipt_sha256`, `summary`).
   - Process observations are lightweight briefs in `projects/wiki/briefs/later/<change_id>.md` with `status: observation`, promoted to `next` or `runbooks/pitfalls.md` only after an operator decision.
   - Non-release activity notes live as individual files in `logs/YYYY-MM/YYYY-MM-DD-<slug>.md` (`type: log-entry`).
3. **Two files per project + Obsidian Dataview dashboards + CLI fallback:**
   - Each project has only `PROJECT.md` (contract) and `TRAIN.md` (static Dataview board rendering `Now`, `Next`, `Later`, `Parked`, and `Shipped`).
   - `index.md`, `hot.md`, `TRAIN.md`, and `log.md` are static templates containing `dataview` DQL query blocks (`obsidian-dataview`).
   - `node scripts/wiki.mjs view [--project <name>]` renders the exact same directory/frontmatter truth in terminals and CI without requiring Obsidian.
   - `node scripts/wiki.mjs reconcile` compares active `briefs/now/` directly against live git (`$REPO_ROOT` / active worktree) and GitHub (`gh issue list` / `gh pr list`).
   - `brief-new`, `brief-move`, `brief-ship`, and `log-new` touch **only** the target brief or log file—zero global files are mutated.
4. **Retained control-plane foundations (folded from retired ADRs 002 & 003):**
   - Public Obsidian vault repository with machine-local paths and host pins isolated in `.gitignored` `_meta/local.md`.
   - Fail-closed hygiene and structural validation in `scripts/wiki-check.mjs` (pre-commit hook + GitHub Actions), plus `.wiki.lock` and atomic writes in `scripts/wiki.mjs`.
   - Harness-neutral governance prose with harness-specific command sheets isolated in `runbooks/adapters/`.
   - Dedicated `projects/wiki/` self-improvement project using the same lane model, with reusable `delivery-operations` skill templates packaged in `grewety/ai-coding-agent-skills`.

## Consequences

- Parallel worktrees can create, update, move, or ship different briefs with **zero overlapping edits** to any shared Markdown file.
- `scripts/wiki-check.mjs` enforces directory-to-frontmatter alignment (`lane` matches parent folder, `project` matches project folder, invariant `<change_id>.md` filename, `YYYY-MM` monthly sharding under `shipped/` and `logs/`).
- Obsidian users need the free community [`obsidian-dataview`](https://github.com/blacksmithgu/obsidian-dataview) plugin enabled to view live tables; CLI agents and GitHub viewers can use `node scripts/wiki.mjs view` and inspect the phase directories directly.
