---
title: Observation — Align delivery-operations skill templates with Dataview vault model
type: brief
project: wiki
slug: align-skill-templates-with-dataview-model
change_id: align-skill-templates-with-dataview-model-01m8gtkxa8dghd2zwcnxqyv1r0
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: 9d523aa
receipt_sha256: none
summary: Promoted to ai-coding-agent-skills/briefs/later as delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3 (bundled with driver-handover.json template contract)
---

# Observation: Align `delivery-operations` Skill Templates with Dataview Vault Model

## Goal

Update the `delivery-operations` skill templates (`release-train-supervisor` and `wiki-delivery-sync`) so they no longer prescribe a live narrative in `hot.md` or separate `STATE.md`/`SHIPPED.md`/`corrections.md` files, and instead align with the directory-based Dataview vault model (`briefs/{now,next,later,parked,shipped/YYYY-MM}/<change_id>.md`).

## Origin

Migrated from the retired `projects/wiki/corrections.md` inbox (2026-11-27 observation: the `#77` skill templates still kept a live narrative in `hot.md`). Promote to `next` only after an operator decision.
