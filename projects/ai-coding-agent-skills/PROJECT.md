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

## Standing Automatic Caps (No Operator Interrupt Needed)

- **Diagnostic probes & Direct-CLI reviews:** Local diagnostic probes (`<= $0.25` / `--probe`) and Direct-CLI planning, execution, closure, and PR-fix reviews up to **`$25.00` / 10 reviews per change** (matching `AGENTS.md` `openspec-low-touch: {}`) are pre-authorized without interrupting the operator, including sending sealed public-repo packets under the pinned `host.json`.
- **Baseline-matching Hermes cautions:** During `finish`, if the local Hermes release scan produces **zero new findings** compared to `main` (finding-by-finding match after line-number shifts), accept the unchanged baseline cautions automatically without interrupting the operator; escalate immediately if any new finding appears.
- **Post-merge `install:local --update`:** Automatically included whenever the operator authorizes a merge or `finish` (no separate post-release sync confirmation needed).
- **Target operator touches per change:** Only 2 — exact frozen-plan Approval Card (`approve and run`) and `finish` publication authority (plus genuine goal/scope/safeguard or new security/CI findings if encountered).
6. **Reconcile before dispatch:** Active briefs in `briefs/now/` own their live `github_issue`, `prs`, and `worktree_head` frontmatter. `node scripts/wiki.mjs reconcile` compares active briefs with live git and GitHub before any Driver command.
