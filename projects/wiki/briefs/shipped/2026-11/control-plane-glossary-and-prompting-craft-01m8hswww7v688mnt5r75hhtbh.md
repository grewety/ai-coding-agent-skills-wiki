---
title: Observation — Control-Plane Glossary, Rejected-Concepts KB, and Prompting Craft
type: brief
project: wiki
slug: control-plane-glossary-and-prompting-craft
change_id: control-plane-glossary-and-prompting-craft-01m8hswww7v688mnt5r75hhtbh
github_issue: null
lane: shipped
status: shipped
stage: verified
next_action: Commit glossary, out-of-scope KB, and prompting/dispatch craft changes and run brief-ship (optional push)
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: ecfec3a
receipt_sha256: none
summary: "Added GLOSSARY.md, decisions/out-of-scope/, 3-part ADR gate, Decision Card Danger/naming rules, and prompting/dispatch craft"
---

# Observation: Control-Plane Glossary, Rejected-Concepts KB, and Prompting Craft

## Goal

Tighten control-plane vocabulary, Decision Card clarity, brief-writing discipline, and Supervisor escalation rules using lightweight documentation patterns without adding process bloat.

## Origin

Distilled from [[references/ecosystem-inspiration-analysis]] (`mattpocock/skills` and `OthmanAdi/planning-with-files`). Promote to `next` only after an operator decision.

## Proposed Scope (When Promoted)

1. **`GLOSSARY.md` (`_Avoid_` synonyms) & `decisions/out-of-scope/`:** Lock canonical terms (*Supervisor*, *Driver*, *Brief*, *Lane*, *Decision Card*, *Freeze*, *Closeout*, *Receipt*, *Observation*), record settled architectural "no"s so they are not re-litigated, and apply the 3-part ADR gate (*hard to reverse + surprising without context + real trade-off*) to `decisions/`.
2. **Decision Card upgrades in [[_meta/voice]]:** Add a 1-line **Merge/Change Danger** tag (`Door: two-way | one-way`, `Blast radius`) on Finish/high-stakes cards, and enforce **"Refer by name, never bare ID"** (`<title> (#92)`).
3. **Prompting & dispatch craft:** Add pre-propose **Frontier Grilling** (`➡️` defaults), optional **Target Test Seam(s)**, behavioral durability (avoid volatile line numbers), and the **5-step Phase-Boundary tree** to [[concepts/operator-prompting-guide]]; add a **3-Strike Diagnostic Rule** and **untrusted external data boundary** to [[runbooks/supervisor-dispatch]]; periodically audit [[runbooks/pitfalls]] to promote mechanical pitfalls into `scripts/wiki-check.mjs`.
