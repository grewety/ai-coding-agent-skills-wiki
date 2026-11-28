---
title: Architecture Decisions
type: index
updated: 2026-11-28
---

# Architecture Decisions

Durable architectural choices for the delivery control plane. Settled architectural "no"s live in [[decisions/out-of-scope/README]].

## 3-Part ADR Gate

Write a new numbered ADR (`decisions/NNN-<slug>.md`) **only** when a choice passes all three checks:

1. **Hard to reverse:** Changing course later requires migrating multiple files, scripts, or operator habits.
2. **Surprising without context:** A future reader or agent would reasonably ask *"why wasn't this done the obvious way?"*
3. **Real trade-off:** At least two plausible alternatives were weighed and one was deliberately rejected.

If a change fails any of the three checks, record it in the brief or a monthly `logs/YYYY-MM/` note instead of minting an ADR. When a newer ADR replaces an older one, stamp `superseded_by: "[[decisions/NNN-...]]"` in the older ADR's frontmatter.

## Active & Superseded ADRs

- [[decisions/001-direct-cli-reviewer-simplification]] — Pivot from Tier A/B OS containment to a single Direct-CLI Independent Reviewer
- [[decisions/002-lane-based-obsidian-release-train]] — Replace legacy workbooks and ticket friction with a lane-based Obsidian wiki *(superseded by ADR 004)*
- [[decisions/003-control-plane-hardening]] — One live narrative, checked mutations, and a promoted correction inbox *(superseded by ADR 004)*
- [[decisions/004-dataview-directory-lanes]] — Zero-conflict directory-based lanes, brief-owned live state, `YYYY-MM/` archives/logs, and Obsidian Dataview dashboards
- [[decisions/005-xdg-records-standalone-config-and-ttl]] — XDG separation for standalone project config, per-change verification records with 7-day TTL, and ephemeral worktrees
- [[decisions/out-of-scope/README]] — Settled architectural "no"s and revisit triggers
