---
title: Observation — Wiki Doctor, Two-Tier Validator, and Agent-Ergonomic CLI
type: brief
project: wiki
slug: wiki-doctor-and-validator-hardening
change_id: wiki-doctor-and-validator-hardening-01m8hswwrb6ftkbs9fnf6fe73y
github_issue: null
lane: shipped
status: shipped
stage: verified
next_action: Commit wiki-doctor/validator changes and run brief-ship (optional push)
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: a39c3c6
receipt_sha256: none
summary: "Added wiki.mjs doctor, two-tier fail/warn wiki-check.mjs, and --dry-run/--help/--expected-sha CLI ergonomics"
---

# Observation: Wiki Doctor, Two-Tier Validator, and Agent-Ergonomic CLI

## Goal

Add a read-only `node scripts/wiki.mjs doctor` preflight, upgrade `scripts/wiki-check.mjs` to a two-tier (`fail` / `warn`) docs-and-adapter drift linter, and apply `cli-for-agent` ergonomics to `scripts/wiki.mjs`—keeping everything zero-dependency Node ESM.

## Origin

Distilled from [[references/ecosystem-inspiration-analysis]] (`Ar9av/obsidian-wiki`, `OthmanAdi/planning-with-files`, and `cursor-plugins`). Promote to `next` only after an operator decision.

## Proposed Scope (When Promoted)

1. **`wiki.mjs doctor`:** One read-only pass verifying Node version, `core.hooksPath`, `_meta/local.md` repo/worktree paths (`git rev-parse --git-dir`), `gh auth status`, adapter file presence, and `wiki-check.mjs`.
2. **Two-tier `wiki-check.mjs` (`fail` vs. `warn`):**
   - `fail`: `#heading-anchor` validation on wikilinks, CLI subcommand reference checks (`node scripts/wiki.mjs <cmd>` exists), required capability rows across `runbooks/adapters/*.md`, `superseded_by` link validity, and `> 1 MB` Markdown crash guard.
   - `warn`: ambiguous bare `[[stem]]` wikilinks, orphan pages, and stale `briefs/now/` items.
3. **`cli-for-agent` ergonomics in `wiki.mjs`:** Per-subcommand `--help` with concrete examples, `--dry-run` on `brief-move`/`brief-ship`, actionable error hints, and optional `--expected-sha` compare-and-swap guard against concurrent Obsidian edits.
