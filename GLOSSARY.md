---
title: Control-Plane Glossary
type: glossary
updated: 2026-11-28
---

# Control-Plane Glossary

Canonical vocabulary for this wiki and its release-train workflows. Use the canonical term in briefs, Decision Cards, and runbooks; avoid the listed synonyms so human operators and agents never confuse roles or artifacts.

| Term | Canonical Meaning | _Avoid_ |
| :--- | :--- | :--- |
| **Supervisor** | Session reading this wiki, reconciling git/GitHub state, monitoring a Driver pane via reactive checks, and presenting numbered Decision Cards at real governance gates. | _orchestrator, director, meta-agent, manager bot_ |
| **Driver** | Execution session running inside a target repository worktree that proposes, implements, verifies, and finishes an OpenSpec change. | _orchestrator, director, implementer, worker bot, coder, runner_ |
| **Independent Reviewer** | Fresh, read-only, separate-workspace reviewer session verifying frozen plans, candidates, and PR-fix deltas. | _self-review, co-author, inline linter_ |
| **Brief** | Self-contained Markdown file at `projects/<name>/briefs/<lane>/<slug>-<ulid>.md` owning a single change's intent, scope, and live frontmatter state. | _ticket, story, spec, state file_ |
| **Lane** | Directory-based release-train state (`now`, `next`, `later`, `parked`, `shipped/YYYY-MM`). Moving a file across lanes via `wiki.mjs brief-move` changes its state. | _column, backlog bucket, queue_ |
| **Decision Card** | Crisp, numbered operator prompt (`1`–`4`, with `1` recommended) emitted only at real governance gates, naming items by title and ID (`<title> (#92)`). | _status dump, wall of text, escalation ping_ |
| **Freeze** | Plan-only checkpoint before code edits where the Driver locks the reviewed OpenSpec proposal, design, specs, and `tasks.md` for exact-plan approval (`approve` / `approve and run`). | _lockdown, sign-off draft, pre-merge_ |
| **Closeout** | Protected publication and archival phase (`finish`): push branch, open/merge PR after CI, archive receipt, close issue, retire worktree, and `wiki.mjs brief-ship`. | _wrap-up, deploy, cleanup_ |
| **Receipt** | Immutable verification record (`receipt.json` + SHA-256) proving independent review and gate completion for a shipped change; its SHA-256 is permanently stamped on the shipped brief while local record directories expire after a 7-day TTL ([ADR 005](decisions/005-xdg-records-standalone-config-and-ttl.md)). | _log dump, transcript, sign-off note_ |
| **Standalone Config** | Permanent, operator-owned project/reviewer configuration (`host-configs/*.json`) stored under `$XDG_CONFIG_HOME/openspec-delivery/<project>/`, completely separate from ephemeral verification records ([ADR 005](decisions/005-xdg-records-standalone-config-and-ttl.md)). | _embedded host config, record-side config_ |
| **Observation** | Lightweight brief in `projects/wiki/briefs/later/` (`status: observation`) recording a process mistake or improvement idea before operator promotion. | _correction, hotfix, auto-rule_ |
