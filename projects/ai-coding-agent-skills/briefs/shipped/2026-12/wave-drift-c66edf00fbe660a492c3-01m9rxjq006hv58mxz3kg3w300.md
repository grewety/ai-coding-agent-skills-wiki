---
title: Spec drift — external-contribution-intake/wiki-check-reverify-decision-proof
type: brief
project: ai-coding-agent-skills
slug: wave-drift-c66edf00fbe660a492c3
change_id: wave-drift-c66edf00fbe660a492c3-01m9rxjq006hv58mxz3kg3w300
github_issue: 966
lane: shipped
status: shipped
stage: pr-open
gate: full-delivery
track: loop-improvement
depends_on: none
prs: "967, 968"
worktree_head: 0d005ce419ec0089958ddfcb8db55137b459bb7b
next_action: "Ship brief after PR #967 and PR #968 merged (#966)"
updated: 2026-12-14
drift_key: external-contribution-intake/wiki-check-reverify-decision-proof
scope_specs: external-contribution-intake
shipped_date: 2026-12-14
shipped_commit: 0d005ce419ec0089958ddfcb8db55137b459bb7b
receipt_sha256: none
summary: "Offline wiki-check proof reverification for retained intake decisions (#966, PRs #967 and #968)."
---

# Spec drift — external-contribution-intake/wiki-check-reverify-decision-proof

Verify spec-ahead in external-contribution-intake (`wiki-check-reverify-decision-proof`). Evidence in `openspec/specs/external-contribution-intake/spec.md` (lines 306-340) vs `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs` (lines 542-572).

> wiki-check inspectLocalIntake only performs structural shape checks on retained decision records instead of calling admissionTuple/readAdmission/verifyDecision to reverify proofs (including offline ed25519 signatures) against current policy and latest revision.

Wave wave-2026-12-14-w141 recorded 1 event(s).
Verification record: waves/wave-2026-12-14-w141-verification.json (SHA-256 152415e238f440f8d758a55eda54f89c2ea10089b0ac86127402451bbe939c45)
Drift findings: waves/wave-2026-12-14-w141-drift-findings.json (SHA-256 2f4cd3b78c3bff04002f1b9e1d5c37a01e0d8707e36014f11f5d9c6c25c6ac76)

## Scope

Evidence verified at `dc3ffc7e` across `openspec/specs/external-contribution-intake/spec.md` (lines 306-340), `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs` (`inspectLocalIntake`, lines 542-572), and `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs` (`admissionTuple`, `verifyDecision`, and `readAdmission`, lines 684-788).

Close the `wiki-check` proof-verification gap without breaking local offline checks when no retained decision record or local intake store exists:
- Update `inspectLocalIntake` in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs` so that when local intake (`recordsRoot/intake` and `configRoot/intake-runtime.json`) and a retained decision record (`approved` or `revoked`) exist for an intake brief, `wiki-check` builds `admissionTuple` and reverifies the retained decision payload and method-specific `proof` (`ed25519` offline signature, `decision-gate-bridge` gateway ledger signature/pairings, and `github-approver` with fail-closed offline handling per `openspec/specs/external-contribution-intake/spec.md` lines 321-325) against current trusted policy, operator config, canonical payload, and latest revision via shared helpers in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs`.
- Reject tampered/forged retained decision records, revoked-but-forged records, policy/operator key drift, or unavailable verification per `openspec/specs/external-contribution-intake/spec.md` lines 336-340 ("Same-user forgery").
- Add focused regression tests in `tests/` (such as `tests/wiki-check.test.mjs`) covering forged `ed25519` proof/signature, tampered payload/digest mismatch, policy/operator drift, `decision-gate-bridge` forgery, and offline `github-approver` fail-closed behavior under `wiki-check`.
- Reuse existing `wave-drift-c66edf00fbe660a492c3-01m9rxjq006hv58mxz3kg3w300` as the OpenSpec `change_id` unchanged.

## Hard Invariants

- Preserve `openspec/specs/external-contribution-intake/spec.md` (lines 306-340) without relaxing offline fail-closed guarantees (`github-approver` / `github-issue-<n>`) or weakening `ed25519` / `decision-gate-bridge` signature verification.
- Keep `wiki-check` green on repos with no local `$RECORDS_ROOT/intake` runtime binding, and keep all `check-candidate` file/skill byte budgets within warning/hard headroom caps.
- Preserve all applicable approvals, independent review, CI and security gates.
