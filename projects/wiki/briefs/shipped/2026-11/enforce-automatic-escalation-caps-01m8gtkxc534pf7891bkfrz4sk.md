---
title: Observation — Enforce standing automatic caps without over-escalating diagnostics
type: brief
project: wiki
slug: enforce-automatic-escalation-caps
change_id: enforce-automatic-escalation-caps-01m8gtkxc534pf7891bkfrz4sk
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: 2ec85b6
receipt_sha256: none
summary: "Promoted standing automatic diagnostic/review cap enforcement (aligned with PROJECT.md) into runbooks/pitfalls.md (#12)"
---

# Observation: Enforce Standing Automatic Caps Without Over-Escalating Diagnostics

## Goal

Ensure Supervisor sessions consistently handle routine local diagnostics (`<= $0.25` probes) and bounded Direct-CLI review retries (within the standing `$5.00` cap) internally instead of interrupting the operator with numbered Decision Cards.

## Origin

Migrated from the retired `projects/wiki/corrections.md` inbox (2026-11-27 observation). Promote to `next` or a `runbooks/pitfalls.md` entry only after an operator decision.
