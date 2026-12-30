---
title: Release Train — ai-coding-agent-skills
type: train
updated: 2026-11-28
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/ai-coding-agent-skills per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

> [!tip] Start Wave-Train (Bounded Zero-Touch)
> Act as Wave-Train Supervisor for projects/ai-coding-agent-skills (max_waves: 3, max_wall_hours: 6, auto_promote: true) per AGENTS.md.

Directory-based delivery board rendered via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) (terminal view: `node scripts/wiki.mjs view --project ai-coding-agent-skills`). Per-change live state (`status`, `stage`, `github_issue`, `prs`, `next_action`) lives directly inside each brief's frontmatter. Use `node scripts/wiki.mjs brief-new`, `brief-move`, and `brief-ship` (`git mv` across lanes without renaming `<change_id>.md`).

## Now (In Flight)

```dataview
TABLE WITHOUT ID
  file.link AS "Brief",
  status AS "Status",
  stage AS "Stage",
  github_issue AS "Issue",
  prs AS "PRs",
  next_action AS "Next Action",
  updated AS "Updated"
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

## Shipped

```dataview
TABLE WITHOUT ID
  shipped_date AS "Date",
  file.link AS "Change",
  github_issue AS "Issue",
  prs AS "PRs",
  summary AS "Summary"
FROM "projects/ai-coding-agent-skills/briefs/shipped"
WHERE type = "brief"
SORT shipped_date DESC, file.name DESC
```

### Pre-Wiki Historical Releases

Moved to [Pre-Wiki Historical Releases](../../logs/2026-11/2026-11-27-pre-wiki-historical-releases.md) to keep `TRAIN.md` compact.
