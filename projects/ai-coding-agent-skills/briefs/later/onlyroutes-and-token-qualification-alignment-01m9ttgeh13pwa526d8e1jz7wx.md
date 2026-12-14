---
title: Change Brief — Align AGENTS.md Windsurf legacy-artifacts and Claude tokenQualification
type: brief
project: ai-coding-agent-skills
slug: onlyroutes-and-token-qualification-alignment
change_id: onlyroutes-and-token-qualification-alignment-01m9ttgeh13pwa526d8e1jz7wx
github_issue: null
lane: later
status: observation
gate: human-required
track: loop-improvement
updated: 2026-12-14
---

# Change Brief: Align AGENTS.md Windsurf legacy-artifacts and Claude tokenQualification

Wave `wave-2026-12-14-w144` surfaced two governance/host-qualification observations requiring an explicit Operator decision before promotion:

1. **Windsurf `legacy-artifacts` Driver stop (`AGENTS.md` line 89 vs `docs/delivery-operations.md` lines 146-153):** Codex Driver stopped in Step A on `openspec update --dry-run --json` returning `asks: true` (`notes: [{ code: "legacy-artifacts" }]`, `changes: []`, `failures: []`, no global edits, solely from committed `.windsurf/workflows/openspec-{delivery,next}.md` routes), requiring Decision Card A (`A1`). `docs/delivery-operations.md` documents the `onlyRoutes` exception for read-only readiness probes, whereas `AGENTS.md` line 89 mandates stopping on `asks: true` for Drivers.
2. **Claude `2.1.346` `tokenQualification` under `budget.mode: "tokens"`:** Root `AGENTS.md` line 5 specifies `budget.schemaVersion: 2` (`mode: "tokens"`), while `claude.exe` on this host updated from `2.1.337` to `2.1.346` without an independent `tokenQualification` record matching `executableSha256`, blocking `review-candidate.mjs --mode approach` and requiring the Supervisor `scripts/run-readonly-review.mjs --host-auth` split.

Evidence: `waves/wave-2026-12-14-w144-verification.json` (SHA-256 `f3092785854f65c60fa30441f54c18e50a7fc37cbc83f6ca02b7e832f16af5c9`), `waves/wave-2026-12-14-w144-friction.json` (SHA-256 `0a8396dcbe67078f6c465db3276a9a61f157487ffd822081201a07a19f5c1da6`).

## Goal

Decide with the Operator whether (a) `AGENTS.md` line 89 / `openspec-delivery` should admit the verified `onlyRoutes` sole `legacy-artifacts` check (keeping routes intact without `--force`), and (b) to provision an independent `tokenQualification` for `claude 2.1.346` or formalize `run-readonly-review.mjs --host-auth` as the Supervisor-owned path.

## Scope

- Operator governance decision on `AGENTS.md` line 89 (`onlyRoutes` exception vs mandatory stop) and `tokenQualification` vs `run-readonly-review.mjs`.

## Hard Invariants

- Never auto-pass `openspec update --force`, never delete committed `.windsurf/workflows/openspec-*.md` routes, and never forge `tokenQualification` proofs.

## Non-Goals

- Unapproved modification of `AGENTS.md` governance gates or self-signed qualification records.

## Done Looks Like

- Operator decides the preferred path; if approved, concrete implementation briefs are promoted to `next/`.
