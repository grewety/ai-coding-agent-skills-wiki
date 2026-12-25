---
title: "Change Brief — Add opt-in per-project custom review workflows enforced during waves and fed into wave-recap"
type: brief
project: ai-coding-agent-skills
slug: project-custom-review-gates-and-recap
change_id: project-custom-review-gates-and-recap-01mapwfh4fyymjjctmwq6rr7yd
github_issue: "1031"
lane: shipped
status: shipped
stage: propose
priority: 25
depends_on: optional-project-brief-review-gate-01mapwa6y6rpcdxf460g2984ej
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, docs/delivery-operations.md, tests/
prs: "1032, 1033"
next_action: "Add declarative per-project custom_review_gates in PROJECT.md (brief/implementation/post-merge phases, path/tag matchers, rubric/evidence records) enforced during waves and summarized in wave-recap"
worktree_head: null
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: e65ef6244ff0231495d8adda63790762a2e7b801
receipt_sha256: none
summary: "Added declarative opt-in custom_review_gates in PROJECT.md via wiki-review-gates.mjs and wiki-markdown.mjs, non-backtracking glob matcher, shipment-time review_gates_required stamping, head-SHA evidence verification, wave-recap aggregation with review_gate_key deduplication, and 1.37.0/1.28.0/1.45.0 versions (#1031, PR #1032/#1033)"
---

# Change Brief: Add opt-in per-project custom review workflows enforced during waves and fed into wave-recap

## Goal

Let individual delivery wikis declare **generic, opt-in custom review/evaluation workflows** (for example, UI visual evaluation, API contract checks, accessibility audits, performance benchmarks, compliance/privacy checklists, or domain-specific rubric reviews) in vault-local `PROJECT.md`—ensuring matching gates are **executed and evidenced during wave execution** and **their structured outcomes feed directly into `wave-recap` and the self-improvement loop**, without breaking the core framework or affecting projects that do not opt in.

## Scope

### 1. Declarative `custom_review_gates` schema in `projects/<name>/PROJECT.md`
Support an optional, versioned project-local gate registry (default **empty / off** when omitted; upgrade-safe outside managed `scripts/`):
- Each gate entry defines:
  - `id`: unique lowercase identifier (e.g., `visual-check`, `perf-budget`, `a11y-audit`, `domain-rubric`).
  - `phase`: `pre_plan` | `pre_finish` | `post_merge` (when the gate runs in the wave lifecycle).
  - `trigger`: `always` | `paths:<glob,...>` | `brief_tag:<tag,...>` | `opt_in` (explicitly requested in brief frontmatter `review_gates: [<id>, ...]`).
  - `mode`: `evidence_only` (operator/Driver attaches structured evidence + rubric verdict) | `command` (separately trusted project command) | `skill` (referenced read-only review skill/workflow).
  - `rubric`: optional vault-relative Markdown rubric/checklist path (validated inside the vault, regular file only).
  - `required`: `true | false` (blocking vs. advisory).
- Reject invalid IDs, unknown phases/modes/triggers, duplicate IDs, and path-escaping `rubric` paths cleanly in `wiki-check`.
- **Command-execution safety:** Commands declared in Markdown never auto-execute from untrusted sources; a `command` gate runs only inside the authorized Driver/host boundary under the existing project grant (or requires operator approval / pinned SHA-256 hash when untrusted).

### 2. Brief-level opt-in & structured evidence records
- Support optional brief frontmatter `review_gates: [<id>, ...]` (per-brief opt-in or override to *add* gates; never silently bypasses a `required: true` project gate unless an explicit operator waiver reason is recorded).
- Record each gate outcome in a structured, deterministic record bound to the exact reviewed commit/head SHA (in private runtime records under `$RECORDS_ROOT` or structured brief/recap evidence):
  - `gate_id`, `phase`, `head_sha`, `status` (`pass` | `fail` | `waived` | `skipped`), `reviewed_by`, `reviewed_at`, `evidence_ref` (path/URL/artifact digest), `findings_count`, and concise `findings_summary`.
- Stale evidence (`head_sha` mismatch after new commits) automatically invalidates `pass` until re-run for the updated head.

