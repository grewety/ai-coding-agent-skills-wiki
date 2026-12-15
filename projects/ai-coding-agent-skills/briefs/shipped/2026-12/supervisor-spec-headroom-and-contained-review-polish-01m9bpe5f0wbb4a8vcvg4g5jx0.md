---
title: Change Brief — Supervisor Spec Headroom and Contained-Review Polish
type: brief
project: ai-coding-agent-skills
slug: supervisor-spec-headroom-and-contained-review-polish
change_id: supervisor-spec-headroom-and-contained-review-polish-01m9bpe5f0wbb4a8vcvg4g5jx0
github_issue: 376
prs: "377, 378, 379"
lane: shipped
status: shipped
stage: merged-pending-archive
next_action: "PR #377 merged at 0cd9e40; awaiting W31-A merge for combined OpenSpec archive PR"
worktree_head: 0cd9e406024bcb267e775b5d69812271d59ccac9
track: loop-improvement
priority: 90
depends_on: none
scope_paths: openspec/specs/release-train-supervision, openspec/specs/contained-independent-review, openspec/specs/delivery-wiki
scope_specs: contained-independent-review, delivery-wiki, release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: f3670e8
receipt_sha256: none
summary: "Wave 31 shipped bounded-concurrency Pages parity (3.23s vs 2m35s, 48x faster), check-candidate --out, review BOM/OAuth ergonomics, openspec-integration/release-train-supervision/delivery-wiki headroom (all specs <=32.7KB) (#377, #378), combined archive (#379, f3670e8), and wiki session-rotation normalizeStderr & ordering tests (2e8815f5)"
---

# Change Brief: Supervisor Spec Headroom and Contained-Review Polish

## Goal

Restore `>= 2,500 B` headroom across the remaining two largest specs (`release-train-supervision` at `33,649 B` and `delivery-wiki` at `32,955 B`) and close both W30-B Claude Opus 5.5 R2 low wording advisories in `contained-independent-review` — as a pure OpenSpec delta change that sails through the 35-second focused Ubuntu CI path with zero macOS runner demand:

1. **Compact `openspec/specs/release-train-supervision/spec.md` (`<= 32,000 B` projected post-archive):**
   - Currently `33,649 B` (only `851 B` under `34,500 B`).
   - Compact verbose scenario prose via delta spec down to `<= 32,000 B` projected post-archive while strictly preserving EVERY requirement title, EVERY requirement-level `SHALL` clause and qualifier verbatim, EVERY scenario title, and EVERY `- **WHEN**`/`- **THEN**`/`- **AND**` bullet.
2. **Compact `openspec/specs/delivery-wiki/spec.md` (`<= 31,500 B` projected post-archive):**
   - Currently `32,955 B`.
   - Compact verbose scenario prose via delta spec down to `<= 31,500 B` projected post-archive with the same strict zero-normative-loss invariant.
3. **Close W30-B R2's 2 low wording advisories in `contained-independent-review` (`<= 32,750 B` projected post-archive):**
   - Restore `conservative` and `against the same change cap` in `Invalid telemetry` (`contained-independent-review`).
   - Restore `verify` (`verify under original pinned schema and authority`) in `Standalone and legacy` (`contained-independent-review`), trimming strictly non-normative filler words elsewhere in scenario prose so projected `contained-independent-review/spec.md <= 32,750 B`.

## Problem Statement

Observed in Wave 30:
- After W30-B compacted `contained-independent-review` (`34,432 B` → `32,799 B`), `release-train-supervision` (`33,649 B`) and `delivery-wiki` (`32,955 B`) remain tight against the `34,500 B` spec cap.
- W30-B Claude Opus 5.5 R2 noted two small wording omissions (`conservative` / `against the same change cap` in `Invalid telemetry` and `verify` in `Standalone and legacy`).

## Scope

1. Pure OpenSpec delta change under `openspec/changes/supervisor-spec-headroom-and-contained-review-polish-01m9bpe5f0wbb4a8vcvg4g5jx0/` targeting ONLY `release-train-supervision`, `delivery-wiki`, and `contained-independent-review`.

## Hard Invariants

- Zero dropped requirement titles, zero dropped requirement-level `SHALL` obligations or qualifiers, zero meaning regressions in scenario bullets, and intact `- **WHEN**`/`- **THEN**`/`- **AND**` leading list bullets across all three specs.
- Pure OpenSpec-only PR (zero code, script, skill, or test edits — eligible for the 35-second `verify-fast` CI route) and 100% disjoint from sibling Wave 31 brief `cli-speed-pages-parity-concurrency-and-review-ergonomics-01m9bpe5d13d2187nq8594fxpq`.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, projected `release-train-supervision/spec.md <= 32,000 B`, `delivery-wiki/spec.md <= 31,500 B`, and `contained-independent-review/spec.md <= 32,750 B`.

## Non-Goals

- Modifying `scripts/**`, `tests/**`, `skills/**`, `openspec/specs/ci-supply-chain`, or `openspec/specs/openspec-integration`.

## Done Looks Like

- All three specs project well below `32,750 B` with zero normative loss, W30-B R2's two wording lows are restored, and all strict OpenSpec + candidate gates pass on the fast CI route.
