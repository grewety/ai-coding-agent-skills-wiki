---
title: Master Index
type: index
updated: 2026-11-28
---

# Master Index

Global navigation for this vault. Active and shipped briefs are collected dynamically via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) (or `node scripts/wiki.mjs view` in a terminal) so parallel worktrees never collide on this file.

## Control Plane
- [[concepts/release-train-framework]] — Harness-neutral release-train guide
- [[concepts/operator-prompting-guide]] — Short intent-first prompting, brief-writing craft, and escalation mental model
- [[hot]] — Cross-project index for a fresh session
- [[log]] — Dataview activity & release log (`shipped/YYYY-MM/` + `logs/YYYY-MM/`)
- [[_meta/voice]] — Operator communication style and Decision Card format
- [[runbooks/supervisor-dispatch]] — Reactive monitoring, launch hygiene, and escalation rules
- [[runbooks/pitfalls]] — Promoted one-line operational rules
- [[runbooks/adapters/README]] — Harness command sheets

## Projects
- **ai-coding-agent-skills**
  - [[projects/ai-coding-agent-skills/PROJECT]] — Repo contract, branch policy, and standing governance rules
  - [[projects/ai-coding-agent-skills/STATE]] — Current live execution state
  - [[projects/ai-coding-agent-skills/TRAIN]] — Resume line, live state, and Dataview lane boards
  - [[projects/ai-coding-agent-skills/SHIPPED]] — Dataview shipped releases index
- **wiki**
  - [[projects/wiki/PROJECT]] — Self-improvement contract
  - [[projects/wiki/STATE]] — Live wiki-adaptation state
  - [[projects/wiki/TRAIN]] — Resume line and Dataview adaptation boards
  - [[projects/wiki/SHIPPED]] — Dataview shipped control-plane changes
  - [[projects/wiki/corrections]] — Inbox of process mistakes awaiting promotion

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
- [[decisions/001-direct-cli-reviewer-simplification]] — Pivot from Tier A/B OS containment to a single Direct-CLI Independent Reviewer
- [[decisions/002-lane-based-obsidian-release-train]] — Replace legacy workbooks and ticket friction with a lane-based Obsidian wiki
- [[decisions/003-control-plane-hardening]] — One live narrative, checked mutations, and a promoted correction inbox
- [[decisions/004-dataview-directory-lanes]] — Zero-conflict directory-based lanes, `YYYY-MM/` archives/logs, and Obsidian Dataview dashboards

## References
- [[references/wiki-architecture-evaluation]] — Point-in-time architecture evaluation, ecosystem comparison, and hardening roadmap (2026-11-27)
