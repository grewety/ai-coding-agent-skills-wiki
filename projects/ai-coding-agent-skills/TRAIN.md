---
title: Release Train — ai-coding-agent-skills
type: train
updated: 2026-11-28
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/ai-coding-agent-skills per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

![[projects/ai-coding-agent-skills/STATE]]

Directory-based delivery queue rendered via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) (terminal view: `node scripts/wiki.mjs view --project ai-coding-agent-skills`). Create briefs with `node scripts/wiki.mjs brief-new`, move lanes with `brief-move` (`git mv`), and close out with `brief-ship` (moves to `briefs/shipped/YYYY-MM/<change_id>.md` without renaming). See [[projects/ai-coding-agent-skills/SHIPPED]].

## Now (In Flight)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", github_issue AS "Issue", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/now"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Next (Ready to Propose)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", github_issue AS "Issue", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/next"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Later (Candidate Backlog)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/later"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Parked (Deferred / Optional)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/parked"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```
