---
title: Activity Log
type: log
updated: 2026-11-28
---

# Activity Log

Zero-conflict activity dashboard powered by [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview). Releases are aggregated from `projects/*/briefs/shipped/YYYY-MM/<change_id>.md`; non-release events live in `logs/YYYY-MM/YYYY-MM-DD-<slug>.md` (created via `node scripts/wiki.mjs log-new`).

## Shipped Releases

```dataview
TABLE WITHOUT ID
  shipped_date AS "Date",
  project AS "Project",
  file.link AS "Change",
  shipped_commit AS "Commit",
  summary AS "Summary"
FROM "projects"
WHERE type = "brief" AND lane = "shipped"
SORT shipped_date DESC, file.name DESC
```

## Control-Plane & Activity Notes

```dataview
TABLE WITHOUT ID
  date AS "Date",
  project AS "Project",
  file.link AS "Entry",
  summary AS "Summary"
FROM "logs"
WHERE type = "log-entry"
SORT date DESC, file.name DESC
```
