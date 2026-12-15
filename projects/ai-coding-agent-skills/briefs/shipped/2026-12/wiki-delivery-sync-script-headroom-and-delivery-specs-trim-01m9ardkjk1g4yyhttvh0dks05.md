---
title: Change Brief — Wiki Delivery Sync Script Headroom and Delivery/Supervision Spec Trim
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-script-headroom-and-delivery-specs-trim
change_id: wiki-delivery-sync-script-headroom-and-delivery-specs-trim-01m9ardkjk1g4yyhttvh0dks05
github_issue: 346
lane: shipped
status: shipped
stage: pr-checks
prs: "347, 348, 349"
worktree_head: f0fee4f2aba7965135ab3c364bae3818832d018f
next_action: "Waiting for PR #348 CI and Aikido checks to settle (#346)"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: cb22df8
receipt_sha256: none
summary: "Wave 26 shipped realpathSync CLI direct-run guards + Wave 25 shard rebalance + archive-change worktree hint + openspec-integration polish (#347, 1a681f6), wiki-delivery-sync script headroom <=41.0KB + delivery-wiki/release-train-supervision spec trims <=34.0KB (#348, e961dba), combined OpenSpec archive (#349, cb22df8), and wiki overlap fallback diagnostics + recap idempotency test + fast-rebase playbook (c6514ba)"
---

# Change Brief: Wiki Delivery Sync Script Headroom and Delivery/Supervision Spec Trim

## Goal

Proactively restore comfortable byte headroom in the remaining tightest scripts (`wiki-delivery-sync`) and the two tightest OpenSpec capability specs (`delivery-wiki` and `release-train-supervision`) before they approach their repo caps:

1. **Relieve `wiki-delivery-sync` scripts `> 42,000 B` down to `<= 41,500 B`:**
   - Current tightest scripts across the entire repository (post-Wave-25):
     - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs`: `43,895 B` (`2,105 B` free)
     - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs`: `43,351 B` (`2,649 B` free)
     - `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`: `42,722 B` (`3,278 B` free)
   - Move cohesive, **pure (non-filesystem-sink)** helper functions into **existing** internal modules inside `skills/delivery-operations/wiki-delivery-sync/scripts/` so:
     - `wiki-delivery-sync` file count stays `<= 32/50` (do NOT add new files unless cleanly bounded),
     - **every** `.mjs` script in `wiki-delivery-sync/scripts/` sits at `<= 41,500 B` (`>= 4,500 B` free headroom below `46,000 B`),
     - every `.mjs` script in `wiki-delivery-sync/scripts/` imports cleanly in isolation with zero unbound identifiers, zero circular-import TDZ hazards, and zero new Aikido SAST sinks (`script_sast_sinks: passed`).
2. **Trim the two tightest repo specs down to `<= 34,000 B` projected post-archive:**
   - `openspec/specs/delivery-wiki/spec.md` (`35,785 B -> <= 34,000 B`, restoring `>= 3,000 B` free headroom below `37,000 B`) via delta spec without dropping ANY SHALL-level behavioral requirement or fail-closed qualifier.
   - `openspec/specs/release-train-supervision/spec.md` (`35,492 B -> <= 34,000 B`, restoring `>= 3,000 B` free headroom below `37,000 B`) via delta spec without dropping ANY SHALL-level behavioral requirement or fail-closed qualifier.
3. **Patch version bump & synchronized companions:**
   - Bump `wiki-delivery-sync` (and its `delivery-operations` bundle) patch version with all synchronized companions (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`), verified against `tests/documentation.test.mjs` and `tests/delivery-operations*.test.mjs`.

## Problem Statement

Post-Wave-25 headroom telemetry (`f08b393`) shows all `openspec-delivery` and `autonomous-implementation-review` scripts are now `<= 41,959 B`, shifting the repository's tightest margins to:
- `wiki-delivery-sync/scripts/{wiki-overlap.mjs, wiki-claims.mjs, scaffold.mjs}` (`42,722–43,895 B / 46,000 B`),
- `openspec/specs/delivery-wiki/spec.md` (`35,785 B / 37,000 B`, only `1,215 B` free),
- `openspec/specs/release-train-supervision/spec.md` (`35,492 B / 37,000 B`, only `1,508 B` free).

## Scope

1. Pure-helper refactor inside `skills/delivery-operations/wiki-delivery-sync/scripts/` bringing every script `<= 41,500 B`.
2. Delta specs for `delivery-wiki` and `release-train-supervision` bringing both `<= 34,000 B` post-archive while preserving every SHALL contract and fail-closed qualifier.
3. Patch version bump + synchronized companions + verification of `tests/delivery-operations*.test.mjs`, `tests/documentation.test.mjs`, `npm run build`, and `check:candidate`.

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, every `wiki-delivery-sync` script `<= 41,500 B`, `delivery-wiki/spec.md <= 34,000 B`, and `release-train-supervision/spec.md <= 34,000 B` post-archive.
- Every `.mjs` script in `wiki-delivery-sync/scripts/` imports cleanly in isolation with zero unbound identifiers.
- Does not touch `skills/software-development/openspec-delivery`, `skills/autonomous-ai-agents/autonomous-implementation-review`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `scripts/archive-change.mjs`, `tests/test-shard.test.mjs`, `tests/openspec-delivery.test.mjs`, or `openspec/specs/{openspec-integration,native-test-scheduling}` (100% disjoint from sibling Wave 26 brief `direct-run-realpath-guards-and-ci-shard-rebalance-01m9ardkgfzhsjr9dsy3fna9g8` beyond declared `parallel_companions`).

## Non-Goals

- Modifying `openspec-delivery`, `autonomous-implementation-review`, or CI shard weights.

## Done Looks Like

- Every script in `wiki-delivery-sync` sits at `<= 41,500 B` (`0` SAST sinks, clean isolated imports), both `delivery-wiki` and `release-train-supervision` specs sit at `<= 34,000 B` post-archive, companions are synchronized, and all tests + `check:candidate` pass.
