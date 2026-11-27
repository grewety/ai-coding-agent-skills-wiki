---
title: Wiki self-improvement
type: project
role: self-improvement
updated: 2026-11-27
---

# Wiki self-improvement

This project adapts the control plane while delivery is in flight. It is not a second task list for [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills).

## Contract

1. **Inbox first.** Append one observation to [[projects/wiki/corrections]]. Do not edit a runbook, skill, or `STATE.md` from the observation itself.
2. **Operator promotes.** A numbered Decision Card promotes an `open` row into a brief, into [[runbooks/pitfalls]], or into a rejection. Mark the row `promoted` or `rejected` in the same edit as the brief.
3. **Same lanes.** A promoted brief uses `Now / Next / Later / Parked` on [[projects/wiki/TRAIN]] and closes through `node scripts/wiki.mjs brief-ship`.
4. **Product tasks stay in OpenSpec.** Nothing in this project writes `tasks.md` or `openspec/changes/` in a target repository.
5. **Public text only.** Machine-local paths stay in `_meta/local.md`.
