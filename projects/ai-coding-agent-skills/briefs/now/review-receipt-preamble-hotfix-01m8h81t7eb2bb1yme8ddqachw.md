---
title: Fix Direct-CLI receipt preamble rejection regression
type: brief
project: ai-coding-agent-skills
slug: review-receipt-preamble-hotfix
change_id: review-receipt-preamble-hotfix-01m8h81t7eb2bb1yme8ddqachw
github_issue: 93
lane: now
status: in-progress
stage: ready-for-finish
worktree_head: 3cac10220e55cee699ab5585207c01328d72b9cb
next_action: Operator finish publication authority for #93 (3cac1022) + install:local --update to unblock #92
updated: 2026-11-28
---

# Change Brief: Fix Direct-CLI Receipt Preamble Rejection Regression

## Goal

Fix the `#89` (`c106779`) regression in `review-admission.mjs:72` where Direct-CLI receipt parsing rejects any prose preamble before `BEGIN_REVIEW_RECEIPT` (`lines[0] === beginReceipt`), causing ~20–30% per-packet false rejections on both `claude-sonnet-4-6` and `claude-opus-4-6` after 25–30 `Read` turns (~75% failure rate on 5-packet runs).

## Scope

1. **Relax Direct-CLI preamble rejection in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-admission.mjs`:**
   - Keep strict unique `[BEGIN_REVIEW_RECEIPT, END_REVIEW_RECEIPT]` marker enforcement, exact 5-line block ending at the final line with nothing after `END_REVIEW_RECEIPT`, no `Verdict:` lines outside the block, and full JSON/binding/whole-file-read verification.
   - Allow normal prose analysis before `BEGIN_REVIEW_RECEIPT` (matching pre-`#89` end-of-message framing) instead of failing on `lines[0] !== beginReceipt`.
2. **Keep the hotfix strictly 1-packet:**
   - Update affected tests (`tests/review-direct.test.mjs`, `tests/review-candidate.test.mjs`, version pins) and bump only the `autonomous-implementation-review` / `autonomous-orchestration` package version & docs.
   - Do not expand scope or touch `openspec/specs/openspec-integration/spec.md`.

## Hard Invariants

- Never weaken unique marker checks, trailing-content rejection, `Verdict:` outside-block rejection, exact JSON schema/duplicate-key rejection, or whole-file `Read` verification.
- Unmodified Hermes `skills-guard-v16` negative controls pass with zero new findings vs `main`.

## Done Looks Like

- A Direct-CLI review response with normal prose before `BEGIN_REVIEW_RECEIPT` and a valid 5-line block at the end is accepted; duplicate markers, trailing text after `END_REVIEW_RECEIPT`, or `Verdict:` outside the block remain rejected.
- Ships cleanly in 1 review packet, syncs locally (`install:local --update`), and immediately unblocks `#92` (`delivery-speed-and-receipt-only-optin-01m8gvt1gk1tz8v96qytqztz0z`).
