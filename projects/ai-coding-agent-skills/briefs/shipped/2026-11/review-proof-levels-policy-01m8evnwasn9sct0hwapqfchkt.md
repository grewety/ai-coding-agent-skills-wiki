---
title: Change Brief — Configurable Review Proof Levels (Level 1 Receipt-Only vs. Level 2 Whole-File Read Proof)
type: brief
project: ai-coding-agent-skills
slug: review-proof-levels-policy
change_id: review-proof-levels-policy-01m8evnwasn9sct0hwapqfchkt
github_issue: 89
prs: "90, 91"
lane: shipped
status: shipped
shipped_date: 2026-11-28
updated: 2026-11-28
shipped_commit: c10677904bbfefd2cb9426a47e345fd905bb942a
receipt_sha256: 8b24d696fbcf9fbcdd73de735d2fe9e1faf92df753fb447dc31a651347c474be
summary: Configurable Level 1/Level 2 Direct-CLI review proof levels, host-auth HOME pass-through, and --probe pre-flight
---

# Change Brief: Configurable Review Proof Levels (Level 1 vs. Level 2)

## Goal
Allow each project’s operator to explicitly choose between **two clearly documented Independent Review Proof Levels** so non-Claude Direct-CLI reviewers (`grok`, `codex`, `pi`, `opencode`, `kilo`, `agy`) can be used as full drop-in reviewers through `openspec-delivery` and `finish` when the operator selects Level 1—while preserving Level 2 (`claude` whole-file `Read` proof) for projects that require strict per-file read verification.

## Scope
1. **Two Explicit Review Proof Levels (Policy Option):**
   - **Level 1 (`receipt-only`):** Accepts a verified `BEGIN_REVIEW_RECEIPT` / `END_REVIEW_RECEIPT` verdict bound to the exact candidate/plan SHA, fresh session, untouched-worktree integrity check, and settled process tree. Works with **all supported Direct-CLI reviewers** (`claude`, `codex`, `grok`, `pi`, `opencode`, `kilo`, `agy`).
   - **Level 2 (`whole-file-read`, strict):** Requires everything in Level 1 **plus** paired structured whole-file `Read` call-and-response byte proofs matching every assigned file in the export (currently supported by `claude`).
2. **Explicit Operator Policy Selection (No Silent Downgrade):**
   - Add a clear project-level policy marker/option (e.g., in `AGENTS.md` / integrated parent policy and/or `host.json` alignment) so the operator explicitly selects Level 1 or Level 2 for their project.
   - Retain fail-closed behavior: a project configured for Level 2 refuses receipt-only verdicts; a project configured for Level 1 explicitly records `proofLevel: "receipt-only"` in review status, finish readiness, and `evidence/receipt.json` so audit trails remain 100% transparent.
3. **Plain-Language Operator Documentation:**
   - Document Level 1 vs. Level 2 clearly in `docs/claude-reviewer.md`, `docs/configurable-backends.md`, `docs/openspec-review-configuration.md`, `docs/openspec-workflow.md`, and `README.md`—explaining the exact trade-off (broad client/model choice & lower cost vs. mathematical whole-file `Read` proof) and how to configure each level.
4. **Fix Host-Auth `HOME` Pass-Through & Actionable `invalid-native-output` Diagnostics:**
   - Pass `HOME` (or the host-auth profile dir) for normal host-auth clients (`claude`, `codex`, `pi`) as documented in `docs/claude-reviewer.md`, so Claude OAuth subscription logins work without requiring `ANTHROPIC_API_KEY` in the shell environment.
   - Emit a fixed-enum, secret-free diagnostic reason code (e.g., `startup-inventory-mismatch`, `host-path-redaction`, `coverage-mismatch`, `stream-schema-mismatch`) in `launch.json` / `stderr.log` when `sanitizeNative` rejects output as `invalid-native-output`, so reviewer CLI upgrades fail diagnosably without leaking raw stdout.
   - Add an opt-in low-cost pre-flight probe (`--probe` / tiny single-file smoke check) so incompatible reviewer CLI upgrades are caught in seconds (~`$0.01`) instead of burning a full `$2.50` multi-minute review.
   - Strengthen `reviewPrompt` (`review-admission.mjs`) so Direct-CLI `framedOnly` prompts explicitly instruct the reviewer to emit zero prose preamble/epilogue outside `BEGIN_REVIEW_RECEIPT` … `END_REVIEW_RECEIPT` (and/or surface `invalid-receipt` reason detail).
   - *(Note: Claude `2.1.330+` built-in plugin acceptance, fixed-enum `diagnosticReason`/`diagnosticDetail`, and `ui_*`/`turn_*` advisory stripping already shipped in hotfix PRs `#78`–`#82`; Level 1 `receipt-only` eliminates the single-client bootstrap SPOF.)*
5. **Tests & Packaging:**
   - Add positive and negative tests proving Level 1 admission (e.g. `grok`/`codex`/`agy` receipt-only passes `finish-readiness` when Level 1 is selected), Level 2 enforcement (receipt-only rejected when Level 2 is selected), zero silent downgrade, and exact `receipt.json` provenance.
   - Bump affected skill and Claude marketplace plugin versions (`autonomous-implementation-review`, `openspec-delivery`, `openspec-development`, `autonomous-orchestration`).

## Hard Invariants
- **No silent downgrade:** Level 1 is used only when explicitly selected by the operator’s verified project policy.
- **Exact-SHA & untouched-worktree integrity preserved at both levels:** Fresh session, exact candidate/plan digest, untouched-worktree check, wall-clock process-tree settlement, and strict receipt framing remain mandatory in both Level 1 and Level 2.
- **Archive immutability:** `openspec/changes/archive/` and frozen earlier changes remain untouched.

## Non-Goals
- Removing Level 2 (`whole-file-read`) support for `claude`.
- Pretending receipt-only clients emitted whole-file `Read` byte proofs (audit records always state the exact proof level achieved).

## Done Looks Like
- An operator can configure `grok` (or `codex`, `pi`, `opencode`, `kilo`, `agy`) under Level 1 and complete `propose → execute → finish` cleanly, OR select Level 2 (`claude`) for strict whole-file `Read` proof.
- All 5 gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `validate:openspec --require-issue`, `git diff --check`) and independent review pass.
