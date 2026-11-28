---
title: Release Train — wiki
type: train
updated: 2026-11-28
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/wiki per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

![[projects/wiki/STATE]]

Adapt the control plane here. Product delivery stays on [[projects/ai-coding-agent-skills/TRAIN]]. Observations start in [[projects/wiki/corrections]]. Terminal view: `node scripts/wiki.mjs view --project wiki`.

## Now (In Flight)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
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

## Later (Candidate Backlog)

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
