---
title: Hot Cache
type: hot
updated: 2026-11-28
---

# Hot Cache

Cross-project index. Per-change live state lives inside each active brief under `projects/*/briefs/now/`; run `node scripts/wiki.mjs reconcile` and `node scripts/wiki.mjs view` in a terminal.

- **Projects:** [[projects/ai-coding-agent-skills/TRAIN]] ([[projects/ai-coding-agent-skills/PROJECT]]) · [[projects/wiki/TRAIN]] ([[projects/wiki/PROJECT]])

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
