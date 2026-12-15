---
title: Change Brief — Contained-Review Spec Headroom and PR-Watch Cleanup
type: brief
project: ai-coding-agent-skills
slug: contained-review-spec-headroom-and-pr-watch-cleanup
change_id: contained-review-spec-headroom-and-pr-watch-cleanup-01m9bah1wn1vhs53ffgd9hk38a
github_issue: 371
prs: "372, 374"
lane: shipped
status: shipped
stage: awaiting-archive
worktree_head: 9a69d48d6cfee847cebfa3e0b7534dfd7e0520c9
next_action: "PR #372 merged (9a69d48d); awaiting PR #373 merge for combined Wave 30 archive"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor, tests/pr-watch-snapshot.test.mjs
scope_specs: contained-independent-review, pr-watch-snapshot, release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 62a11ce87efd80704b09c24bbb58cafae4c491bf
receipt_sha256: none
summary: "Compacted contained-independent-review/spec.md (34,432 B -> 32,799 B) with zero normative loss, tightened pr-watch-snapshot runnerOutage checks and spec wording, and bumped release-train-supervisor 1.11.5 / delivery-operations 1.16.7 (#371, PR #372, archive PR #374)"
---

# Change Brief: Contained-Review Spec Headroom and PR-Watch Cleanup

## Goal

Restore `>= 1,600 B` headroom in `openspec/specs/contained-independent-review/spec.md` (currently `34,432 B`, the largest spec in the repository and only `68 B` below the `34,500 B` cap!) while preserving every requirement-level `SHALL` obligation verbatim, and close the Wave 29-B R1 and Archive R2 low advisories across `pr-watch-snapshot.mjs`, `tests/pr-watch-snapshot.test.mjs`, `pr-watch-snapshot`, and `release-train-supervision` specs:

1. **Compact `openspec/specs/contained-independent-review/spec.md` (`<= 32,800 B`, `contained-independent-review` delta):**
   - `openspec/specs/contained-independent-review/spec.md` sits at `34,432 B`.
   - Compact verbose scenario prose via delta spec down to **`<= 32,800 B`** projected post-archive while **strictly preserving EVERY requirement title, EVERY requirement-level `SHALL` clause and qualifier verbatim, EVERY scenario title, and EVERY `- **WHEN**`/`- **THEN**`/`- **AND**` bullet**.
2. **Close W29-B R1 & Archive R2 low advisories (`skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs`, `tests/pr-watch-snapshot.test.mjs`, `pr-watch-snapshot` & `release-train-supervision` deltas):**
   - In `pr-watch-snapshot.mjs`, tighten `runnerOutage` so it cannot silently depend on unreachable `ACTIVE.has(check.status)` branches or return `null` on zero-failure paths unexpectedly, and add a focused unit test in `tests/pr-watch-snapshot.test.mjs`.
   - In `pr-watch-snapshot` delta spec, clarify "definitive CI step failure" (excluding the single-failed-`verify`-aggregate outage candidate) and remove implementation rationale from the normative requirement statement.
   - In `release-train-supervision` delta spec, close the Archive R2 low wording items (restore Supervisor/harness as the `SHALL` subject on Windows Herdr regular runs and test-agent isolation, fix `Fresh Supervisor rotation` phrasing, and restore `identify` / `authoritative` / `selected` / `final-candidate` qualifiers while keeping projected `release-train-supervision/spec.md <= 33,650 B`).
3. **Patch version bumps & synchronized companions:**
   - Bump `release-train-supervisor` (`1.11.4 -> 1.11.5`) and `delivery-operations` (`1.16.6 -> 1.16.7`) across all synchronized companions (`SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `skills/delivery-operations/AGENTS.md`, `docs/*`, `tests/*`).

## Problem Statement

Observed in Wave 29:
- `openspec/specs/contained-independent-review/spec.md` is now the single largest spec at `34,432 B` (only `68 B` below `34,500 B`).
- W29-B R1 and Archive R2 identified small defensive cleanup items in `pr-watch-snapshot.mjs` and normative wording polish in `pr-watch-snapshot` and `release-train-supervision` specs.

## Scope

1. Compact `contained-independent-review` via delta spec to `<= 32,800 B` projected post-archive with zero dropped requirement `SHALL` clauses.
2. Clean up `pr-watch-snapshot.mjs` + tests + `pr-watch-snapshot` & `release-train-supervision` wording polish.
3. Patch bumps (`release-train-supervisor` `1.11.5`, `delivery-operations` `1.16.7`) and synchronized companions.

## Hard Invariants

- Zero dropped requirement titles, zero dropped requirement-level `SHALL` obligations, and intact `- WHEN`/`- THEN`/`- AND` bullets across every modified spec.
- 100% disjoint from sibling Wave 30 brief `ci-main-push-docs-fast-path-and-openspec-lint-hardening-01m9bah1tk77tskbp03qw2f18a`.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, projected `contained-independent-review/spec.md <= 32,800 B`, and projected `release-train-supervision/spec.md <= 33,650 B`.

## Non-Goals

- Modifying `.github/workflows/ci.yml`, `.github/AGENTS.md`, `scripts/validate-openspec-metadata.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/openspec-metadata.test.mjs`, `tests/test-shard.test.mjs`, `openspec/specs/native-test-scheduling`, or `openspec/specs/openspec-integration`.

## Done Looks Like

- `contained-independent-review/spec.md` projects `<= 32,800 B` with zero normative loss, `pr-watch-snapshot.mjs` and spec wording lows are closed, `release-train-supervisor` `1.11.5` / `delivery-operations` `1.16.7` are synchronized, and all gates pass with zero headroom alerts.
