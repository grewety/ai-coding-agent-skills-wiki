---
title: Observation — Scope serial V8 coverage-parity runs to test-suite refactors only
type: brief
project: wiki
slug: scope-v8-coverage-gate-to-test-refactors
change_id: scope-v8-coverage-gate-to-test-refactors-01m8pr29fsy6paqg17gmkdkz3j
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 0e8e9ce
receipt_sha256: none
summary: Promoted Pitfall 17 scoping full-suite V8 coverage parity to test-suite refactors
---

# Observation: Scope Serial V8 Coverage-Parity Runs to Test-Suite Refactors Only

## What Happened

During `#114` (`[[autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c]]`), the Supervisor's Phase 2 instruction file carried over `#110`'s baseline-to-candidate V8 coverage-parity check. Although target-repo `AGENTS.md` scopes aggregate V8 coverage parity specifically to *equivalent test refactoring*, running three `~7.5m` V8 coverage runs consumed `~22m` of the 30-minute continuation window and caused a spurious `0.011%` serial-vs.-20-shard branch comparison stop even after all 6 `Goal Contract` gates passed.

## Suggested Rule

Include full-suite V8 coverage-parity runs in Driver instructions **only** when the frozen `Goal Contract` explicitly governs equivalent test-suite refactoring (`AGENTS.md` Verification). Standard feature/custody changes run the 6 `Goal Contract` gates (`~25s` parallel `npm test`).
