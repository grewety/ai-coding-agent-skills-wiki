---
title: Change Brief — Vault drift audit review follow-ups
type: brief
project: wiki
slug: vault-drift-audit-review-followups
change_id: vault-drift-audit-review-followups-01m9nxr6s1ceqa98pnpk0dc76f
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W123-W fixing vault drift-audit review findings
priority: 90
depends_on: none
scope_paths: scripts/wiki-wave-recap.mjs, scripts/wiki.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 0ec8dbb3c1ccc2afa4011765f5ddce283105590c
receipt_sha256: none
summary: "Vault drift-audit review follow-ups: spec-ahead citations, deterministic fail-closed summary hygiene shared with the product rule, summaries in promoted Later briefs, negative-path tests"
---

# Change Brief: Vault drift audit review follow-ups

## Goal

Apply the same fixes as the product brief [[drift-audit-review-followups-01m9nxr6p9ac5ywnz8js14s7tt]] to the vault's forked `wave-recap` runtime. They answer the low findings from the review of `828eac2`. Operator directive, 2026-12-12: "fix all the findings".

## Findings to fix

1. Promoted Later briefs omit the finding `summary`. Include it after a hygiene check.
2. The reviewer `summary` reaches the recap JSON unscreened. Apply the same hygiene rule as the product change, so both runtimes behave the same.
3. A record with `shipped_change_ids` activates the audit implicitly. Document this in `wave-recap --help`.
4. Add a test for fail-closed `--write-briefs` when a Now/Next/Later brief is malformed, plus negative tests for invalid finding types, missing citations and out-of-range citation lines.

## Hard Invariants

- Recap output is byte-identical when no drift input is present.
- Session rotation and other vault-only features are untouched.
- `node --test scripts/wiki.test.mjs` and `node scripts/wiki-check.mjs` pass.

## Done Looks Like

- Every finding above is fixed with a test or doc change. Wiki CI passes on Linux, macOS and Windows.
