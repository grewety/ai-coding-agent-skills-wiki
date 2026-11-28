---
title: Shipped Releases — wiki
type: shipped
updated: 2026-11-28
---

# Shipped Releases

Applied control-plane changes rendered via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) from `projects/wiki/briefs/shipped/YYYY-MM/<change_id>.md`. The git history of this vault is the audit trail.

```dataview
TABLE WITHOUT ID
  shipped_date AS "Date",
  file.link AS "Change",
  shipped_commit AS "Commit",
  summary AS "Summary"
FROM "projects/wiki/briefs/shipped"
WHERE type = "brief"
SORT shipped_date DESC, file.name DESC
```
