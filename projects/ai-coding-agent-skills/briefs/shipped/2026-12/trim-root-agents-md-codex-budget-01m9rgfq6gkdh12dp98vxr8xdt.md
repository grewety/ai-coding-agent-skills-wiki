---
title: Change Brief — Keep Root AGENTS.md Under Codex 32 KiB Instruction Budget
type: brief
project: ai-coding-agent-skills
slug: trim-root-agents-md-codex-budget
change_id: trim-root-agents-md-codex-budget-01m9rgfq6gkdh12dp98vxr8xdt
github_issue: 947
lane: shipped
status: shipped
stage: pr-open
prs: "948, 949"
worktree_head: 394cbc0511aeb74bf7589940948d6861e20da7bc
next_action: "Watching PR #948 CI & Aikido checks at 394cbc05"
gate: full-delivery
track: loop-improvement
priority: 78
depends_on: none
scope_paths: AGENTS.md, scripts/check-candidate-contracts.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs, tests/documentation.test.mjs, tests/delivery-preflight.test.mjs
scope_specs: delivery-preflight-automation
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: a072c63ee431d0e979a92454dbc63d62af0fb2f6
receipt_sha256: none
summary: "Trimmed root AGENTS.md from 34,036 B to 29,609 B (391 B under 30,000 B target, 3,159 B under Codex 32,768 B default limit) preserving all 8 HTML markers, pins, Verification, and Child DOX Index; added checkByteCaps root AGENTS.md guard (warn >= 30,720 B in headroomAlerts, fail > 32,768 B, fail closed on non-regular entries) with offline multibyte regression tests (#947, PR #948 697d72b3, Archive #949 a072c63e)."
---

# Change Brief: Keep Root `AGENTS.md` Under Codex 32 KiB Instruction Budget

Consolidates Wave 135 measured friction stub `wave-headroom-near-miss-01m9pb6000wnbf0n3t61qe5egn` (`logs/wave-recaps/ai-coding-agent-skills/wave-2026-12-13-w135.json`).

## Goal

Trim root `AGENTS.md` (currently `34,036` UTF-8 bytes) back below Codex CLI's default `32,768`-byte `project_doc_max_bytes` instruction limit (targeting `<= 30,000` bytes with comfortable headroom) without losing any active policy markers or hard invariants, and add an automated byte-cap check in `scripts/check-candidate.mjs` so Codex Drivers never silently truncate `## Verification` and `## Child DOX Index` again.

## Problem Statement

During Wave 135 (`codex exec` on PR `#942`), Codex CLI `0.177.3` emitted:
`warning: Loaded only 32768 of 34036 bytes from AGENTS.md in environment local under the 32768-byte project instruction budget.`
Because `## Verification` and `## Child DOX Index` sit at the bottom of `AGENTS.md`, the last `1,268` bytes of root instructions are silently dropped on every Codex Driver turn unless operators override `project_doc_max_bytes`.

## Scope

1. **Deduplicate & tighten root `AGENTS.md` (`<= 30,000` UTF-8 bytes):**
   - Preserve every HTML policy marker (`openspec-delivery-mode`, `openspec-proposal`, `openspec-low-touch`, `openspec-reviewer`, `openspec-review-proof`, `openspec-review-protocol`, `openspec-intent-adr`, `openspec-mechanical-companions`), all active version pins, all hard invariants, `## Verification`, and `## Child DOX Index` verbatim or semantically identical.
   - Move redundant prose that duplicates detailed child contracts (`skills/*/AGENTS.md`, `docs/*.md`) into crisp 1-line pointers to the owning contract document.
2. **Automated `AGENTS.md` byte-cap guard (`scripts/check-candidate.mjs`):**
   - Add a `byte_caps` / headroom check enforcing root `AGENTS.md <= 32,768` UTF-8 bytes (fail) and warning at `<= 30,720` UTF-8 bytes (`93.75%`), matching existing `README.md` (`<= 16,000 B`) and `SKILL.md` cap reporting.
3. **Spec & regression tests:**
   - Update `openspec/specs/delivery-preflight-automation/spec.md` and add offline deterministic unit tests in `tests/delivery-preflight.test.mjs` and `tests/documentation.test.mjs` verifying root `AGENTS.md <= 32,768 B` and fail-closed rejection when exceeded.

## Hard Invariants

- Preserve 100% of root `AGENTS.md` HTML control markers, version pins, verification commands, and Child DOX Index links; zero weakened governance or security rules.
- Keep `tests/documentation.test.mjs` and `tests/delivery-preflight.test.mjs` 100% offline and deterministic.

## Non-Goals

- Changing skill package logic, versions, or `openspec-delivery` custody behavior.
- Increasing Codex host `project_doc_max_bytes` as a workaround for an unbounded root `AGENTS.md`.

## Done Looks Like

- Root `AGENTS.md` is `<= 30,000` UTF-8 bytes with all markers, verification instructions, and Child DOX Index intact (zero Codex truncation warnings).
- `scripts/check-candidate.mjs` enforces the `32,768`-byte ceiling on root `AGENTS.md` with regression test coverage.
- `node --test tests/delivery-preflight.test.mjs tests/documentation.test.mjs`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `node scripts/check-candidate.mjs --base origin/main --json` pass with zero `headroomAlerts`.
