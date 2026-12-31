---
title: "Change Brief — Rebase or warn on inbound brief links in brief-ship and clarify wave-recap schema diagnostics"
type: brief
project: ai-coding-agent-skills
slug: brief-ship-inbound-link-rebasing-and-wave-recap-schema-clarity
change_id: brief-ship-inbound-link-rebasing-and-wave-recap-schema-clarity-01mb6f2hcbqbwkcwte3g99mfjp
github_issue: null
friction_id: brief-ship-inbound-link-rebasing-and-wave-recap-schema-20261231
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-markdown.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check-hygiene.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation-adapters.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor-runner-recovery.test.mjs, tests/delivery-operations.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-recap/spec.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: delivery-wiki, delivery-wiki-recap
lane: later
status: brief
stage: brief
priority: 17
depends_on: rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz, opencode-readonly-reviewer-and-intake-diagnostics-01mb6f2ja0zx4wk2j60hkzj316, fix-round-spec-sync-and-drift-findings-schema-01mb6f2hvwtfzxg65xr7kbv3yg
prs: []
next_action: Ready for dispatch after depends_on (#1292, opencode-readonly-reviewer, fix-round-spec-sync) ship
worktree_head: null
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.2-sol
brief_review_at: 2026-12-31
brief_review_sha256: e9c2093fa1d09c742356d5d27581b0a5caa4e68aaa3e80e108522be8232a164b
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-medium
brief_review_2_at: 2026-12-31
brief_review_2_sha256: e9c2093fa1d09c742356d5d27581b0a5caa4e68aaa3e80e108522be8232a164b
brief_review_2_family: gemini
---

# Change Brief: Handle Inbound Brief Links in `brief-ship` and Clarify `wave-recap` Schema Errors

## Goal

Prevent `wiki.mjs brief-ship --dry-run` from succeeding silently when cross-brief or project-doc links still point to `briefs/now/<change_id>.md` (causing `brief-ship --commit` to fail `wiki-check --strict` mid-closeout), and clarify `wave-recap` schema/help diagnostics for `friction.json` `events` strings and `--retro-notes`.

## Scope

1. **Unified inbound link plan across `--dry-run`, plain live, and `--commit` (`wiki-briefs.mjs`, `wiki-markdown.mjs`, `wiki-check.mjs`, `wiki-check-hygiene.mjs`, `wiki-transition.mjs`, `wiki-claims.mjs`):**
   - Build one shared inbound rewrite plan using `markdownOutsideCode(..., { stripFrontmatter: true })` (excluding fenced code blocks, inline code spans, frontmatter, self-links, and bare `[[<change_id>]]` wikilinks) and `wiki-check-hygiene.mjs` containment/resolution. Recompute exact POSIX relative paths from each inbound Markdown file's directory to `projects/<p>/briefs/shipped/YYYY-MM/<change_id>.md` while preserving `#anchor` fragments, URL-encoded segments, and link `"title"` attributes.
   - **Pre-mutation refusals with file & line:** Refuse before writing if any targeted inbound file is symlinked/outside vault containment, dirty/staged/untracked (`git status`), historical (`briefs/shipped/`, `logs/`), leased to a foreign owner in shared claims (`leaseStatus` / explicit lease check rather than lane-only `checkOwnerEdits`), review-bound where editing invalidates either `brief_review_sha256` or `brief_review_2_sha256` without authorization, or contains unsupported path-qualified wikilinks or protected frontmatter links that would break after shipment.
   - **Mode behavior:** `--dry-run` appends deterministic inbound rewrite preview lines (`file`, line, target) to `message` (and additive `inboundRewrites` in `--json`) while preserving `{ nextHint: null, ...policy }`. Both plain live (`--shipped-commit <sha>` / legacy `--commit <sha>`) and boolean `--commit` revalidate every touched file via `fileSnapshot` / `assertFileSnapshot` under the custody lock, run full `checkVault` verification across moved + rewritten files, stage all verified edits (without auto-committing in plain live mode, committing exact paths in `--commit`), and from the first mutation onward (including pre-staging `checkVault`/write failures as well as post-staging/commit failures) restore only runner-owned Git index and worktree changes (preserving pre-existing/concurrent edits and reporting a reconciliation stop if safe restoration cannot be verified).
   - Place inbound scan/rewrite helpers inside existing `wiki-markdown.mjs` rather than adding a new script file (`wiki-delivery-sync` stays `<= 60` files), keeping `wiki-briefs.mjs <= 900` lines and extracting cleanly after `opencode-readonly-reviewer` lands.
2. **Schema-preserving clarity for `wave-recap` (`wiki-wave-recap.mjs`, `session-rotation-adapters.mjs`, `wiki-help.mjs`):**
   - Clarify `--retro-notes` (private LF-terminated v1 JSONL ledger under an admitted root) vs. `--retrospective` (single JSON object with seven nonblank named answers, usable together) in help/specs and emit privacy-safe, flag-specific diagnostics (never echoing file contents or private paths) when Markdown prose is passed instead.
   - Preserve `events: []` + valid SHA-256 in `--scaffold-record` while documenting the exact case-sensitive bare strings allowed in `friction.json` `events[]` (`cli_error`, `receipt_retry`, `schema_error`, `shell_startup_race`, `headroom_near_miss`, `overlap_collision`, plus governance kinds) in `notice` and compact help. Keep `wiki-wave-recap.mjs <= 900` lines / `<= 50,000 B` and avoid growing `wiki-help.mjs` (`<= 50,000 B`; aim `< 46,000 B`).

## Hard Invariants

- Preserve `wiki-check --strict` fail-closed guarantees on broken links, custody boundaries, and path containment.
- Never rewrite links outside verified vault containment, through symlinks, or inside code spans/fences/frontmatter; never clobber concurrent dirty edits or silently corrupt `brief_review_sha256` / `brief_review_2_sha256`.
- Respect all repository limits: `wiki-delivery-sync <= 60` files, `wiki-briefs.mjs` & `wiki-wave-recap.mjs <= 900` lines / `<= 50,000 B`, `wiki-help.mjs <= 50,000 B`, `openspec/specs/delivery-wiki{,-recap}/spec.md <= 45,000 B`; zero machine-local paths in tracked commits.

## Non-Goals

- Rewriting external URLs, links across separate vaults, or mutating bare `[[<change_id>]]` wikilinks.

## Done Looks Like

- `brief-ship --dry-run` surfaces deterministic inbound link previews cleanly (`nextHint: null`), blocked targets (including broken protected frontmatter links and foreign-leased briefs) fail preflight with exact file/line diagnostics before mutation, and both plain live and `--commit` shipments rewrite, verify, stage, and roll back Git index+worktree edits atomically (covered by pre-staging verification-failure and post-staging failure rollback tests, encoded paths, `#anchor`, titles, symlink/dirty/custody/decoy guards, and bare `[[change_id]]`).
- `--scaffold-record` retains `events: []` with valid SHA-256 and clear bare-string guidance in `notice`; `--retro-notes` / `--retrospective` validate Markdown misinputs with privacy-safe flag-specific errors; regression tests for duplicate/unknown `events[]`, empty-array measured zero, and schema diagnostics pass.
