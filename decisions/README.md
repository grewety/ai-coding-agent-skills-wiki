---
title: Architecture Decisions
type: index
updated: 2026-11-28
---

# Architecture Decisions

Durable architectural choices for the delivery control plane. Settled architectural "no"s live in [Out of Scope](out-of-scope/README.md).

## 3-Part ADR Gate

Write a new numbered ADR (`decisions/NNN-<slug>.md`) **only** when a choice passes all three checks:

1. **Hard to reverse:** Changing course later requires migrating multiple files, scripts, or operator habits.
2. **Surprising without context:** A future reader or agent would reasonably ask *"why wasn't this done the obvious way?"*
3. **Real trade-off:** At least two plausible alternatives were weighed and one was deliberately rejected.

If a change fails any of the three checks, record it in the brief or a monthly `logs/YYYY-MM/` note instead of minting an ADR. When a newer ADR replaces an older one, fold any still-live foundations into the replacement ADR and delete the superseded file via `git rm` (Git history preserves it verbatim; never reuse retired numbers) so active docs stay free of misleading prose.

## Active ADRs

*(Retired numbers `002` and `003` were superseded by ADR 004 and remain in Git history.)*

- [ADR 001 — Direct-CLI Reviewer Simplification](001-direct-cli-reviewer-simplification.md) — Pivot from Tier A/B OS containment to a single Direct-CLI Independent Reviewer
- [ADR 004 — Dataview Directory Lanes](004-dataview-directory-lanes.md) — Zero-conflict directory-based lanes, brief-owned live state, `YYYY-MM/` archives/logs, and Obsidian Dataview dashboards
- [ADR 005 — XDG Records, Standalone Config & 7-Day TTL](005-xdg-records-standalone-config-and-ttl.md) — XDG separation for standalone project config, per-change verification records with 7-day TTL, and ephemeral worktrees
- [ADR 006 — Trusted GitHub Issue Intake & Maintainer Approval Gate](006-trusted-github-issue-intake.md) — Fail-closed public-repo GitHub issue intake (`trusted_approvers` numeric IDs, `wave:approved` / `/wave-approve`, `source_issue_sha256` body-hash pinning, `/hold`, and `needs-details` quarantine)
- [Out of Scope](out-of-scope/README.md) — Settled architectural "no"s and revisit triggers
