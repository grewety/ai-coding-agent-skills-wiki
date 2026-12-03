---
title: Change Brief — Release Train Operations Skills
type: brief
project: ai-coding-agent-skills
slug: release-train-operations-skills
change_id: release-train-operations-skills-01m8dqv8kqjt236es3t80x0syh
github_issue: 77
prs: "84, 85"
lane: shipped
status: shipped
shipped_date: 2026-11-27
updated: 2026-11-27
shipped_commit: 115db08d
receipt_sha256: 6c274f5f
summary: Shipped release-train-supervisor and wiki-delivery-sync as opt-in delivery-operations bundle (151/151 Pages byte-matched; synced locally)
---

# Change Brief: Release Train Operations Skills

## Goal
Package our proven Markdown-wiki release-train and hands-off Supervisor dispatch workflow into a **2-skill opt-in bundle** in `grewety/ai-coding-agent-skills`, so any project can adopt the same low-friction operational framework using an Obsidian-compatible wiki (`Ar9av/obsidian-wiki` pattern) without heavy ticket systems.

## Scope (2-Skill Opt-In Bundle)
Publish under a new category (e.g. `skills/delivery-operations/`) and a separate opt-in Claude marketplace plugin bundle (`delivery-operations`) without altering `openspec-development` or `autonomous-orchestration`:

1. **`release-train-supervisor`**
   - Fresh-session bootstrap from `hot.md`, `_meta/voice.md`, `_meta/local.md` (gitignored), `PROJECT.md`, and `STATE.md`.
   - Driver pane launch hygiene (worktree-rooted session, SSH agent sourcing, launch verification).
   - Mandatory reactive `schedule` monitoring loop until a real governance stop or completion.
   - Escalation filter (routine checks/diagnostics handled internally; numbered Decision Cards for real gates).
   - Clean `STATE.md` / `hot.md` synchronization at every real stop.

2. **`wiki-delivery-sync`**
   - Scaffolds and maintains an Obsidian-compatible delivery wiki (`index.md`, `hot.md`, `log.md`, `_meta/voice.md`, gitignored `_meta/local.md`, `projects/<repo>/{PROJECT,STATE,TRAIN,SHIPPED}.md`, `briefs/`, `briefs/archive/`, `decisions/`, `runbooks/`).
   - Lane-based release train management (`Now / Next / Later / Parked`) with 1-page Change Briefs using standardized identity-only YAML frontmatter (`slug`, `change_id`, `github_issue`, `lane`, `status`, `updated`).
   - **Mint-once-at-brief-creation identity:** Uses `change-name.mjs generate --slug <slug>` (cryptographic lowercase ULID) once when creating a brief (`briefs/<slug>-<ulid>.md`) so concurrent collaborators never collide; `/openspec-propose` reuses that exact pre-minted `change_id` unchanged (confirming valid ULID and absence in `openspec/changes/`) and binds `github_issue` at propose time.
   - Release closeout distillation: archives completed briefs to `briefs/archive/YYYY-MM-DD-<slug>-<ulid>.md` (with `status: archived`, `shipped_commit`, `receipt_sha256`), appends a 1-row `SHIPPED.md` entry, updates `log.md` + `hot.md` + `index.md`, and promotes durable ADRs without duplicating `tasks.md` or OpenSpec `specs/`/`evidence/`.
   - Public-repo hygiene guardrails (no machine-local paths or secrets in tracked vault files).

## Hard Invariants
- Completely **opt-in**: installing `openspec-development` does not require or pull in `delivery-operations`.
- Passes all existing `ai-coding-agent-skills` packaging, `.well-known/skills/`, Claude marketplace ZIP, and Hermes security scanner gates.
- Preserves portable workflows and synthetic examples (no hardcoded personal paths, usernames, or private host configs).
- Synchronizes `README.md`, `AGENTS.md`, installation docs, and `.claude-plugin/marketplace.json` in the same change.

## Non-Goals
- Replacing OpenSpec `tasks.md` as the mutable per-change task authority.
- Building a custom web UI, database, or ticket-tracker sync daemon.
- Coupling the skills to a single terminal multiplexer (document Herdr cleanly while keeping the supervision contract portable).

## Done Looks Like
- Both skills pass `npm test`, `npm run build`, `openspec validate --all --strict`, `validate:openspec --require-issue`, and zero-waiver independent review.
- `grewety/ai-coding-agent-skills-wiki` serves as the live reference vault maintained by these skills.
