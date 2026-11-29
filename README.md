---
title: AI Coding Agent Skills — Delivery Wiki
type: readme
tags: [wiki, obsidian, release-train, delivery-operations, getting-started]
---

# AI Coding Agent Skills — Delivery Wiki

A public, Git-tracked Obsidian vault that serves as the **operational control plane and release train** for [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills)—and the reference blueprint for running spec-driven AI delivery across your own projects.

## What This Is & Why It Matters

Ad-hoc AI coding breaks down when **session context drifts** and **humans become full-time babysitters** reviewing unverified code and updating ticket trackers. This approach pairs two lightweight, Git-native layers:

- **In each code repository (`OpenSpec + Companion Skills`):** Behavior specs and `tasks.md` live next to the code. An isolated **Driver** worktree plans, implements, runs gates, and passes an **independent read-only AI review** before you touch a PR—cutting routine delivery to **2 human decisions** (`Approve & Run` and `Finish`).
- **Across your repositories (`Markdown Delivery Wiki`):** Plain Markdown **Briefs** replace Jira/Linear. Directory placement owns release-train state (`now / next / later / parked / shipped/YYYY-MM`), [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) renders live boards with **zero merge conflicts**, and a **Supervisor** session resumes any project from one line.

```mermaid
flowchart LR
  You["You (Operator)"] -->|"Intent + 2 Decisions"| Sup["Supervisor + Delivery Wiki (Obsidian)"]
  Sup -->|"Dispatches & Monitors"| DrvA["Driver Worktree (Repo A)"]
  Sup -->|"Dispatches & Monitors"| DrvB["Driver Worktree (Repo B)"]
  DrvA -->|"Independent Check"| Rev["Read-Only Reviewer CLI"]
  DrvB -->|"Independent Check"| Rev
```

```mermaid
flowchart LR
  B["1. 1-Page Brief"] --> F["2. Plan Freeze (You: Approve & Run)"]
  F --> E["3. Auto Build, Gates & Independent Review"]
  E --> S["4. Ship & Archive (You: Finish)"]
```

- **Start here for your own projects (Linux, macOS, Windows + copy-paste AI setup prompts):** [Getting Started](concepts/getting-started.md)
- **Deeper guides:** [Release Train Framework](concepts/release-train-framework.md) · [Operator Prompting Guide](concepts/operator-prompting-guide.md) · [Glossary](GLOSSARY.md)

---

## Rule of Thumb: How the Separation Works

Keep each artifact in the layer that matches its **versioning lifecycle**—using one question:

> **"If someone checks out `<product-repo>` at commit `X` without this wiki—or changes product behavior in a PR—must this artifact exist there and update in the same commit?"**

```mermaid
flowchart TD
  Q{"Must it travel with code at commit X?"}
  Q -->|"Yes (code-coupled)"| Repo["Product Repo: openspec/, tasks.md, docs/, adr/, AGENTS.md"]
  Q -->|"No, cross-repo planning or policy"| Wiki["Delivery Wiki: briefs/, decisions/, runbooks/, concepts/"]
  Q -->|"No, machine-local or ephemeral"| Local["Untracked Local: _meta/local.md + OS XDG / AppData"]
```

