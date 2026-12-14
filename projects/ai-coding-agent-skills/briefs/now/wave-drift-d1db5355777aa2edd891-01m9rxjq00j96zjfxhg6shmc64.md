---
title: Spec drift — external-contribution-intake/manual-title-citation-rejected
type: brief
project: ai-coding-agent-skills
slug: wave-drift-d1db5355777aa2edd891
change_id: wave-drift-d1db5355777aa2edd891-01m9rxjq00j96zjfxhg6shmc64
github_issue: 969
lane: now
status: active
stage: proposing
worktree_head: 0d005ce419ec0089958ddfcb8db55137b459bb7b
next_action: "Run Step A proposal, Goal Contract freeze, and charter-v1 review under Operator A1 (#969)"
gate: full-delivery
track: loop-improvement
depends_on: none
updated: 2026-12-14
drift_key: external-contribution-intake/manual-title-citation-rejected
scope_paths: skills/delivery-operations/wiki-delivery-sync/, skills/delivery-operations/release-train-supervisor/scripts/contribution-admission.mjs, tests/delivery-operations-briefs.test.mjs
scope_specs: external-contribution-intake
---

# Spec drift — external-contribution-intake/manual-title-citation-rejected

Verify contradiction in `external-contribution-intake` (`manual-title-citation-rejected`). Evidence verified at `0d005ce4` across `openspec/specs/external-contribution-intake/spec.md` (lines 153-158, 171), `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs` (`validateManual`, `manualEvidence`, `citations`, `analysisEnvelope`, `validateAnalysis`, lines 161-210, 346-455), and `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs` (`verifyManualSource`, lines 544-559).

> The spec says evidence_refs may cite the literal ID `title` for the snapshot's title field. The validator allows a manual snapshot to carry `title_sha256` (and verifyManualSource checks it), but citations() returns right after adding `body` for manual snapshots. As a result, a correct `title` citation against a manual snapshot that has a title is rejected, and analysisEnvelope never supplies the manual title.

Wave wave-2026-12-14-w143 recorded 0 friction events (`complete: true`).
Verification record: waves/wave-2026-12-14-w143-verification.json (SHA-256 56e9258b13f15dee1457f57593a44276c636aacfc66f0556abfbfdd9886fbe4a)
Drift findings: waves/wave-2026-12-14-w143-drift-findings.json (SHA-256 79e29a011951f0f8cbfa7f49fb5db70bea66810d96cd364db9c90a4edbd340c0)

## Scope

Close the manual snapshot `title` citation and envelope gap without exceeding script byte caps:
- Update `citations` (and `manualEvidence` / `analysisEnvelope` / `validateAnalysis` / analyst invocation if needed) in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs` so that when a `manual` snapshot carries `title_sha256`, `citations()` registers `"title"` (`add("title", value.title_sha256)`), `analysisEnvelope` supplies and validates the manual title source when present, and `validateAnalysis` accepts valid `"title"` `evidence_refs` while rejecting missing/mismatched digests or title citations when the manual snapshot has no `title_sha256`.
- Inspect `skills/delivery-operations/release-train-supervisor/scripts/contribution-admission.mjs` / analyst prompt callers if manual title input needs to be forwarded into `analysisEnvelope`, keeping `wiki-contribution-intake.mjs` strictly `< 46,000` UTF-8 bytes (currently `45,618 B` — only `382 B` warning headroom!).
- Add focused regression tests in `tests/delivery-operations-briefs.test.mjs` (without adding a new test suite file) covering `manual` snapshots with and without `title_sha256`: valid `title` + `body` `evidence_refs` accepted, mismatched `title` digest rejected, missing `title` source rejected when `title_sha256` is present, and `title` citation rejected when `title_sha256` is absent.
- Synchronize `wiki-delivery-sync` / `delivery-operations` mechanical companions if skill scripts change, keeping `skills/delivery-operations/wiki-delivery-sync/SKILL.md` (`20,358` of `20,400 B`) and root `AGENTS.md` (`30,342` of `30,720 B`) pin-only (0 B growth).
- Reuse existing `wave-drift-d1db5355777aa2edd891-01m9rxjq00j96zjfxhg6shmc64` as the OpenSpec `change_id` unchanged.

## Hard Invariants

- Preserve `openspec/specs/external-contribution-intake/spec.md` (lines 153-168) without relaxing `evidence_refs` digest binding, duplicate-ID rejection, or HTML/bidi sanitization.
- Keep `wiki-contribution-intake.mjs` strictly `< 46,000` UTF-8 bytes, `wiki-delivery-sync/SKILL.md` `< 20,400` bytes, root `AGENTS.md` `< 30,720` bytes, and `check-candidate` at `0` warnings / `0` headroomAlerts.
- Preserve all applicable approvals, independent review, CI and security gates.
