---
title: Change Brief — Direct-Run Realpath Guards, Integration Spec Polish, and Wave 25 Measured Shard Rebalance
type: brief
project: ai-coding-agent-skills
slug: direct-run-realpath-guards-and-ci-shard-rebalance
change_id: direct-run-realpath-guards-and-ci-shard-rebalance-01m9ardkgfzhsjr9dsy3fna9g8
github_issue: 345
lane: shipped
status: shipped
stage: archiving
prs: "347, 348, 349"
worktree_head: 1a681f690f514d1fb2bc3e2aefe9f3c4ab1b3e5e
next_action: "PR #347 merged (1a681f69); pending combined Wave 26 OpenSpec archive after PR #348"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, scripts/shard-weights.json, scripts/test-shard.mjs, scripts/archive-change.mjs, tests/test-shard.test.mjs, tests/openspec-delivery.test.mjs
scope_specs: openspec-integration, native-test-scheduling
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: cb22df8
receipt_sha256: none
summary: "Wave 26 shipped realpathSync CLI direct-run guards + Wave 25 shard rebalance + archive-change worktree hint + openspec-integration polish (#347, 1a681f6), wiki-delivery-sync script headroom <=41.0KB + delivery-wiki/release-train-supervision spec trims <=34.0KB (#348, e961dba), combined OpenSpec archive (#349, cb22df8), and wiki overlap fallback diagnostics + recap idempotency test + fast-rebase playbook (c6514ba)"
---

# Change Brief: Direct-Run Realpath Guards, Integration Spec Polish, and Wave 25 Measured Shard Rebalance

## Goal

Close all Wave 25-B / Archive Claude Opus 5.5 low advisories, eliminate the last >5m native CI shard tails using Wave 25's live `TEST_SHARD_TIMINGS_MS` measurements, and make `scripts/archive-change.mjs` resilient in linked worktrees without a local `node_modules` directory:

