---
title: Release Train — wiki
type: train
updated: 2026-11-28
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/wiki per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

Adapt the control plane here. Product delivery stays on [[projects/ai-coding-agent-skills/TRAIN]]. Process observations start as lightweight briefs in `briefs/later/` (`status: observation`) and are promoted to `next` only after an operator decision. Terminal view: `node scripts/wiki.mjs view --project wiki`.

## Now (In Flight)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", stage AS "Stage", next_action AS "Next Action", updated AS "Updated"
FROM "projects/wiki/briefs/now"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Next (Ready to Propose)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/wiki/briefs/next"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Later (Candidate Backlog & Observations)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/wiki/briefs/later"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Parked (Deferred / Optional)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/wiki/briefs/parked"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Shipped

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
