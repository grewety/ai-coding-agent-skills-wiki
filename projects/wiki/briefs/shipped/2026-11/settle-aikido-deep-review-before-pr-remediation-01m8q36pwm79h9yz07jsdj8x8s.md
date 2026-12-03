---
title: Observation — Settle Aikido Deep Review to COMPLETED Before Batching PR Remediation
type: brief
project: wiki
slug: settle-aikido-deep-review-before-pr-remediation
change_id: settle-aikido-deep-review-before-pr-remediation-01m8q36pwm79h9yz07jsdj8x8s
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/supervisor-dispatch.md
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 48a89aa
receipt_sha256: none
summary: "Promoted pr-watch --settle-all Deep Review settlement rule into pitfalls #22 and supervisor-dispatch"
---

# Observation: Settle `Aikido Security: Deep Review` to `COMPLETED` Before Batching PR Remediation

## Context (`#118` PR `#122` Telemetry)

`Aikido Security: Deep Review` streams inline PR review comments incrementally over its ~5-minute run before transitioning the check-run `status` from `IN_PROGRESS` to `COMPLETED`. On PR `#122`, the Driver observed the first `2` review threads at ~`+2m30s` and stopped early while `Deep Review` was still `IN_PROGRESS`; waiting an extra `90s` for `Deep Review` to reach `COMPLETED` revealed `3` additional comments (`5` total), allowing all `5` genuine fixes to be batched into a single remediation commit, single candidate review, and single CI/Aikido rerun instead of two serial PR pushes.

## Rule to Codify

- Neither Driver nor Supervisor should stop or dispatch a PR remediation batch while `Aikido Security: Deep Review` (or any other PR review check) is still `IN_PROGRESS`. Always run `delegated-delivery.mjs pr-watch --settle-all` until every check reaches `COMPLETED` before reading GraphQL `reviewThreads`.
