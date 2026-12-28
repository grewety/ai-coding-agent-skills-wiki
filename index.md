---
title: Master Index
type: index
updated: 2026-11-29
---

# Master Index

Global navigation for this vault. Active and shipped briefs are collected dynamically via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) (or `node scripts/wiki.mjs view` in a terminal) so parallel worktrees never collide on this file.

## Control Plane
### For AI Agents (compact runtime contracts)
- [Agent Dispatch Contract](runbooks/agent-dispatch-contract.md) — Token-efficient Supervisor/Driver boot table, preflight, escalation matrix, and prompt portability contract
- [Supervisor Dispatch](runbooks/supervisor-dispatch.md) — Full reactive monitoring, OpenSpec 2.4 store, SAST, rotation, and retro rules
- [Operational Pitfalls](runbooks/pitfalls.md) — Promoted one-line operational rules
- [Harness Adapters](runbooks/adapters/README.md) — Harness command sheets

### For Humans (onboarding, concepts & dashboards)
- [Getting Started](concepts/getting-started.md) — Starter setup guide, separation rule of thumb, basic architecture visuals, and copy-paste AI onboarding prompts (Linux, macOS, Windows)
- [Glossary](GLOSSARY.md) — Canonical control-plane vocabulary and `_Avoid_` synonym list
- [Release Train Framework](concepts/release-train-framework.md) — Harness-neutral release-train guide
- [Operator Prompting Guide](concepts/operator-prompting-guide.md) — Short intent-first prompting, brief-writing craft, and escalation mental model
- [Hot Cache](hot.md) — Cross-project Dataview index for a fresh session
- [Activity Log](log.md) — Dataview activity & release log (`shipped/YYYY-MM/` + `logs/YYYY-MM/`)
- [Operator Voice](_meta/voice.md) — Operator communication style and Decision Card format

## Projects
- **ai-coding-agent-skills**
  - [Project Contract](projects/ai-coding-agent-skills/PROJECT.md) — Repo contract, branch policy, and standing governance rules
  - [Release Train](projects/ai-coding-agent-skills/TRAIN.md) — Resume line and Dataview release-train board (`Now / Next / Later / Parked / Shipped`)
- **wiki**
  - [Project Contract](projects/wiki/PROJECT.md) — Self-improvement contract
  - [Release Train](projects/wiki/TRAIN.md) — Resume line and Dataview adaptation board (`Now / Next / Later / Parked / Shipped`)

## Active & Upcoming Briefs (Dataview)

```dataview
TABLE WITHOUT ID
  project AS "Project",
  lane AS "Lane",
  file.link AS "Brief",
  status AS "Status",
  github_issue AS "Issue",
  updated AS "Updated"
FROM "projects"
WHERE type = "brief" AND lane != "shipped"
SORT project ASC, choice(lane = "now", 1, choice(lane = "next", 2, choice(lane = "later", 3, 4))) ASC, updated DESC
```

## Architecture Decisions
- [Architecture Decisions](decisions/README.md) — 3-part ADR gate and decision index
- [Out of Scope](decisions/out-of-scope/README.md) — Settled architectural "no"s and revisit triggers
- [ADR 001 — Direct-CLI Reviewer Simplification](decisions/001-direct-cli-reviewer-simplification.md) — Pivot from Tier A/B OS containment to a single Direct-CLI Independent Reviewer
- [ADR 004 — Dataview Directory Lanes](decisions/004-dataview-directory-lanes.md) — Zero-conflict directory-based lanes, brief-owned live state, `YYYY-MM/` archives/logs, and Obsidian Dataview dashboards
- [ADR 005 — XDG Records, Standalone Config & 7-Day TTL](decisions/005-xdg-records-standalone-config-and-ttl.md) — XDG separation for standalone project config, per-change verification records with 7-day TTL, and ephemeral worktrees

## References
- [Wiki Architecture Evaluation](references/wiki-architecture-evaluation.md) — Point-in-time architecture evaluation, ecosystem comparison, and hardening roadmap (2026-11-27)
- [Ecosystem Inspiration Analysis](references/ecosystem-inspiration-analysis.md) — Follow-up evaluation across 5 reference repos, including `intent-driven-template` & `.agents/` skill salvage (2026-11-29)
- [Elephant-Goldfish Model Evaluation](references/elephant-goldfish-model-evaluation.md) — EGM comparison, 3 adopted review/drift/size-cap briefs, and watch on EGM OpenSpec Change mode #676/#677 (2026-12-12)
- [External Contribution Intake (Design Direction B2)](references/external-contribution-intake.md) — Pre-spec security boundary and verification criteria for turning public GitHub contributions into reviewed briefs (2026-12-13)
- [OpenAI Symphony Evaluation & Adopted Inspirations](references/openai-symphony-evaluation.md) — Symphony `SPEC.md` / `WORKFLOW.md` comparison, adopted worktree hooks & Wave B/C/D invariants, and explicit exclusions (2026-12-28)
- [Warp Evaluation & Adoptable Insights](references/warp-evaluation.md) — Evaluation of `warpdotdev/warp`, `common-skills`, and `warp-factories-skills` vs. our framework, 7 adoptable patterns, and explicit exclusions (2026-12-28)
