---
title: Change Brief — Dataview-Driven Self-Contained Briefs & Directory-Based Lanes
type: brief
project: wiki
slug: dataview-directory-lanes
change_id: dataview-directory-lanes-01m8gr3m0ha8ycn29n1hzbddmz
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: dfc59f2
receipt_sha256: none
summary: "Dataview dashboards, git mv directory lanes, invariant brief filenames, and YYYY-MM/ shipped & log sharding"
---

# Change Brief: Dataview-Driven Self-Contained Briefs & Directory-Based Lanes

## Goal

Eliminate merge-conflict friction from concurrent worktrees by removing hand-edited global index/status files (`index.md`, `TRAIN.md` lane bullets, `SHIPPED.md` rows, `log.md` entries) and making each Change Brief and event record a self-contained file whose live state and lane are represented by its **directory location** (moved via `git mv` without renaming the file) and YAML frontmatter—queried dynamically in Obsidian via [`obsidian-dataview`](https://github.com/blacksmithgu/obsidian-dataview). **Fail-closed alternative:** keep a lightweight CLI query/check fallback (`node scripts/wiki.mjs status` / `wiki-check.mjs`) so non-Obsidian agents and CI read the exact same directory/frontmatter source of truth without requiring the Obsidian UI.

## Scope

1. **Directory-Based Release-Train Phases (No Filename Renaming):**
   - Replace flat `projects/<name>/briefs/` + `briefs/archive/YYYY-MM-DD-<change_id>.md` with phase directories under each project, e.g.:
     - `projects/<name>/briefs/now/<change_id>.md`
     - `projects/<name>/briefs/next/<change_id>.md`
     - `projects/<name>/briefs/later/<change_id>.md`
     - `projects/<name>/briefs/parked/<change_id>.md`
     - `projects/<name>/briefs/shipped/YYYY-MM/<change_id>.md` (monthly subdirectories instead of a `YYYY-MM-DD-` filename prefix, keeping the filename `<change_id>.md` invariant across its entire lifecycle and preventing flat-directory bloat).
   - Transitioning lanes or shipping uses `git mv` between directories without renaming `<change_id>.md`.
2. **Self-Contained Frontmatter & Event/Log Records:**
   - Store all delivery metadata (`change_id`, `project`, `title`, `github_issue`, `prs`, `shipped_date`, `shipped_commit`, `receipt_sha256`, `summary`, `updated`) directly inside each brief's frontmatter.
   - Replace single-file `log.md` append contention with per-event or per-month `YYYY-MM/` records (or derive the release log directly from `shipped/YYYY-MM/*.md` frontmatter via Dataview + monthly `logs/YYYY-MM/` notes for non-release events).
3. **Obsidian Dataview Dashboards (Zero-Conflict Global Views):**
   - Convert `TRAIN.md`, `SHIPPED.md`, `index.md`, `log.md`, and `hot.md` (where appropriate) into static templates containing `dataview` query blocks (`TABLE` / `LIST`) that dynamically aggregate self-contained briefs and `YYYY-MM/` records by directory and frontmatter.
   - Because two parallel worktrees only create/move their own `<change_id>.md` file, neither touches shared global lists—eliminating merge conflicts like `index.md` / `TRAIN.md` collisions.
4. **Control-Plane Tooling & Hygiene (`scripts/wiki.mjs`, `scripts/wiki-check.mjs`, `AGENTS.md`):**
   - Update `brief-new`, `brief-move`, and `brief-ship` in `scripts/wiki.mjs` to create files in `briefs/<lane>/<change_id>.md` and move them with `git mv` (into `briefs/shipped/YYYY-MM/<change_id>.md` on ship) without editing global index/train/shipped/log files.
   - Add a read-only CLI summary command (e.g. `node scripts/wiki.mjs view` / `status`) so terminal agents and scripts get the same structured view as Obsidian Dataview.
   - Update `scripts/wiki-check.mjs`, `scripts/wiki.test.mjs`, `AGENTS.md`, and an ADR (`decisions/004-dataview-directory-lanes.md`) to enforce frontmatter/directory consistency and document the Obsidian Dataview prerequisite.
   - Migrate existing active briefs, archived briefs (into `shipped/YYYY-MM/<change_id>.md`), and historical `SHIPPED.md`/`log.md` entries cleanly.

## Hard Invariants

- **Mint-once invariant identity:** `<slug>-<lowercase-ulid>.md` is minted once at creation and never renamed when moving across lanes or into `shipped/YYYY-MM/`.
- **Single source of truth for product tasks:** Native OpenSpec `tasks.md` inside `$REPO_ROOT` remains the sole mutable product task authority; this wiki remains a control plane, not a second task list.
- **Public-repo hygiene:** Machine-local paths remain exclusively in gitignored `_meta/local.md`; `node scripts/wiki-check.mjs` and `node scripts/wiki.mjs reconcile` must pass.
- **Agent-readable without Obsidian UI:** All structured state lives in plain Markdown frontmatter + directory paths so CLI agents and CI never depend on Obsidian running.

## Non-Goals

- Requiring paid Obsidian plugins or custom JavaScript DataviewJS where standard DQL (`dataview`) queries suffice.
- Changing OpenSpec schemas or target software repository structure.

## Done Looks Like

- Two parallel worktrees can independently create, move, or ship briefs with **zero overlapping edits** to global Markdown files (`index.md`, `TRAIN.md`, `SHIPPED.md`, `log.md`).
- `brief-new`, `brief-move`, and `brief-ship` use `git mv` across phase directories and `shipped/YYYY-MM/<change_id>.md` with invariant filenames.
- Obsidian with `obsidian-dataview` renders live `TRAIN.md`, `SHIPPED.md`, `index.md`, and `log.md` tables/lists automatically; `node scripts/wiki-check.mjs`, `node scripts/wiki.mjs reconcile`, and `node --test scripts/wiki.test.mjs` all pass.
