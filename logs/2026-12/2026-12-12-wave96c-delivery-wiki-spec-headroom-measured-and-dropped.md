---
title: Wave 96C Measured Drop — Relieve delivery-wiki Spec Byte Headroom
type: log-entry
date: 2026-12-12
project: ai-coding-agent-skills
summary: "Measured openspec/specs/delivery-wiki/spec.md (33,013 / 36,000 B, +2,987 B headroom, 0 headroomAlerts) as already compressed to telegraphic shorthand across all 43 requirements; legal prose tightening saved only 220 B (32,793 B) while < 31,500 B proved infeasible without violating openspec_metadata Scenario list bullets or dropping normative obligations. Closed Issue #737 not planned and retired worktree cleanly."
---

# Wave 96C Measured Drop — Relieve `delivery-wiki` Spec Byte Headroom

- **Dropped brief ID:** `delivery-wiki-spec-headroom-relief-01m9kneqw7m00swpbfv94b1rjx` (Issue #737 closed `not planned`, no PR opened, worktree & branch retired cleanly).
- **Measured baseline:** `openspec/specs/delivery-wiki/spec.md` sits at `33,013 / 36,000 B` (`91.7%`, `+2,987 B` headroom, `0` `headroomAlerts` in `check-candidate`). Unlike `openspec/specs/openspec-integration/spec.md` prior to Wave 94, all 43 requirements in `delivery-wiki/spec.md` are already written in compact telegraphic shorthand.
- **Measured Driver passes:**
  - Pass 1 (`gpt-6.2-sol medium`, `13m54s`): tightening verbose blocks while preserving `- WHEN` / `- THEN` scenario bullets and 100% of normative clauses projected `32,793 B` (`-220 B`, still `1,294 B` above the `< 31,500 B` brief invariant).
  - Pass 2 (`gpt-6.2-sol low`, incremental top-15+ requirement batches): even after stripping `- ` scenario list bullets (which failed `openspec_metadata` `Scenario list bullets`: `WHEN scenario line must use a '- ' list bullet and an unsuffixed keyword`), projected size only reached `32,104 B` (`-909 B`, still `605 B` above `< 31,500 B`).
- **Conclusion:** Because `delivery-wiki/spec.md` already has `+2,987 B` of headroom (`0` `headroomAlerts`) and is already telegraphic, forcing `< 31,500 B` cannot be achieved cleanly without either weakening normative obligations or violating OpenSpec metadata rules. Dropped cleanly rather than weakening the brief's invariant or shipping degraded spec prose; future wave planners must inspect actual prose density (not just raw byte %) before minting spec-headroom relief briefs.
