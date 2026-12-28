---
title: Hot Cache
type: hot
updated: 2026-11-28
---

# Hot Cache

Cross-project index. Per-change live state lives inside each active brief under `projects/*/briefs/now/`; run `node scripts/wiki.mjs reconcile` and `node scripts/wiki.mjs view` in a terminal.

- **Projects:** [ai-coding-agent-skills TRAIN](projects/ai-coding-agent-skills/TRAIN.md) ([PROJECT](projects/ai-coding-agent-skills/PROJECT.md)) · [herdr-openspec-delivery-radar TRAIN](projects/herdr-openspec-delivery-radar/TRAIN.md) ([PROJECT](projects/herdr-openspec-delivery-radar/PROJECT.md)) · [wiki TRAIN](projects/wiki/TRAIN.md) ([PROJECT](projects/wiki/PROJECT.md))

## In Flight Across Projects (Dataview)

```dataview
TABLE WITHOUT ID
  project AS "Project",
  file.link AS "Brief",
  status AS "Status",
  stage AS "Stage",
  github_issue AS "Issue",
  next_action AS "Next Action",
  updated AS "Updated"
FROM "projects"
WHERE type = "brief" AND lane = "now"
SORT project ASC, updated DESC
```
