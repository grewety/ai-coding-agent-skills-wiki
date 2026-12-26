---
title: Change Brief — Enforce lane-safe brief links and deterministic brief-ship rebasing
type: brief
project: ai-coding-agent-skills
slug: lane-safe-brief-links-and-ship-rewriting
change_id: lane-safe-brief-links-and-ship-rewriting-01marnyjmhjfbz46ada9k1kqan
github_issue: "1042"
lane: shipped
status: shipped
stage: pr-open
priority: 18
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-markdown.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs, tests/delivery-operations-briefs.test.mjs
prs: "#1044, #1045"
next_action: Waiting on PR 1044 checks before squash-merge (#1042)
worktree_head: 763fc947c5ed3850bbcbbaed8ae5f3af17f31066
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: c0d810b0dafa578efe6e1eb8b39c25a6c00c7df9
review_gates_required: none
receipt_sha256: none
summary: "Enforce lane-safe brief link validation and deterministic ../ rebasing on brief-ship (wiki-delivery-sync/@grewety/delivery-wiki 1.39.0, delivery-operations 1.47.0)"
---

# Change Brief: Enforce lane-safe brief links and deterministic brief-ship rebasing

## Goal

Prevent `wiki.mjs brief-ship` from failing mid-closeout on relative Markdown links that were valid in active lanes (`briefs/{later,next,now,parked}/`) but break when shifted one directory deeper into `briefs/shipped/YYYY-MM/`.

## Verified Findings

Observed during live Wave-Train closeout across adopting delivery wikis:

1. **Silent depth trap between active lanes and `briefs/shipped/YYYY-MM/`:**
   - Active briefs live at `projects/<project>/briefs/<lane>/<change_id>.md` (4 directory segments from vault root), so a link like `[spec.md](../../openspec/specs/<cap>/spec.md)` passes `node scripts/wiki-check.mjs --strict` in `later/`, `next/`, and `now/`.
   - When `briefShip` (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs`) moves the file into `projects/<project>/briefs/shipped/YYYY-MM/<change_id>.md` (5 directory segments), `checkVault` fails the transition with `Broken Markdown link` after the work is already integrated and archived.
2. **Unquoted YAML fragments in frontmatter scalars:**
   - Hand-edited or tool-updated frontmatter scalars containing `#` (for example CSS/DOM selectors such as `#host-legend-layers` in `next_action`) fail `wiki-markdown.mjs` scalar parsing unless quoted, surfacing late during `wiki-check --strict` or `brief-ship`.

## Scope

### 1. Lane-portability link check in `wiki-check.mjs`
- Inspect relative Markdown links (`../...` and `./...`) inside active briefs (`briefs/{later,next,now,parked}/`).
- Report an actionable diagnostic (and surface it in `wave-plan --readiness-lint`) whenever a relative Markdown link resolves in the current active lane but would break at `briefs/shipped/YYYY-MM/` depth—or cannot be safely rebased on ship—guiding authors toward either repo-relative backtick paths or rebase-safe intra-vault links.
- Preserve existing strict `Broken Markdown link` validation for links that are broken at their current location.

### 2. Deterministic intra-vault link rebasing in `wiki-briefs.mjs` (`briefShip`)
- When moving a brief from `briefs/<lane>/<change_id>.md` to `briefs/shipped/YYYY-MM/<change_id>.md`, deterministically rebase verified intra-vault relative Markdown links by prepending `../` (only outside fenced code blocks and inline code spans, leaving external `http(s)://`, `mailto:`, and pure `#anchor` links untouched).
- Require every rebased target to resolve cleanly inside the vault (`safeVaultPath`) and pass `checkVault` before finalizing the atomic move/commit.
- Include the planned link rewrite count (or target list) in `brief-ship --dry-run` output so operators can preview exact changes.
- Ensure `upsertField` / frontmatter formatting quotes scalars containing `#` or YAML-special characters consistently when mutating brief metadata.

### 3. Unit tests (`tests/delivery-operations-briefs.test.mjs`)
- Cover active-lane relative links (`../../openspec/...`, `../...`) failing portability lint or rebasing cleanly on `brief-ship` (both `--dry-run` and live execution).
- Verify external URLs, pure `#fragment` anchors, fenced code blocks, and inline code spans are never rewritten.
- Verify broken links or vault-escaping paths (`../../../../etc/...`) still fail closed during both `wiki-check --strict` and `brief-ship`.

## Hard Invariants

- Never rewrite links inside fenced code blocks, inline code spans, YAML frontmatter, external URLs, or pure `#anchor` links.
- Never allow a rewritten link to escape the vault root (`safeVaultPath` must enforce containment).
- Keep `brief-ship` atomic and compare-and-swap safe (`--expected-sha`, `--expected-head`, rollback on `checkVault` failure).
- Keep zero machine-local paths, usernames, or private host references in tracked files or tests.

## Non-Goals

- Rewriting already-shipped historical briefs under `briefs/shipped/`.
- Converting Obsidian `[[wikilinks]]` or external GitHub URLs.

## Done Looks Like

- `wiki-check --strict` and `wave-plan --readiness-lint` warn or fail early with a clear fix message when an active brief has depth-fragile relative Markdown links.
- `brief-ship` deterministically rebases verified intra-vault relative links into `briefs/shipped/YYYY-MM/` (previewed in `--dry-run`) so closeout never stalls on `Broken Markdown link`.
- `node --test tests/delivery-operations-briefs.test.mjs`, `npm run check:candidate`, and `npm run build` pass cleanly.
