---
title: AI Coding Agent Skills — Delivery Wiki
type: readme
tags: [wiki, obsidian, release-train, delivery-operations]
---

# AI Coding Agent Skills — Delivery Wiki

A public, Git-tracked Obsidian vault that serves as the **operational control plane and release train** for [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills).

Built on the LLM-maintained wiki pattern ([`Ar9av/obsidian-wiki`](https://github.com/Ar9av/obsidian-wiki)) with [`obsidian-dataview`](https://github.com/blacksmithgu/obsidian-dataview): **self-contained Markdown briefs are the source of truth, directory placement is the release-train state (`now / next / later / parked / shipped/YYYY-MM`), and Obsidian Dataview renders live dashboards with zero global-file merge conflicts.** Git history and `openspec/changes/archive/` remain the immutable audit record.

## How to Open and Use

1. **In Obsidian:** Open this repository folder as a vault with the free **Dataview** community plugin enabled. Start from [[index]] or [[projects/ai-coding-agent-skills/TRAIN]].
2. **In a fresh Supervisor session:** Paste the one-line resume prompt at the top of that project's `TRAIN.md`. [[AGENTS]] owns the read order.
3. **Machine-local overrides:** Keep local filesystem paths, worker homes, and pinned host configs in `_meta/local.md` (gitignored).

Enable the local check once per clone:

```sh
git config core.hooksPath .githooks
node scripts/wiki.mjs doctor
node scripts/wiki-check.mjs
node scripts/wiki.mjs reconcile
node scripts/wiki.mjs view
```

`wiki.mjs` mints and moves briefs (`brief-new`, `brief-move`, `brief-ship` with `--dry-run` and `--expected-sha` CAS guards), writes monthly log entries (`log-new`), renders terminal views (`view`), reconciles active `briefs/now/` against live git and GitHub (`reconcile`), and runs a read-only environment/vault preflight (`doctor`). Run `node scripts/wiki.mjs <command> --help` for examples. `wiki-check.mjs` runs two-tier (`fail` / `warn`, or `--strict`) hygiene, wikilink/anchor, CLI-drift, adapter, and stale-brief validation.

## Structure

- [[concepts/release-train-framework]] — Harness-neutral framework guide
- [[concepts/operator-prompting-guide]] — Short intent-first prompting, brief-writing craft, and escalation mental model
- [[index]] — Master Dataview vault index
- [[hot]] — Cross-project Dataview index of in-flight briefs
- [[log]] — Dataview release & activity log (`shipped/YYYY-MM/` + `logs/YYYY-MM/`)
- [[_meta/voice]] — Operator communication and Decision Card preferences
- [[projects/ai-coding-agent-skills/PROJECT]] — Repository rules and governance contract
- [[projects/ai-coding-agent-skills/TRAIN]] — Resume line and Dataview release-train board (`Now / Next / Later / Parked / Shipped`)
- [[projects/wiki/PROJECT]] — Control-plane self-improvement contract
- [[projects/wiki/TRAIN]] — Control-plane Dataview board (process observations start in `briefs/later/`)
- [[runbooks/supervisor-dispatch]] — Reactive monitoring and escalation filter
- [[runbooks/pitfalls]] — Promoted one-line operational rules
- [[runbooks/adapters/README]] — Harness command sheets
- `decisions/` — Durable architectural decisions (ADRs)
- `logs/YYYY-MM/` — Self-contained non-release activity notes
- `references/` — Reference analyses, ecosystem comparisons, and architecture evaluations
