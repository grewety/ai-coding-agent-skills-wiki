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

- **Start here for your own projects (Linux, macOS, Windows + copy-paste AI setup prompts):** [[concepts/getting-started]]
- **Deeper guides:** [[concepts/release-train-framework]] · [[concepts/operator-prompting-guide]] · [[GLOSSARY]]

---

## Quick Start: Set Up for Your Own Projects (via Your AI Agent)

Do **not** fork this populated vault (it contains project history for `ai-coding-agent-skills`). Instead, install the companion skills from [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills) and paste the starter prompt from [[concepts/getting-started#3. Let Your AI Agent Set Everything Up (Copy-Paste Prompts)]] into Claude Code, Codex, Antigravity, or Hermes—for example:

```text
Use wiki-delivery-sync to set up a clean Obsidian Dataview delivery wiki at <PATH_TO_NEW_WIKI> for <PROJECT_SLUG> (<PATH_TO_REPO>, GitHub: <OWNER/REPO>). Preview all planned files first, keep machine-local paths strictly in gitignored _meta/local.md, and run wiki-check, doctor, and reconcile when done.
```

See [[concepts/getting-started]] for **Stage 1** (single-repo OpenSpec), **Stage 2** (multi-project wiki), **Stage 3** (optional independent reviewer), and cross-platform Linux / macOS / Windows path conventions.

---

## Working in This Repository

1. **In Obsidian:** Open this folder as a vault with the **Dataview** community plugin enabled. Start from [[index]] or [[projects/ai-coding-agent-skills/TRAIN]].
2. **In a fresh Supervisor session:** Paste the one-line resume prompt at the top of that project's `TRAIN.md`. [[AGENTS]] owns the boot read order.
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

- [[concepts/getting-started]] — New-project onboarding guide & copy-paste AI setup prompts (Linux, macOS, Windows)
- [[concepts/release-train-framework]] — Harness-neutral framework & repo-vs-wiki documentation boundary
- [[concepts/operator-prompting-guide]] — 3–4 turn prompting, brief-writing craft, and escalation rules
- [[index]] · [[hot]] · [[log]] · [[GLOSSARY]] · [[_meta/voice]] — Live Dataview dashboards, vocabulary, and Decision Card style
- [[projects/ai-coding-agent-skills/TRAIN]] ([[projects/ai-coding-agent-skills/PROJECT]]) — Product release-train board & governance contract
- [[projects/wiki/TRAIN]] ([[projects/wiki/PROJECT]]) — Control-plane self-improvement board
- [[runbooks/supervisor-dispatch]] · [[runbooks/pitfalls]] · [[runbooks/adapters/README]] — Monitoring loop, pitfalls, and harness adapters
- `decisions/` · `logs/YYYY-MM/` · `references/` — Durable ADRs, monthly activity notes, and architecture evaluations
