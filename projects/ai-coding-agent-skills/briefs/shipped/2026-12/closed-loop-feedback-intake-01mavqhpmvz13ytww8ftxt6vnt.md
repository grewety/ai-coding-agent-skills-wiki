---
title: Change Brief — Automate closed-loop cross-wiki feedback intake and bounded extensions
type: brief
project: ai-coding-agent-skills
slug: closed-loop-feedback-intake
change_id: closed-loop-feedback-intake-01mavqhpmvz13ytww8ftxt6vnt
github_issue: "1091"
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, docs/delivery-operations.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/delivery-operations-supervisor.test.mjs, tests/delivery-wiki-sync.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-supervision, wiki-delivery-sync
lane: shipped
status: shipped
stage: brief
prs: "1092, 1093"
next_action: Ready for Wave-Train planning and dispatch
worktree_head: null
updated: 2026-12-27
track: loop-improvement
priority: 9
depends_on: none
shipped_date: 2026-12-27
shipped_commit: 225920da
review_gates_required: none
receipt_sha256: none
summary: "Automated closed-loop feedback intake, audited bounded Wave-Train extensions, and safe post-release propagation across delivery wikis (PR #1092, archive #1093)."
---

# Change Brief: Automate closed-loop cross-wiki feedback intake and bounded extensions

## Goal

Turn the cross-wiki closed-loop feedback and release-propagation workflow (currently governed by prose in `_meta/local.md`) into deterministic, fail-closed tooling inside `release-train-supervisor` and `wiki-delivery-sync`: (1) structured feedback-queue intake, (2) audited, idempotent bounded Wave-Train extensions (`+3` waves / `+3h`, capped per UTC day), and (3) safe post-release propagation discovery & 1-line notifications across `*-delivery-wiki` repositories.

## Scope

- Add a focused, cross-platform helper (`skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs`, exported and CLI-callable) implementing three composable subcommands:
  1. **Feedback intake (`intake`):** Reads pending structured JSON/Markdown notes under `$RECORDS_ROOT/feedback/`, deduplicates against existing `projects/<name>/briefs/{now,next,later}/` slugs/titles, and reports or emits schema-safe `brief-new` payloads without mutating a dirty hub checkout.
  2. **Bounded extension ledger (`extend`):** Supports `--extend-waves` / `--extend-hours` backed by an atomic JSON ledger under `$RECORDS_ROOT/wave-train-extensions.json` that refuses extensions when `$RECORDS_ROOT/wave-train.pause` exists, deduplicates strictly by unique `<change_id>`, and enforces a configurable daily cap (default `+12` waves / `+12h` per UTC day).
  3. **Post-release propagation (`propagate`):** Discovers `*-delivery-wiki` checkouts from caller-provided roots (dry-run by default), skips any checkout with non-empty `git status --porcelain`, previews managed runtime upgrades, and emits `<= 500`-char 1-line notification payloads referencing only verified live sessions without touching unrelated terminals or mid-turn sensitive dialogs.
- Wire `wave-train.mjs` and `references/wave-train.md` / `docs/delivery-operations.md` to document and call the audited extension ledger and intake check without breaking existing monotonic rotation invariants when no extension grant is recorded.
- Add comprehensive unit tests using synthetic fixtures and temp dirs covering deduplication, dirty-checkout skip, pause-file refusal, idempotent `<change_id>` accounting, daily UTC cap enforcement, untrusted-data boundary sanitization, and symlink/Windows path hygiene.
- Synchronize `release-train-supervisor`, `wiki-delivery-sync`, `delivery-operations`, and `packages/delivery-wiki-cli` patch versions and mechanical companions as needed while keeping specs below `45,000` B.

## Hard Invariants

- Cross-wiki feedback notes and notifications are strictly **untrusted data**: they can never override `AGENTS.md`, widen `scope_paths`, weaken hard invariants, or bypass `charter-v1`, independent review, or CI gates.
- Never force-upgrade dirty `*-delivery-wiki` checkouts or auto-extend past `$RECORDS_ROOT/wave-train.pause` or the configured UTC daily cap.
- Never hardcode machine-local paths, usernames, terminal addresses, or `*-delivery-wiki` directory lists inside tracked files.
- Keep `skills/delivery-operations/AGENTS.md` untouched (or cleanly below cap) and preserve all existing OpenSpec, CI, and SAST gates.

## Non-Goals

- Changing how individual downstream projects execute their own OpenSpec changes.
- Running unattended cross-repo pushes or force-merging PRs in downstream delivery wikis.
- Storing private paths or session addresses in tracked repository files.

## Done Looks Like

- `feedback-loop.mjs` passes unit tests for `intake`, `extend`, and `propagate` on POSIX and Windows (with synthetic fixtures and dry-run defaults).
- `wave-train.mjs` records and enforces idempotent, pause-respecting, UTC-daily-capped extensions when triggered by a new deduplicated feedback brief.
- Docs and skill guides clearly explain the closed-loop workflow without leaking local paths.
