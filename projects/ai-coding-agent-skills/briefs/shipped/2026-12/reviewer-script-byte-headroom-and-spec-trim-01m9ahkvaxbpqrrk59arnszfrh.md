---
title: Change Brief — Reviewer Script Byte Headroom, Outline Polish, and Spec Trim
type: brief
project: ai-coding-agent-skills
slug: reviewer-script-byte-headroom-and-spec-trim
change_id: reviewer-script-byte-headroom-and-spec-trim-01m9ahkvaxbpqrrk59arnszfrh
github_issue: 336
lane: shipped
status: shipped
stage: pr-checks
prs: "337, 338, 339"
worktree_head: 99f6872b3e69b6f2bb2396a554dd078985ec2fce
next_action: "Watching PR #338 CI and Aikido checks after 1-line documentation.test.mjs heading fix"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, tests/review-candidate.test.mjs, tests/review-direct-runtime.test.mjs, tests/implementer-runtime.test.mjs
scope_specs: contained-independent-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 69fbd7e
receipt_sha256: none
summary: "Wave 24 shipped live TEST_SHARD_TIMINGS_MS + shard-weights.json + check-candidate/OAuth fixes (#337, e543c8a), reviewer script byte headroom <=41.3KB + terminal-adapters outline + contained-independent-review spec trim <=34.4KB (#338, 58ce2bf), combined archive (#339, 69fbd7e), and wiki explicit shippedIds dedup + scripts/AGENTS.md companion (58d23ae)."
---

# Change Brief: Reviewer Script Byte Headroom, Outline Polish, and Spec Trim

## Goal

Restore comfortable byte headroom in the two tightest `autonomous-implementation-review` scripts and `contained-independent-review/spec.md`, fix the `terminal-adapters.md` outline hierarchy, and harden long-worktree Python fixture paths in `tests/implementer-runtime.test.mjs`:

1. **Relieve `review-direct-worktree.mjs` (`45,928 B`) and `review-candidate.mjs` (`45,737 B`) down to `<= 41,000 B`:**
   - Move cohesive, pure (non-filesystem-sink) helper functions out of `review-direct-worktree.mjs` (currently only 72 bytes below the 46,000 B cap!) and `review-candidate.mjs` (263 bytes below cap) into existing internal modules inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/` so package file count remains **`<= 42/50`** (`<= 84%`) and every script in `autonomous-implementation-review` has `>= 4,500 B` of free headroom (`<= 41,500 B`).
   - **Critical Aikido SAST hygiene:** Only move pure logic/formatting/validation helpers — do NOT move raw `readFileSync`/`openSync`/filesystem I/O functions into newly edited files so `script_sast_sinks` and Aikido PR-diff SAST remain 100% clean (`0` threads)!
   - Preserve all public CLI entrypoints, exported symbols, and byte-identity invariants with `openspec-delivery` (`low-touch-policy.mjs`, `agent-configuration.mjs`).
2. **Fix `terminal-adapters.md` heading hierarchy (closes W23-B R1 Claude Low #3):**
   - Fix `skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md:798` so `Packaged implementer command` and `Exclusive worker runtime bindings and recovery` sit at proper top-level sibling heading levels rather than nested under `# Passive Herdr lifecycle watcher`, preserving all existing anchor slugs (`#packaged-implementer-command`, `#worker-runtime`, `#antigravity-implementer`, `#goal-first-supervisor-timeout`).
3. **Trim `openspec/specs/contained-independent-review/spec.md` (`36,320 B -> <= 34,500 B`) & restore explicit `Package inventory` scenario assertions (closes Archive R1 Claude Low #2):**
   - Tighten redundant prose in `openspec/specs/contained-independent-review/spec.md` while restoring explicit file-count (`<= 42/50`), script-size (`< 46,000 B`), and `SKILL.md` character checks in the `Package inventory` scenario, keeping total size `<= 34,500 B` pre- and post-archive.
4. **Long-worktree Python fixture path resilience (`tests/implementer-runtime.test.mjs`):**
   - Apply `supervisorScriptPath` (or equivalent safe Windows path helper) to any plain-path Python fixture script opens in `tests/implementer-runtime.test.mjs` that failed under long linked worktree checkout paths during Wave 23-A local runs.
5. **Patch version bump & synchronized companions:**
   - Bump `autonomous-implementation-review` (`0.38.5 -> 0.38.6`) and `autonomous-orchestration` (`1.28.5 -> 1.28.6`) with synchronized companions (`CHANGELOG.md` — adding a distinct `0.38.6` / `1.28.6` bullet without overwriting prior entries — `README.md`, `AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `docs/*`, `.claude-plugin/marketplace.json`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).

## Problem Statement

Observed at Wave 23 closeout:
- `review-direct-worktree.mjs` sits at `45,928 B / 46,000 B` (only 72 bytes free!) and `review-candidate.mjs` sits at `45,737 B / 46,000 B` (263 bytes free!).
- `openspec/specs/contained-independent-review/spec.md` sits at `36,320 B / 37,000 B` (680 bytes free!) and its `Package inventory` scenario dropped explicit package-limit checks.
- `terminal-adapters.md:798` nests two unrelated sections under `# Passive Herdr lifecycle watcher`.
- Long Windows worktree paths tripped plain-path fixture opens in `tests/implementer-runtime.test.mjs` during W23-A local runs.

## Scope

1. Refactor pure helpers inside `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/` to drop `review-direct-worktree.mjs` and `review-candidate.mjs` to `<= 41,500 B` while keeping package file count `<= 42/50`.
2. Fix heading outline in `skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md`.
3. Update `tests/implementer-runtime.test.mjs` (and expand `tests/review-candidate.test.mjs` / `tests/review-direct-runtime.test.mjs` as needed).
4. Bump patch versions + synchronized companions and update `openspec/specs/contained-independent-review/spec.md` (`<= 34,500 B` pre- and post-archive).

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, `autonomous-implementation-review` `<= 42/50` files, `review-direct-worktree.mjs` & `review-candidate.mjs` `<= 41,500 B`, and `contained-independent-review/spec.md` `<= 34,500 B`.
- Preserves byte-identity between shared modules in `autonomous-implementation-review` and `openspec-delivery`.
- Does not touch `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/fixture-shards.json`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/{native-test-scheduling,worktree-readonly-review,openspec-integration}` (100% disjoint from sibling Wave 24 brief `ci-per-file-timing-telemetry-and-shard-tail-closure-01m9ahkv8sc80g2765mjyrr448`).

## Non-Goals

- Modifying CI shard scheduling, `check-candidate.mjs`, or `run-readonly-review.mjs`.

## Done Looks Like

- `review-direct-worktree.mjs` and `review-candidate.mjs` each sit at `<= 41,500 B`, `autonomous-implementation-review` stays `<= 42/50` files, `contained-independent-review/spec.md` sits at `<= 34,500 B`, `terminal-adapters.md` outline is clean, `0` Aikido threads, and all tests pass.
