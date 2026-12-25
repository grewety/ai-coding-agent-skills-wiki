---
title: "Change Brief — Fix wiki-delivery-sync 1.33.2 wiki-check false positives and upgrade preflight"
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-upgrade-and-check-fixes
change_id: wiki-delivery-sync-upgrade-and-check-fixes-01map37xzprrvr9w7vx39pv3ym
github_issue: "998"
lane: shipped
status: shipped
stage: pr-checks
prs: "1001, 1002"
track: reliability
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-publication-evidence.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, tests/delivery-operations.test.mjs
scope_specs: delivery-wiki
next_action: "Watching PR #1001 CI checks, then squash-merge and archive"
worktree_head: f88f0c44
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 1e0430b746f9081c983f93d02d04229dcab495f2
receipt_sha256: none
summary: "Fix wiki-delivery-sync 1.33.2 /mcp regex, parked PR history, brief-ship guard, and upgrade --dry-run checkPreview (1.33.3)"
---

# Change Brief: Fix `wiki-delivery-sync` 1.33.2 `wiki-check` false positives and upgrade preflight

## Goal

Fix three defects surfaced when upgrading a downstream vault (`hermes-delivery-wiki`) from `wiki-delivery-sync` `1.24.0` to `1.33.2` so valid documentation links and historical parked PR references pass `wiki-check.mjs --strict`, and `upgrade --dry-run` warns operators before new validation rules break `.githooks/pre-commit`.

## Findings to Fix

### 1. `wiki-check.mjs` `hindsight` URL regex false positive on `/mcp-*` paths

- **Observed:** `references/hermes-plugins.md` contains a GitHub tree URL ending in `.../tree/main/mcp-serve` (under `NousResearch/hermes-official-plugins`).
- **Root cause:** In `scripts/wiki-check.mjs`, `memoryPatterns` includes a pattern matching `https?://` followed by non-whitespace characters ending in the literal substring `/mcp`, with no path-segment boundary after it. Any URL whose path segment merely starts with `/mcp` (such as `.../tree/main/mcp-serve`, `.../mcp-docs`, or `.../mcp_server`) triggers a false-positive `hindsight` failure and redacts unrelated diagnostics.
- **Requested fix:**
  - Require a path/segment boundary after `/mcp` (e.g., `/mcp(?:/|$|[?#])`) while preserving detection of real Hindsight/MCP endpoint URLs (`http(s)` origins whose path ends in `/mcp`, `/mcp/`, `/mcp?...`, or `/mcp#...`) and keeping `loopbackExample` placeholder exemptions intact.
  - Add regression tests verifying GitHub/doc URLs ending in `mcp-serve` and `mcp-docs` pass while real synthetic endpoints ending in `/mcp` and `/mcp/` fail.

### 2. `validateContribution` blocks closed/historical `upstream_pr` links on non-fork projects and lacks migration guidance

- **Observed:** After upgrading from `1.24.0` to `1.33.2`, six parked briefs failed `wiki-check.mjs --strict` with `[contribution]: Expected an external upstream_pr matching upstream_repository in an eligible lane`:
  - Five briefs in a fork project (`hermes-agent`) were temporarily held in `briefs/parked/` with `status: contributed`, `contributed_date`, `contributed_commit`, and `upstream_pr` pending the native `briefs/contributed/` lane. The project `PROJECT.md` did not yet declare `merge_authority: external` and `upstream_repository:`.
  - One brief in a **non-fork** standalone plugin project (`hermes-agy-acp`, repo `grewety/hermes-agy-acp`) records a **closed unmerged** catalog registration PR (`upstream_pr` pointing to `NousResearch/hermes-agent`, plus historical `contributed_date` and `contributed_commit`) in `briefs/parked/` with `status: parked` and `stage: closed-upstream-pr`. Because the project itself is not an external-merge-authority fork of `NousResearch/hermes-agent`, setting `merge_authority: external` on `PROJECT.md` would misrepresent repository governance.
- **Root cause:** `validateContribution` in `scripts/lib.mjs` applies two strict checks that block closed/historical parked references:
  1. It requires `merge_authority: external` + matching `upstream_repository` whenever `Object.hasOwn(data, "upstream_pr")` is true—even in `briefs/parked/` with `status: parked`.
  2. Its `else` branch rejects `Object.hasOwn(data, "contributed_date")` or `Object.hasOwn(data, "contributed_commit")` anywhere outside `briefs/contributed/`, even on closed/historical `status: parked` briefs (`stage: closed-upstream-pr`).
