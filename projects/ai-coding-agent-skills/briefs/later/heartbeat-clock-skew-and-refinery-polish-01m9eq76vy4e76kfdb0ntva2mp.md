---
title: Change Brief — Heartbeat Clock-Skew Parity and Refinery Abandon Guard Polish
type: brief
project: ai-coding-agent-skills
slug: heartbeat-clock-skew-and-refinery-polish
change_id: heartbeat-clock-skew-and-refinery-polish-01m9eq76vy4e76kfdb0ntva2mp
github_issue: null
lane: later
status: brief
priority: 30
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-10
---

# Change Brief: Heartbeat Clock-Skew Parity and Refinery Abandon Guard Polish

## Goal

Close the small non-blocking R2 follow-ups surfaced by independent Claude Opus 5.5 reviews during Waves 53 and 54:

1. **Observation clock-skew parity (`wiki-heartbeat.mjs`):** Apply the same 60-second `clockSkew` tolerance used by `wiki-portfolio.mjs` budget/circuit ledgers inside `readObservationEvidence` so slight cross-host clock drift (`<= 60s`) does not falsely mark `portfolio-<project>-signals.json` as `corrupt-state`, while still rejecting timestamps beyond `Date.now() + 60s`.
2. **Refinery abandon guard & merge-admission freshness (`wave-train.mjs`):** Add an optional operator-identity / post-merge guard on `refinery abandon --force` and use `merge_admitted_at` for the post-check-merge re-rebase freshness check.

## Scope

1. Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs` (`readObservationEvidence`) to reuse the shared 60s `clockSkew` tolerance and add offline unit coverage in `tests/delivery-operations.test.mjs`.
2. Update `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs` with the `refinery abandon --force` guard and `merge_admitted_at` freshness check, plus unit tests in `tests/delivery-operations-supervisor.test.mjs`.

## Hard Invariants

- Fail closed on timestamps beyond the 60s `clockSkew` tolerance and on corrupt private JSON.
- Preserve backward compatibility with existing `heartbeat`, `portfolio-digest`, and `refinery` CLI schemas and zero headroom alerts in `check-candidate.mjs`.

## Non-Goals

- Changing heartbeat action semantics, ROI floor defaults, or Refinery lock custody semantics.

## Done Looks Like

- `readObservationEvidence` accepts `<= 60s` clock skew and rejects `> 60s` future timestamps with deterministic tests.
- `refinery abandon --force` and post-merge freshness checks pass deterministic tests with zero headroom warnings.