### 3. Wave execution & fail-closed admission (`wiki-wave.mjs`, `release-train-supervisor`)
- **`wave-plan`:** Resolve applicable `custom_review_gates` per planned brief (combining `PROJECT.md` triggers + brief `review_gates:`), include them in `--json` output so Drivers and Supervisors see every required gate *before* dispatch, and surface missing/invalid gate references as blockers.
- **Supervisor & Driver dispatch:** Include matched gate definitions + rubric paths in the Driver/review packet contract so custom reviews are actually executed at the declared phase (`pre_plan`, `pre_finish`, or `post_merge`) rather than remembered manually.
- **`finish` / `brief-ship` guard:** When a matching `required: true` gate lacks a current `pass` (or explicit operator `waived` disposition) matching the merged/candidate head SHA, block `finish` (or flag `brief-ship` / `wiki-check` with the exact missing gate ID and remediation).

### 4. Integration into `wave-recap` & the self-improvement loop (`wiki-wave-recap.mjs`)
- Aggregate all custom review gate records from the closed wave into `wave-recap --write-recap --write-briefs`:
  - Per-gate summary table: runs, `pass` / `fail` / `waived` counts, failure reasons, roundtrips/rework caused, and total elapsed/evidence latency.
  - Recurring-finding detection: when the same gate fails or surfaces the same friction across waves (or emits actionable defects), emit a structured improvement candidate / draft brief in `briefs/next/` or `later/` (respecting the anti-self-perpetuation stop rule—never invent synthetic briefs when gates pass cleanly).
- Extend the mandatory 7-question Wave Improvement Retrospective (`self-improvement-loop.md`) to read the custom-gate outcome summary during Questions 2, 4, and 7 (preventable roundtrips, unexpected footguns, and plan overhaul).

### 5. Docs & tests
- Document `custom_review_gates` (with generic examples including visual evaluation, API contract checks, and perf budgets) in `docs/delivery-operations.md`, `wiki-delivery-sync/SKILL.md`, and `release-train-supervisor` references.
- Synchronize versions, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, and `packages/delivery-wiki-cli/package.json`.
- Add unit tests covering: default-off backward compatibility, schema/path validation, trigger matching (`always`, `paths`, `brief_tag`, `opt_in`), brief-level `review_gates` opt-in (without waiving `required` gates), head-SHA staleness invalidation, `wave-plan` resolution, `finish`/`brief-ship` blocking on missing required gate evidence, and `wave-recap` aggregation + recurring-finding brief emission.

## Hard Invariants

- **Domain-agnostic & opt-in:** Never hard-code UI/visual-only assumptions; wikis omitting `custom_review_gates` run identically to before.
- **Upgrade-safe:** Definitions live in vault-local `PROJECT.md` and project-local rubric files; no edits to managed `scripts/*.mjs`.
- **Fail-closed on required gates & stale heads:** A `required: true` gate matched for a brief cannot be silently skipped, and evidence from an older `head_sha` does not satisfy a newer commit.
- **Evidence integrity & untrusted-command safety:** Never auto-execute unpinned/untrusted commands from Markdown; gate outcomes cite verifiable evidence/digests.
- **Anti-self-perpetuation preserved:** `wave-recap` turns *real* recurring gate failures or actionable findings into improvement briefs—never synthetic churn when gates pass.
- Keep `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate` green across Linux, macOS, and Windows.

## Non-Goals

- Shipping built-in headless browsers, Playwright, or domain-specific evaluation binaries inside `ai-coding-agent-skills` (projects supply their own evaluation tools/rubrics).
- Replacing core cross-family code review (`autonomous-implementation-review`) or `charter-v1` planning review—custom gates compose alongside them.
- Auto-approving operator waivers for failed `required` gates.

## Done Looks Like

- A delivery wiki declaring one or more `custom_review_gates` in `PROJECT.md` sees them resolved in `wave-plan`, executed at the right phase during wave execution, verified against the current `head_sha` before `finish`/`brief-ship`, and aggregated into `wave-recap` with recurring real findings converted into improvement briefs—while wikis without `custom_review_gates` stay completely unchanged.
- All unit, packaging, documentation, OpenSpec, and candidate checks pass across Linux, macOS, and Windows.

## Planning and evidence

Proposal and issue binding are pending. Use this full identity (`project-custom-review-gates-and-recap-01mapwfh4fyymjjctmwq6rr7yd`) for the native proposal and any later archive. Keep execution tasks and delivery evidence with native OpenSpec.
