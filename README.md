---
title: AI Coding Agent Skills — Delivery Wiki
type: readme
tags: [wiki, obsidian, release-train, delivery-operations]
---

# AI Coding Agent Skills — Delivery Wiki

A public, Git-tracked Obsidian vault that serves as the **operational control plane and release train** for [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills).

Built on the LLM-maintained wiki pattern ([`Ar9av/obsidian-wiki`](https://github.com/Ar9av/obsidian-wiki)): **plain Markdown is the artifact, Obsidian is the viewer, and Agent Skills drive maintenance.** Roadmap items live as lane-based Change Briefs (`Now / Next / Later / Parked`). Git history and `openspec/changes/archive/` remain the immutable audit record.

## How to Open and Use

1. **In Obsidian:** Open this repository folder as a vault. Start from [[index]] or [[projects/ai-coding-agent-skills/TRAIN]]. The train page embeds live state.
2. **In a fresh Supervisor session:** Paste the one-line resume prompt at the top of that project's `TRAIN.md`. [[AGENTS]] owns the read order.
3. **Machine-local overrides:** Keep local filesystem paths, worker homes, and pinned host configs in `_meta/local.md` (gitignored).

Enable the local check once per clone:

```sh
git config core.hooksPath .githooks
node scripts/wiki-check.mjs
node scripts/wiki.mjs reconcile
```

`wiki.mjs` mints and moves briefs (`brief-new`, `brief-move`, `brief-ship`) under an advisory lock. `reconcile` compares each repo project's `STATE.md` with git and GitHub.

## Structure

- [[concepts/release-train-framework]] — Harness-neutral framework guide
- [[concepts/operator-prompting-guide]] — Short intent-first prompting, brief-writing craft, and escalation mental model
- [[index]] — Master vault index
- [[hot]] — Cross-project index (the live narrative stays in each `STATE.md`)
- [[log]] — Chronological wiki and release log
- [[_meta/voice]] — Operator communication and Decision Card preferences
- [[projects/ai-coding-agent-skills/PROJECT]] — Repository rules and governance contract
- [[projects/ai-coding-agent-skills/STATE]] — Live product state (< 40 lines)
- [[projects/ai-coding-agent-skills/TRAIN]] — Resume line, embedded state, and lanes
- [[projects/ai-coding-agent-skills/SHIPPED]] — 1-row-per-release index
- [[projects/wiki/PROJECT]] — Self-improvement project and corrections inbox
- [[runbooks/supervisor-dispatch]] — Reactive monitoring and escalation filter
- [[runbooks/pitfalls]] — Promoted one-line operational rules
- [[runbooks/adapters/README]] — Harness command sheets
- `decisions/` — Durable architectural decisions (ADRs)
- `references/` — Reference analyses, ecosystem comparisons, and architecture evaluations