- **Affected callers to verify:** `scripts/wiki.mjs`, `scripts/wiki-briefs.mjs`, `scripts/wiki-check.mjs`, `scripts/wiki-claims.mjs`, `scripts/wiki-overlap.mjs`, and `scripts/wiki-publication-evidence.mjs` all read `upstream_pr` or call `validateContribution`.
- **Requested fix:**
  - Distinguish active external-contribution tracking (`lane === "contributed"` or `status === "contributed"`) from historical/closed parked PR references (`lane === "parked"` with `status: "parked"`, allowing `upstream_pr` and historical `contributed_date`/`contributed_commit` without `merge_authority: external`, or defining an explicit replacement contract documented in `references/bootstrap-and-migration.md` and `references/closeout.md`).
  - Include actionable migration guidance in `references/bootstrap-and-migration.md` (and in the error message) detailing all three manual steps for pre-`1.33.2` active `status: contributed` briefs held in `briefs/parked/`: (1) declare `merge_authority: external` and `upstream_repository` in `PROJECT.md`, (2) `git mv` the briefs to `briefs/contributed/` with `lane: contributed`, and (3) update `TRAIN.md`'s Contributed Dataview query from `briefs/parked` to `briefs/contributed`.
  - Verify all `validateContribution` and `upstream_pr` callers stay consistent (`wiki-overlap.mjs` and `wiki-publication-evidence.mjs` must not treat a parked closed PR on a standalone `merge_authority: operator` repo as an active external submission).
  - Add regression tests covering both valid fork `contributed` migration and closed `upstream_pr` + `contributed_date`/`contributed_commit` references on standalone (`merge_authority: operator`) projects.

### 3. `upgrade --dry-run` does not preview post-upgrade `wiki-check.mjs` failures

- **Observed:** Upgrading from `1.24.0` to `1.33.2` showed `conflicts: []` and exited `0` during `upgrade --dry-run`, while `1.24.0` `wiki-check.mjs --strict` passed. Immediately after applying the upgrade, `1.33.2` `wiki-check.mjs --strict` failed with 7 errors (unquoted ` #` in `title:` frontmatter from stricter `parseFrontmatter`, the `/mcp-serve` regex false positive, and the `contribution` checks), blocking `.githooks/pre-commit`.
- **Requested fix:**
  - During `upgrade --dry-run` (and `upgrade --replace-runtime --dry-run`), surface a read-only `checkPreview` summary (or warning list) when the candidate `wiki-check.mjs` reports findings against the current vault that were absent under the existing runtime, so operators can plan remediation before committing to the upgrade.
  - Preserve dry-run read-only behavior and existing exit codes / JSON compatibility (additive field only).

## Hard Invariants

- Do not weaken real secret/memory leak detection in `wiki-check.mjs` (redaction on real `HINDSIGHT_API_KEY`, bearer/API-key headers, `hindsight_*_url`, and genuine `/mcp` endpoints must remain enforced).
- Do not auto-mutate user briefs, `PROJECT.md` governance fields, or reference notes during `upgrade`.
- Keep all `wiki-delivery-sync` managed runtime files, baseline tests, and documentation synchronized in the same change.
- Stay strictly within repo file-size and package hygiene limits.

## Non-Goals

- Changing existing `briefs/contributed/` custody rules for active external contributions (`status: contributed` still requires `merge_authority: external`, `upstream_repository`, valid `contributed_date`, and full 40-char `contributed_commit`). Downstream vaults holding active `status: contributed` briefs in `briefs/parked/` must still perform the documented 3-step migration after upgrading.
- Auto-editing downstream vault content during `upgrade`.

## Done Looks Like

- `wiki-check.mjs` accepts GitHub/documentation URLs like `.../tree/main/mcp-serve` while still rejecting real `.../mcp` endpoint leaks.
- Standalone non-fork projects can record closed/historical `upstream_pr` links in `briefs/parked/` without misdeclaring `merge_authority: external`, and `bootstrap-and-migration.md` documents migrating legacy `status: contributed` parked briefs.
- `upgrade --dry-run` surfaces candidate `wiki-check.mjs` regressions before apply.
- `npm test`, `npm run build`, and `openspec validate --all --strict` pass with full regression coverage.
