---
title: Change Brief — Drift audit review follow-ups
type: brief
project: ai-coding-agent-skills
slug: drift-audit-review-followups
change_id: drift-audit-review-followups-01m9nxr6p9ac5ywnz8js14s7tt
github_issue: 881
lane: shipped
status: shipped
stage: implementing
prs: "883, 884"
next_action: Driver W123-B running propose -> finish-ready
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, docs/delivery-operations.md, tests/delivery-operations-supervisor.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 2bfa37c61c397a2b9463e011d4f175084de95ef1
receipt_sha256: none
summary: "Drift-audit follow-ups: spec-ahead citations, deterministic fail-closed summary hygiene shared with the vault, quoted summaries in Later briefs, implicit activation docs, malformed-brief diagnostics, negative-path tests"
---

# Change Brief: Drift audit review follow-ups

## Goal

Fix every concrete low finding from the independent reviews of #875 (wave-closeout drift audit) and of its vault port. Operator directive, 2026-12-12: "fix all the findings".

## Findings to fix

1. **Spec-ahead citations.** For a `spec-ahead` finding (a requirement with no implementation), document how to cite the missing-implementation side: cite the file or module where the behavior is expected to live. Document this in `release-train-supervisor/references/self-improvement-loop.md`, and accept it in validation.
2. **Summary hygiene.** The reviewer-written finding `summary` is stored verbatim in the recap JSON. Reject or redact absolute paths, home directories and user names before writing it, reusing the vault hygiene rules (fail closed with a clear error, or redact deterministically; pick one and test it).
3. **Summary in promoted briefs.** Promoted Later briefs omit the finding `summary`. Include the hygiene-checked summary in the brief body.
4. **Implicit activation.** A wave record that contains `shipped_change_ids` turns on the drift audit without a flag. Document that behavior in `wave-recap --help` and `docs/delivery-operations.md`.
5. **Negative-path tests:**
   - invalid finding type or key
   - missing spec-side or implementation-side citation
   - citation line past end of file
   - short response array
   - invalid or ambiguous shipped `scope_specs`
   - unverified product binding
   - fail-closed `--write-briefs` when a Now/Next/Later brief is malformed

## Hard Invariants

- Read-only on the product repository during the audit.
- Existing `wave-recap` output is unchanged when no drift input is present.
- Zero findings means zero briefs.
- Public-repo hygiene.

## Non-Goals

- Editing archived changes (the #875 `design.md` digest wording stays as archived).

## Done Looks Like

- Every finding above is fixed with a test or doc change. Supervisor tests and `check-candidate` pass with 0 new headroomAlerts.
