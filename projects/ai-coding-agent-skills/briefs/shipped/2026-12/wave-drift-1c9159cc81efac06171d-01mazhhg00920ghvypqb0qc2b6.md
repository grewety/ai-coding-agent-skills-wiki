---
title: "Change Brief — Spec-drift reconciliation (Wave 53 code-ahead across 3 capabilities)"
type: brief
project: ai-coding-agent-skills
slug: wave-drift-1c9159cc81efac06171d
change_id: wave-drift-1c9159cc81efac06171d-01mazhhg00920ghvypqb0qc2b6
github_issue: "1254"
scope_paths: openspec/specs/openspec-integration/spec.md, openspec/specs/delivery-preflight-automation/spec.md, openspec/specs/contained-independent-review/spec.md
scope_specs: openspec-integration, delivery-preflight-automation, contained-independent-review
lane: shipped
status: shipped
stage: review
priority: 14
depends_on: none
gate: full-delivery
track: loop-improvement
drift_key: openspec-integration/package-inventory-omits-intent-driven-testing
brief_review_status: approved
brief_review_by: "codex/gpt-6.3-astra + agy/claude-opus-5-5-high"
brief_review_at: 2026-12-30
brief_review_sha256: 93e473724d7ee1696293002c6a9adb39bfe4edcc3e4ab0db7a81c8ea508dc309
prs: "1257, 1258"
next_action: "Watch PR #1257 CI checks (f6765584, Stage 2 R1 + Neon APPROVE), merge via Refinery, archive, and brief-ship"
worktree_head: f6765584a8dfb28ab5a3f88d55976023bec236cf
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 36e76d660e8658b3b2821dd525c469023e8e636a
review_gates_required: none
receipt_sha256: none
summary: "Reconcile Wave 53 code-ahead drift across openspec-integration, delivery-preflight-automation, and contained-independent-review"
---

# Change Brief — Spec-drift reconciliation (Wave 53 code-ahead across 3 capabilities)

> Consolidates three verified Wave 53 spec-only code-ahead drifts (`wave-drift-1c9159cc81efac06171d-01mazhhg00920ghvypqb0qc2b6`, `wave-drift-71b3a2125507a84cac17-01mazhhg00wvzync29txj1vd6t`, and `wave-drift-e22bcfba320aeed1f020-01mazhhg00wzz1mwjea6sakkza`) into one clean, spec-only reconciliation change.
> Wave 53 provenance: `waves/wave-53/verification.json` (SHA-256 `fd31826aa7cbda0d39bc3e117bde7690ba1665cc2e5b5ff11aeb75210f063997`), `waves/wave-53/drift-results.json` (SHA-256 `c4ef4079f8adc765f9827f1a71b0f3204ba638a8062eabf2a2926fd33495d6c8`).

## Goal

Reconcile three independently confirmed Wave 53 code-ahead specification discrepancies on `main`—with zero code changes—so all three specs accurately document shipped, tested behavior and pass drift scans cleanly:

1. **`openspec/specs/openspec-integration/spec.md`** (`package-inventory-omits-intent-driven-testing`, lines 53/56/169): Update the `Isolated package choice` requirement and `Complete package inventory` scenario from 3 bundles / 7 skills to the shipped 4 bundles / 9 skills (adding `intent-driven-testing` with `openspec-spec-as-source` and `test-driven-development`, matching `scripts/build-distribution.mjs:25`, `.claude-plugin/marketplace.json:43`, and the security requirement already specifying 9 packages).
2. **`openspec/specs/delivery-preflight-automation/spec.md`** (`packaged-skill-script-sink-scope`, lines 126/131): Document the actual shipped `scripts/check-candidate-sinks.mjs` behavior covering both top-level repository scripts and changed `skills/**/scripts/**/*.mjs` files, including added-line detection, blocking methods (`open`, `openSync`, `writeFile`), warning-only packaged sinks and inspection failures, and the existing guarded read-only exception (verified against `tests/check-candidate.test.mjs`).
3. **`openspec/specs/contained-independent-review/spec.md`** (`managed-reviewer-quarantine-path`, line 333): Update the superseded reviewer-clone quarantine scenario to describe both shipped paths (`worker-handoff.mjs:418-424`, `docs/claude-reviewer.md:175`, `xdg-records-layout/spec.md:49`): managed cache workspaces relocate clones to `<cache>/trash/obsolete-<change>-<timestamp>-<uuid>/review-workspace`, while unmanaged workspaces retain sibling `openspec-trash/obsolete-*`, preserving private ownership, same-filesystem checks, intact rename, unique naming, and refusal of unowned changes.

## Scope

- Spec-only OpenSpec deltas targeting `openspec/specs/openspec-integration/spec.md`, `openspec/specs/delivery-preflight-automation/spec.md`, and `openspec/specs/contained-independent-review/spec.md`.
- Verify against existing read-only tests (`tests/claude-packaging.test.mjs`, `tests/check-candidate.test.mjs`, `tests/review-candidate.test.mjs`, `tests/xdg-records.test.mjs`) without modifying any code, package versions, or runtime files.

## Hard Invariants

- **Spec-only reconciliation:** Zero runtime code, script, skill, or package-version changes.
- **Keep every spec below warning headroom (`< 38,250` bytes):** All three specs currently sit at `13.6–33.6 KB`; resulting specs must stay well below `38,250` bytes.
- **Preserve all security and opt-in invariants:** Never weaken local SAST sink blocking, quarantine ownership/same-filesystem checks, or opt-in package selection rules.

## Non-Goals

- Changing `scripts/check-candidate-sinks.mjs`, `worker-handoff.mjs`, distribution manifests, or `openspec/specs/xdg-records-layout/spec.md`.

## Done Looks Like

- All three specs accurately reflect shipped code on `main`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run check:candidate -- --base origin/main --json`, and existing verification tests pass cleanly, and all three `drift_key` checks report clean on the next drift audit.
