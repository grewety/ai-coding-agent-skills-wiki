---
title: Change Brief — Automated Cap-Pressure and Scope-Disjointness Linter in wiki-check and wave-plan
type: brief
project: wiki
slug: wiki-brief-readiness-and-headroom-linter
change_id: wiki-brief-readiness-and-headroom-linter-01m993akhhk116nts2c41g03r7
github_issue: null
lane: shipped
status: shipped
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/wiki-check.mjs, scripts/wiki-overlap.mjs, scripts/wiki-wave.mjs
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: f9e6aa354e3c8d484bf7ae58352c8f7e4d54e43a
receipt_sha256: none
summary: Added depends_on/title/priority checks to wiki-check and parallelReadiness + local headroomAlerts to wave-plan --readiness-lint
---

# Change Brief: Automated Cap-Pressure and Scope-Disjointness Linter in `wiki-check` and `wave-plan`

## Goal

Make `wiki-check` and `wave-plan --readiness-lint` proactively detect target-repo headroom pressure (`>= 85%` of file, byte, or char limits), stale `depends_on` IDs, and priority/scope issues before a wave starts — ensuring the self-improvement plan stays clean, parallelizable, and cap-safe automatically.

## Problem Statement

Observed at the close of Wave 13:
- `autonomous-implementation-review` silently reached `50/50` files, `54,988/55,000` bytes on `review-preflight.mjs`, and `6,451/6,500` chars on `SKILL.md` with no proactive `wave-plan` or `wiki-check` alert until a human/agent manually measured them.
- Briefs promoted into `next/` without checking `priority` ordering, `depends_on` target existence, or accidental `scope_paths` overlap can silently degrade a 2-Driver parallel wave into sequential execution.

## Scope

1. Enhance `scripts/wiki-check.mjs` to validate:
   - Every `depends_on` ID in `briefs/{now,next}/` either resolves to an active/shipped brief (flagging unknown/deleted IDs as an error, and advising cleanup when a dependency is already shipped),
   - No duplicate `"Change Brief — Change Brief —"` title prefixes or malformed `priority` fields.
2. Enhance `scripts/wiki-overlap.mjs` and `scripts/wiki-wave.mjs` (`--readiness-lint`) to report:
   - Parallelism readiness summary (which top pairs in `next/` can run in parallel vs. why a pair serialized),
   - Optional local target-repo headroom probe (when `_meta/local.md` provides `$REPO_ROOT`) flagging any skill package `>= 46/50` files, `SKILL.md >= 5,800/6,500` chars, script `>= 49,500/55,000` bytes, or spec `>= 38,250/45,000` bytes so headroom-relief briefs are proposed proactively before collisions occur.
3. Verify all existing `scripts/wiki.test.mjs` tests continue to pass and add targeted coverage for the new linter checks.

## Hard Invariants

- Never fails `wiki-check --strict` in CI/clean clones where gitignored `_meta/local.md` is absent (local repo headroom probe is strictly optional/local-only).
- Never leaks machine-local paths into any output committed to Git.

## Non-Goals

- Enforcing product-repo test execution from inside wiki scripts.

## Done Looks Like

- `node scripts/wiki-check.mjs --strict` catches broken `depends_on` links and malformed brief metadata immediately.
- `node scripts/wiki.mjs wave-plan --project ai-coding-agent-skills --readiness-lint --json` clearly shows parallel pair eligibility and local target-repo cap-pressure alerts.