1. **Realpath-safe direct-run CLI guards (`skills/software-development/openspec-delivery/scripts/{gate-capture.mjs,detect-agents.mjs,setup.mjs}` + byte-identical `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/{detect-agents.mjs,setup.mjs}`, closes W25-B R1 Low #1):**
   - Match `change-guard.mjs` / `change-name.mjs` by resolving `realpathSync` (with safe fallback) before comparing `process.argv[1]` to `import.meta.url` when `import.meta.main` is unavailable (Node 22), so symlinked/junctioned skill installs (such as `~/.agents/skills/` and `~/.claude/skills/`) and Windows path-casing variations never skip CLI execution and silently exit `0`.
   - Keep `detect-agents.mjs` and `setup.mjs` byte-identical across `openspec-delivery` and `autonomous-implementation-review`, add unit test coverage in `tests/openspec-delivery.test.mjs`, and keep every script in both packages `<= 42,000 B` (`<= 44/50` and `<= 42/50` files).
2. **Integration spec polish & comfortable headroom (`openspec/specs/openspec-integration/spec.md`, closes W25 Archive R1 Lows #1–#3):**
   - Restore the three fail-closed qualifiers (`or continuing silently` in `Restricted Git child environment`, `recheck exact parent's sealed zero-waiver result`, and `record blocker on nondeterministic isolation`) and consistent blank-line spacing between the final scenarios of `Candidate headroom reporting`.
   - Set the spec's headroom margin sensibly (e.g., trim slightly more redundant non-normative phrasing so post-archive size sits `<= 34,000 B`, leaving `>= 3,000 B` below the `37,000 B` repo cap and comfortable room under its own stated cap).
3. **Wave 25 live-measured CI shard rebalance (`scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `native-test-scheduling` delta):**
   - Calibrate `win32` and `darwin` weights from Wave 25 live `TEST_SHARD_TIMINGS_MS` runs (PR `#342` `run 48051278185` and rebased PR `#343` `run 48053480759`):
     - Separate `delivery-operations-briefs.test.mjs` (`278–285s`) from `item55-pr-fix-lineage-task-guided.test.mjs` (`188–207s`) + `gate-capture.test.mjs` (`63–70s`) on Windows (`windows (5/6)` trailed at `5m27s–5m41s` while `windows (4/6)` ran `2m15s–3m55s`).
     - Separate `review-incremental.test.mjs` (`194–205s`) from `low-touch-delivery.test.mjs` (`109–113s`) + `delivery-operations-briefs.test.mjs` (`87–100s`) on macOS (`macos (1/3)` trailed at `5m30s–5m53s` while `macos (2/3)` ran `2m27s`).
4. **Linked-worktree resilience for `scripts/archive-change.mjs`:**
   - Detect when invoked inside a linked worktree lacking `node_modules` (or resolve `yaml` / emit an actionable worktree hint pointing to `scripts/worktree-lifecycle.mjs` / primary checkout) so archival runs never fail with raw `ERR_MODULE_NOT_FOUND: yaml`.
5. **Patch version bumps & synchronized companions:**
   - Bump `openspec-delivery` (`1.24.7 -> 1.24.8`), `openspec-development` (`1.24.7 -> 1.24.8`), `autonomous-implementation-review` (`0.38.7 -> 0.38.8`), and `autonomous-orchestration` (`1.28.7 -> 1.28.8`) with all synchronized companions (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).

## Problem Statement

Observed in Wave 25:
- W25-B R1 Low #1 noted `pathToFileURL(process.argv[1]).href === import.meta.url` without `realpathSync` can silently no-op under symlinks/junctions or Windows drive-letter casing differences on Node 22.
- W25 Archive R1 Lows #1–#3 noted `openspec-integration/spec.md` sat at `34,481 B` (19 B below its own `34,500 B` cap), shortened 3 fail-closed qualifiers, and dropped blank lines between trailing scenarios.
- Wave 25 live CI runs (`48051278185` and `48053480759`) showed `windows (5/6)` (`5m27s–5m41s`) and `macos (1/3)` (`5m30s–5m53s`) remained the sole >5m shards.
- Running `scripts/archive-change.mjs` inside a raw `git worktree add` checkout without `node_modules` threw `ERR_MODULE_NOT_FOUND: yaml`.

## Scope

1. Update direct-run guards in `openspec-delivery` and `autonomous-implementation-review` + unit tests + patch bumps & companions.
2. Polish `openspec/specs/openspec-integration/spec.md` via delta spec (`<= 34,000 B` post-archive).
3. Recalibrate `scripts/shard-weights.json`, `scripts/test-shard.mjs`, and `tests/test-shard.test.mjs` from Wave 25 runs.
4. Harden `scripts/archive-change.mjs` for linked worktrees.

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, every `openspec-delivery` & `autonomous-implementation-review` script `<= 42,000 B`, and every spec `< 37,000 B` pre- and post-archive.
- Preserves byte-identity of all shared scripts (`low-touch-policy.mjs`, `agent-configuration.mjs`, `detect-agents.mjs`, `setup.mjs`).
- Does not touch `skills/delivery-operations/wiki-delivery-sync`, `tests/delivery-operations*.test.mjs`, `openspec/specs/delivery-wiki`, or `openspec/specs/release-train-supervision` (100% disjoint from sibling Wave 26 brief `wiki-delivery-sync-script-headroom-and-delivery-specs-trim-01m9ardkjk1g4yyhttvh0dks05` beyond declared `parallel_companions`).

## Non-Goals

- Refactoring `wiki-delivery-sync` scripts or trimming `delivery-wiki` / `release-train-supervision` specs.

## Done Looks Like

- Direct-run CLI wrappers work cleanly across symlinks/junctions and Windows casing, `openspec-integration/spec.md` restores the 3 fail-closed qualifiers with comfortable headroom (`<= 34,000 B`), Wave 25 shard weights rebalance `windows (5/6)` and `macos (1/3)` below 5m, `archive-change.mjs` handles linked worktrees gracefully, and all gates pass.
