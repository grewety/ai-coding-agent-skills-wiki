---
title: Change Brief — Wave 31 Spec Wording Precision Polish
type: brief
project: ai-coding-agent-skills
slug: wave31-spec-wording-precision-polish
change_id: wave31-spec-wording-precision-polish-01m9bvy8ch3q66rvrc78rqzvmf
github_issue: 381
prs: "382, 383, 384"
lane: shipped
status: shipped
stage: merged-pending-archive
next_action: "PR #382 merged at 036d849; awaiting W32-A merge for combined OpenSpec archive PR"
worktree_head: 036d849a7275f7dc2232f442695068984f4a96f0
track: loop-improvement
priority: 88
depends_on: none
scope_paths: openspec/specs/release-train-supervision, openspec/specs/delivery-wiki, openspec/specs/openspec-integration
scope_specs: delivery-wiki, openspec-integration, release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 12303e8
receipt_sha256: none
summary: "Wave 32 shipped macOS 2-shard CI rebalance (13s skew vs 3m21s; full native CI 5m38s vs 14m), verify-pages-parity SAST sink enforcement + 100 MiB readClosed + stray-BOM diagnostics (#383, 285bb75), 11 Wave 31 spec wording precision restorations (#382, 036d849), combined OpenSpec archive (#384, 12303e8), 181/181 Pages parity in 3.53s, and wiki session-rotation normalizeOutput + fail-closed tests (4d84531)"
---

# Change Brief: Wave 31 Spec Wording Precision Polish

## Goal

Close all actionable low wording advisories from Wave 31-A R2, Wave 31-B R2, and Archive PR `#379` R1 across `release-train-supervision`, `delivery-wiki`, and `openspec-integration` as a fast, surgical **pure OpenSpec delta change** (35s `verify-fast` CI route, zero macOS runner demand):

1. **`release-train-supervision` delta (`<= 32,200 B` projected):**
   - `Final-wave race`: restore `"only one wins durable claim"` (do not drop `"only"`).
   - `One eligible project`: restore `"Supervisor may select it only after verifying repo reciprocity"` (keep permissive `"may"` so it is distinct from `Explicit project`).
2. **`delivery-wiki` delta (`<= 31,700 B` projected):**
   - `Explicit scope and generic example`: restore `"for those tokens"` (instead of vaguer `"related"`).
   - `Initialize provenance`: restore `"track skill version ... with package-relative paths"` (restoring Git-tracked provenance clarity).
3. **`openspec-integration` delta (`<= 32,600 B` projected):**
   - `Second clone`: restore `"another checkout"` (so linked worktrees still trigger it, not only `"another clone"`).
   - `Accepted checkbox transition`: restore `"sole finish parent"` and `"zero-waiver"` on the `WHEN` line.
   - `Next approved local group`: restore `"under inherited policy"` (keep `"inherited"`).
   - `Issue content and approval`: restore clear `"Keep issue editable"` wording without merging into an ambiguous list.
   - `Planning and delivery boundaries`: restore `"executor"` grants (instead of `"execute"` grants).
   - `Safe prototype but blocked distribution`: restore `"complete package fails"` condition.
   - `Unproved checkbox claim`: restore concise explicit proof-item list (parent, review, transition, mode, diff, digest, current spec, exact-head gate).

## Problem Statement

Observed in Wave 31 Claude Opus 5.5 reviews (`53908f05`, `af695a64`, and archive `4fcc4397`):
- While all 3 specs achieved strong headroom (`31,999 B`, `31,499 B`, `32,196 B` under `34,500 B`), a small set of compressed scenario phrases slightly softened or narrowed wording.
- With `>= 2,300 B` of headroom now available in each spec, these exact phrases can be restored cleanly with zero cap pressure.

## Scope

1. Pure OpenSpec delta change under `openspec/changes/wave31-spec-wording-precision-polish-01m9bvy8ch3q66rvrc78rqzvmf/` targeting ONLY `release-train-supervision`, `delivery-wiki`, and `openspec-integration`.

## Hard Invariants

- Strictly preserve EVERY requirement title, EVERY requirement-level `SHALL` clause and qualifier verbatim, EVERY scenario title, and EVERY `- **WHEN**`/`- **THEN**`/`- **AND**` (or base `- WHEN`/`- THEN`/`- AND`) leading Markdown list bullet.
- Pure OpenSpec-only PR (zero code, script, skill, doc, or test edits — eligible for the 35s `verify-fast` CI route) and 100% disjoint from sibling Wave 32 brief `ci-macos-shard-rebalance-and-sast-parity-hardening-01m9bvy8ag46q49emwcxpn49zr`.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, projected `release-train-supervision <= 32,200 B`, `delivery-wiki <= 31,700 B`, and `openspec-integration <= 32,600 B`.

## Non-Goals

- Modifying `scripts/**`, `tests/**`, `skills/**`, `openspec/specs/ci-supply-chain`, `openspec/specs/native-test-scheduling`, `openspec/specs/worktree-readonly-review`, or `openspec/specs/contained-independent-review`.

## Done Looks Like

- All 11 wording precision items are restored cleanly with zero regressions, all 3 specs stay well under cap, and strict OpenSpec + candidate gates pass on the fast CI route.
