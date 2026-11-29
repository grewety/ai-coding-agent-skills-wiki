---
title: Wiki self-improvement
type: project
role: self-improvement
updated: 2026-11-27
---

# Wiki self-improvement

This project adapts the control plane while delivery is in flight. It is not a second task list for [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills).

## Contract

1. **Observations in `briefs/later/`.** Record a process mistake as a lightweight brief in `projects/wiki/briefs/later/` (`status: observation`). Do not edit a runbook or skill from the observation itself.
2. **Operator promotes.** A numbered Decision Card promotes an observation brief into `briefs/next/`, into [Operational Pitfalls](../../runbooks/pitfalls.md), or drops it.
3. **Same lanes.** A promoted brief moves across `briefs/{now,next,later,parked}/` via `git mv` (`node scripts/wiki.mjs brief-move`), renders on [TRAIN.md](TRAIN.md), and closes through `node scripts/wiki.mjs brief-ship` into `briefs/shipped/YYYY-MM/`.
4. **Product tasks stay in OpenSpec.** Nothing in this project writes `tasks.md` or `openspec/changes/` in a target repository.
5. **Public text only.** Machine-local paths stay in `_meta/local.md`.
