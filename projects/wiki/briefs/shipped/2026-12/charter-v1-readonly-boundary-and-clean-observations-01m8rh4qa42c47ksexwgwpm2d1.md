---
title: Observation — Include Read-Only Sandbox Boundary in charter-v1 Approach Reviews
type: brief
project: wiki
slug: charter-v1-readonly-boundary-and-clean-observations
change_id: charter-v1-readonly-boundary-and-clean-observations-01m8rh4qa42c47ksexwgwpm2d1
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/supervisor-dispatch.md
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: abc4ec7
receipt_sha256: none
summary: "Promoted charter-v1 read-only boundary & threshold alignment to pitfalls #25 and supervisor-dispatch"
---

# Observation: Include Read-Only Sandbox Boundary in `charter-v1` Approach Reviews

## Context (Wave 2 `#133` `approach-clean-01`–`04` Telemetry)

- On `#133`, three consecutive `0`-finding `charter-v1` approach reviews failed strict receipt validation (`invalid-receipt` / `packet-proof` — `Invalid or duplicate JSON fields`) for two avoidable reasons:
  1. Omitting `"Read-only sandbox cannot execute shell commands or rehash external files"` from `charter.boundaries` caused the reviewer to emit `{"class":"packet-gap","detail":"..."}` (where `detail` is not an allowed schema field). `#132` included that boundary and passed on attempt 1.
  2. Leaving a minor brief-vs-spec measurable threshold gap (`< 250 words`) triggered a recurring `outside-charter` `Low` observation where the reviewer added extra non-schema keys (`regression: false`). Aligning the 1-line spec wording produced a clean `findings: []`, `observations: []` receipt on the very next run (`approach-clean-04`).

## Rule to Codify

- Always include `"Read-only sandbox cannot execute shell commands or rehash external files"` in `charter.boundaries` for `charter-v1` approach reviews, and align minor measurable thresholds between brief and delta spec before re-reviewing after a `packet-proof` JSON schema error.