- **Product Repo (`<product-repo>`):** Executable OpenSpec specs, active `tasks.md` *(sole task list)*, product `docs/`, repo `adr/`, and repo `AGENTS.md`.
- **Delivery Wiki (`<wiki-repo>`):** Pre-spec 1-page `briefs/` (`now / next / later / parked / shipped`), cross-project `decisions/`, `runbooks/`, and `references/`.
- **Machine-Local (`_meta/local.md` + OS config/state):** Local checkout paths, standalone reviewer configs (`~/.config` or `%APPDATA%`), and 7-day-TTL verification records (`~/.local/state` or `%LOCALAPPDATA%`).
- **Intent-first exception:** Agents push back with a numbered Decision Card if a change blurs these boundaries *or* if a strict split adds pointless ceremony for a single-repo prototype or docs-only project. Full rules: [Documentation Placement Rule of Thumb](concepts/release-train-framework.md#documentation-placement-rule-of-thumb-product-repo-vs-operational-wiki) · [ADR 005 (OS Config & 7-Day TTL)](decisions/005-xdg-records-standalone-config-and-ttl.md).

---

## Quick Start: Set Up for Your Own Projects (via Your AI Agent)

Do **not** fork this populated vault (it contains project history for `ai-coding-agent-skills`). Instead, install the companion skills from [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills) and paste a starter prompt from [Getting Started — Copy-Paste Prompts](concepts/getting-started.md#let-your-ai-agent-set-everything-up-copy-paste-prompts) into Claude Code, Codex, Antigravity, or Hermes—for example:

```text
Use wiki-delivery-sync to set up a clean Obsidian Dataview delivery wiki at <PATH_TO_NEW_WIKI> for <PROJECT_SLUG> (<PATH_TO_REPO>, GitHub: <OWNER/REPO>). Preview all planned files first, keep machine-local paths strictly in gitignored _meta/local.md, and run wiki-check, doctor, and reconcile when done.
```

See [Getting Started](concepts/getting-started.md) for **Stage 1** (single-repo OpenSpec), **Stage 2** (multi-project wiki), **Stage 3** (optional independent reviewer), and Linux / macOS / Windows path conventions.

---

## Working in This Repository

1. **In Obsidian or on GitHub:** Standard Markdown links work on GitHub; opening this folder in Obsidian with the **Dataview** plugin also renders live query tables in [Master Index](index.md) and [Release Train (`ai-coding-agent-skills`)](projects/ai-coding-agent-skills/TRAIN.md).
2. **In a fresh Supervisor session:** Paste the one-line resume prompt at the top of that project's `TRAIN.md`. [AGENTS.md](AGENTS.md) owns the boot read order.
3. **Machine-local overrides:** Keep local checkout paths, worker homes, and pinned host configs in `_meta/local.md` (gitignored).

Enable local checks once per clone (Linux, macOS, or Windows; on Windows also set `git config --global core.longpaths true`):

```sh
git config core.hooksPath .githooks
node scripts/wiki.mjs doctor
node scripts/wiki-check.mjs
node scripts/wiki.mjs reconcile
node scripts/wiki.mjs view
```

## Vault Structure

- [Getting Started](concepts/getting-started.md) — New-project onboarding guide, separation rule of thumb, & copy-paste AI setup prompts (Linux, macOS, Windows)
- [Release Train Framework](concepts/release-train-framework.md) — Harness-neutral framework & repo-vs-wiki documentation boundary
- [Operator Prompting Guide](concepts/operator-prompting-guide.md) — 3–4 turn prompting, brief-writing craft, and escalation rules
- [Master Index](index.md) · [Hot Cache](hot.md) · [Activity Log](log.md) · [Glossary](GLOSSARY.md) · [Operator Voice](_meta/voice.md) — Dashboards, vocabulary, and Decision Card style
- [Product Train (`ai-coding-agent-skills`)](projects/ai-coding-agent-skills/TRAIN.md) ([Project Contract](projects/ai-coding-agent-skills/PROJECT.md)) — Product release-train board & governance rules
- [Wiki Train (`wiki`)](projects/wiki/TRAIN.md) ([Project Contract](projects/wiki/PROJECT.md)) — Control-plane self-improvement board
- [Supervisor Dispatch](runbooks/supervisor-dispatch.md) · [Operational Pitfalls](runbooks/pitfalls.md) · [Harness Adapters](runbooks/adapters/README.md) — Monitoring loop, pitfalls, and harness command sheets
- [Architecture Decisions](decisions/README.md) ([Out of Scope](decisions/out-of-scope/README.md)) · [References (`ecosystem-inspiration-analysis`)](references/ecosystem-inspiration-analysis.md)
