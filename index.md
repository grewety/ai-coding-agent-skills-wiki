---
title: Master Index
type: index
updated: 2026-11-29
---

# Master Index

Global navigation for this vault. Active and shipped briefs are collected dynamically via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) (or `node scripts/wiki.mjs view` in a terminal) so parallel worktrees never collide on this file.

## Control Plane
- [[concepts/getting-started]] — Starter setup guide, basic architecture visuals, and copy-paste AI onboarding prompts (Linux, macOS, Windows)
- [[GLOSSARY]] — Canonical control-plane vocabulary and `_Avoid_` synonym list
- [[concepts/release-train-framework]] — Harness-neutral release-train guide
- [[concepts/operator-prompting-guide]] — Short intent-first prompting, brief-writing craft, and escalation mental model
- [[hot]] — Cross-project Dataview index for a fresh session
- [[log]] — Dataview activity & release log (`shipped/YYYY-MM/` + `logs/YYYY-MM/`)
- [[_meta/voice]] — Operator communication style and Decision Card format
- [[runbooks/supervisor-dispatch]] — Reactive monitoring, launch hygiene, and escalation rules
- [[runbooks/pitfalls]] — Promoted one-line operational rules
- [[runbooks/adapters/README]] — Harness command sheets

## Projects
- **ai-coding-agent-skills**
  - [[projects/ai-coding-agent-skills/PROJECT]] — Repo contract, branch policy, and standing governance rules
  - [[projects/ai-coding-agent-skills/TRAIN]] — Resume line and Dataview release-train board (`Now / Next / Later / Parked / Shipped`)
- **wiki**
  - [[projects/wiki/PROJECT]] — Self-improvement contract
  - [[projects/wiki/TRAIN]] — Resume line and Dataview adaptation board (`Now / Next / Later / Parked / Shipped`)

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
- [[decisions/README]] — 3-part ADR gate and decision index
- [[decisions/out-of-scope/README]] — Settled architectural "no"s and revisit triggers
- [[decisions/001-direct-cli-reviewer-simplification]] — Pivot from Tier A/B OS containment to a single Direct-CLI Independent Reviewer
- [[decisions/004-dataview-directory-lanes]] — Zero-conflict directory-based lanes, brief-owned live state, `YYYY-MM/` archives/logs, and Obsidian Dataview dashboards
- [[decisions/005-xdg-records-standalone-config-and-ttl]] — XDG separation for standalone project config, per-change verification records with 7-day TTL, and ephemeral worktrees

## References
- [[references/wiki-architecture-evaluation]] — Point-in-time architecture evaluation, ecosystem comparison, and hardening roadmap (2026-11-27)
- [[references/ecosystem-inspiration-analysis]] — Follow-up evaluation across 5 reference repos, including `intent-driven-template` & `.agents/` skill salvage (2026-11-29)
