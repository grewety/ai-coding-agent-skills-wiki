---
title: "Change Brief — Rebase or warn on inbound brief links in brief-ship and clarify wave-recap schema diagnostics"
type: brief
project: ai-coding-agent-skills
slug: brief-ship-inbound-link-rebasing-and-wave-recap-schema-clarity
change_id: brief-ship-inbound-link-rebasing-and-wave-recap-schema-clarity-01mb6f2hcbqbwkcwte3g99mfjp
github_issue: null
friction_id: brief-ship-inbound-link-rebasing-and-wave-recap-schema-20261231
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-recap.test.mjs, tests/delivery-operations.test.mjs, openspec/specs/delivery-wiki/spec.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, CHANGELOG.md, docs/delivery-operations.md, docs/openspec-operator-runbook.md
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 17
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: []
next_action: Dual-model brief review and readiness check before promotion
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Handle Inbound Brief Links in `brief-ship` and Clarify `wave-recap` Schema Errors

## Goal

Prevent `wiki.mjs brief-ship --dry-run` from succeeding silently when cross-brief or project-doc links still point to `briefs/now/<change_id>.md` (causing `brief-ship --commit` to fail `wiki-check --strict` mid-closeout), and clarify `wave-recap` schema/help diagnostics for `friction.json` `events` strings and `--retro-notes`.

## Scope

1. **Inbound link handling in `wiki-delivery-sync` (`wiki-briefs.mjs` / `wiki-check.mjs`):**
   - Scan vault Markdown files for intra-vault relative links targeting the source `briefs/<lane>/<change_id>.md` path during `brief-ship`: in `--dry-run`, surface affected inbound files/lines accurately instead of silently passing before `--commit` fails; in real/commit mode, atomically rewrite verified intra-vault Markdown links outside fenced code blocks to `briefs/shipped/YYYY-MM/<change_id>.md` alongside the moved brief so post-move `wiki-check --strict` succeeds.
   - Keep `wiki-briefs.mjs` below `900` lines / `50,000 B` (currently ~896 L) by extracting helpers cleanly rather than packing lines.
2. **Schema clarity in `wiki-wave-recap.mjs` (`--help` & `--scaffold-record`):**
   - Document the exact `--retro-notes` line/record grammar vs. `--retrospective <json>` in `wave-recap --help` and emit clearer validation context when a Markdown summary file is supplied.
   - Clarify in `--scaffold-record` / help output that `friction.json` `events[]` expects bare allowed event strings (`cli_error`, `receipt_retry`, etc.).

## Hard Invariants

- Preserve `wiki-check --strict` fail-closed guarantees on broken links and path containment.
- Never rewrite links outside the verified vault root or inside fenced code blocks.
- Keep `wiki-help.mjs` `< 50,000 B` and `wiki-briefs.mjs <= 900` lines; zero machine-local paths in tracked commits.

## Non-Goals

- Rewriting external URLs or links across separate vaults.

## Done Looks Like

- `brief-ship --dry-run` previews/reports inbound relative links and `brief-ship --commit` rewrites them atomically so `wiki-check --strict` passes in one command.
- `wave-recap --help` and `--scaffold-record` show unambiguous `--retro-notes` grammar and string-only `friction.json` `events[]` examples with focused regression tests passing.
