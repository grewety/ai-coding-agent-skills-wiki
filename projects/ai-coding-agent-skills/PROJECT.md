---
title: ai-coding-agent-skills — Project Profile
type: project
repo: grewety/ai-coding-agent-skills
updated: 2026-11-27
---

# `grewety/ai-coding-agent-skills`

- **Repository:** [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills)
- **Published Site:** `https://grewety.github.io/ai-coding-agent-skills/`
- **SDLC Mode:** Goal-First (`openspec-delivery-mode: goal-first`), `propose-to-freeze`, `openspec-low-touch: {}`
- **Local Paths & Host Pins:** See gitignored `_meta/local.md` (`$REPO_ROOT`, `$RECORDS_ROOT`, active reviewer config, worker home).

## Standing Governance Contract

1. **Operator decides only:** goal and fail-closed alternatives, dropping a capability, weakening a safeguard, exact frozen-plan approval, `finish` / remote publication, paid external runs outside automatic caps, security/CI dispositions, and post-release `sync-skills`.
2. **Driver owns intra-change plumbing:** preparing evidence, running gates, bounded correction cycles on routine in-scope failures, independent review execution, and local commits.
3. **Single source of truth for tasks:** Native OpenSpec `tasks.md` inside `$REPO_ROOT` is the sole mutable task authority. GitHub issues/PRs and this wiki never act as a second task list.
4. **Archive immutability:** `openspec/changes/archive/` and Git history preserve closed changes verbatim. Active documentation and code describe only the current design.
5. **Synchronized documentation:** Any change to skill prerequisites, versions, installation routes, or workflows updates all affected current guides in the same change before completion.
6. **Reconcile before dispatch:** `STATE.md` keeps a full `Baseline` SHA, an `Open GitHub State` line, and a `Worktree` flag. `node scripts/wiki.mjs reconcile` compares those lines with git and GitHub.
