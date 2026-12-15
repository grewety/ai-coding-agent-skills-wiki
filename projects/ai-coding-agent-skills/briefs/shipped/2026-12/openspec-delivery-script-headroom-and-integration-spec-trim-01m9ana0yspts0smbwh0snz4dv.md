---
title: Change Brief — OpenSpec Delivery Script Byte Headroom and Integration Spec Trim
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-script-headroom-and-integration-spec-trim
change_id: openspec-delivery-script-headroom-and-integration-spec-trim-01m9ana0yspts0smbwh0snz4dv
github_issue: 341
prs: "342, 343, 344"
lane: shipped
status: shipped
stage: pr-checks
next_action: "Watching rebased PR #343 CI and Aikido checks"
worktree_head: ba168cb8b3dd29c5665929fec7463ae23c89325e
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/software-development/openspec-delivery, tests/openspec-delivery.test.mjs, tests/openspec-integration.test.mjs, tests/item55-pr-fix-lineage-goal-first.test.mjs, tests/item55-pr-fix-lineage-task-guided.test.mjs
scope_specs: openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: f08b393
receipt_sha256: none
summary: "Wave 25 shipped measured CI shard calibration + Windows flake closure + Windows documentation sh fallback + Claude protocol diagnostics (#340, PR #342, b20eb55), openspec-delivery script byte headroom <=41.96KB + openspec-integration spec trim 34,481B + 1.24.7/0.38.7/1.28.7 sync (#341, PR #343, 1f3b1bf), combined archive (#344, f08b393), and wiki Git-inventory fallback diagnostic + shippedIds dedup test (80fb83d)."
---

# Change Brief: OpenSpec Delivery Script Byte Headroom and Integration Spec Trim

## Goal

Restore comfortable byte headroom in the three tightest `openspec-delivery` scripts and `openspec/specs/openspec-integration/spec.md` before any of them hit their caps:

1. **Relieve `pr-fix-lineage.mjs` (`45,758 B`), `delivery-cli.mjs` (`45,188 B`), and `change-guard.mjs` (`44,908 B`) down to `<= 42,000 B`:**
   - Move cohesive, **pure (non-filesystem-sink)** helper functions (formatting, parsing, validation, state-shaping) out of those three scripts into **existing** internal modules inside `skills/software-development/openspec-delivery/scripts/` so:
     - `openspec-delivery` package file count remains **`<= 44/50`** (do NOT add new files!),
     - **every** script in `openspec-delivery` sits at **`<= 42,000 B`** (`>= 4,000 B` free headroom below the `46,000 B` cap),
     - all public CLI entrypoints, exported symbols, and byte-identity invariants with `autonomous-implementation-review` (`low-touch-policy.mjs`, `agent-configuration.mjs`) remain 100% preserved,
     - **every** `.mjs` script under `skills/software-development/openspec-delivery/scripts/` imports cleanly in isolation with zero unbound identifiers and zero new circular-import TDZ hazards!
   - **Critical Aikido SAST hygiene:** Only move pure logic/formatting/validation helpers — do NOT move raw `readFileSync`/`openSync`/filesystem I/O functions into newly edited files so `script_sast_sinks` and Aikido PR-diff SAST remain 100% clean (`0` threads).
2. **Trim `openspec/specs/openspec-integration/spec.md` (`36,396 B -> <= 34,500 B`):**
   - Tighten redundant prose in `openspec/specs/openspec-integration/spec.md` via its delta spec without dropping any SHALL-level behavioral requirement or scenario contract, keeping total projected post-archive size **`<= 34,500 B`** (`>= 2,500 B` free headroom below `37,000 B`).
3. **Patch version bump & synchronized companions:**
   - Bump `openspec-delivery` (`1.24.6 -> 1.24.7`) and `openspec-development` bundle (`1.24.6 -> 1.24.7`) with ALL synchronized companions (`CHANGELOG.md` — adding a distinct `1.24.7` bullet without overwriting prior entries — `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).
   - Run `tests/documentation.test.mjs` alongside all targeted tests so zero doc assertions drift!

## Problem Statement

Observed in post-Wave-24 headroom telemetry (`69fbd7e`):
- `pr-fix-lineage.mjs` sits at `45,758 B / 46,000 B` (only `242 B` free!), `delivery-cli.mjs` at `45,188 B` (`812 B` free), and `change-guard.mjs` at `44,908 B` (`1,092 B` free).
- `openspec/specs/openspec-integration/spec.md` sits at `36,396 B / 37,000 B` (only `604 B` free!).

## Scope

1. Refactor pure helpers inside `skills/software-development/openspec-delivery/scripts/` so every script in `openspec-delivery` is `<= 42,000 B` and package file count stays `<= 44/50`.
2. Update `openspec/specs/openspec-integration/spec.md` via delta spec (`<= 34,500 B` projected post-archive).
3. Bump `openspec-delivery` / `openspec-development` (`1.24.6 -> 1.24.7`) and synchronized companions, and verify all targeted tests + `tests/documentation.test.mjs` + `npm run build` + `check:candidate`.

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, `openspec-delivery <= 44/50` files, every `openspec-delivery` script `<= 42,000 B`, and `openspec-integration/spec.md <= 34,500 B` post-archive.
- Preserves byte-identity of shared modules (`low-touch-policy.mjs`, `agent-configuration.mjs`) with `autonomous-implementation-review`.
- Does not touch `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/agent-setup.test.mjs`, `tests/documentation.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/{native-test-scheduling,worktree-readonly-review}` (100% disjoint from sibling Wave 25 brief `ci-measured-shard-calibration-and-windows-flake-closure-01m9ana0whryh8aax38wwz3gaa`).

## Non-Goals

- Modifying CI shard weights, `tests/agent-setup.test.mjs`, `tests/documentation.test.mjs`, or `scripts/run-readonly-review.mjs`.

## Done Looks Like

- Every script in `openspec-delivery` sits at `<= 42,000 B` (`<= 44/50` files, `0` SAST sinks, zero unbound identifiers), `openspec-integration/spec.md` sits at `<= 34,500 B` post-archive, `1.24.7` companions are synchronized, `0` Aikido threads, and all tests pass.
