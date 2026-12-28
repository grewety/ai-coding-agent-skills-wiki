---
title: Change Brief — Annotated diff-line review grounding, V0 rubric, and repo-local review specialization
type: brief
project: ai-coding-agent-skills
slug: annotated-diff-review-grounding-and-rubric
change_id: annotated-diff-review-grounding-and-rubric-01maye6m0ncn6q6q7h6a21w3cc
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1149
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/, tests/review-annotated-diff.mjs, tests/review-candidate.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 95
depends_on: none
prs: "1153, 1157"
next_action: none
worktree_head: 58159e461e2dec0678dc47bb4cca19d331bc02db
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 135c3679d7028f6452d643bcf2c9866f54e81daf
review_gates_required: none
receipt_sha256: none
summary: Added [OLD:n]/[NEW:n]/[OLD:n,NEW:m] annotated diff grounding with deterministic line-anchor verification, V0/comment/test review rubric, and fail-closed repo-local review specialization to autonomous-implementation-review 0.40.0 in autonomous-orchestration 1.30.0 (PR 1153, 1157)
---

# Change Brief: Annotated diff-line review grounding, V0 rubric, and repo-local review specialization

## Goal

Upgrade `autonomous-implementation-review` with three high-signal review-quality improvements from [[warp-evaluation]]:
1. **Exact annotated diff-line grounding (`[OLD:n]`, `[NEW:n]`, `[OLD:n,NEW:m]`):** Render sealed review packets with line-annotated diffs so reviewers cite verified line anchors instead of inferring line numbers from prose or raw files.
2. **Explicit comment, test, and V0-polish review rubric:** Elevate "why-only comments" and "non-redundant behavioral tests" as first-class review criteria while instructing reviewers not to block V0/initial vertical slices on optional polish absent correctness, security, or data-loss risk.
3. **Repo-local review companion specialization hook (`review-local`):** Let target repositories supply a thin repo-local companion skill/profile (via `specializes: autonomous-implementation-review`) for repo-specific testing/comment/logging conventions while locking the base verdict schema, severity labels, evidence rules, and sealed-packet safety invariants.

## Problem Context (Sanitized)

- Independent Direct-CLI reviewers occasionally cite drifted line numbers or spend rounds raising noisy Low polish findings on V0 implementations while missing redundant tests or narrative comments.
- Target repositories currently tuck repo-specific review conventions into free-form `AGENTS.md` prose with no structural boundary separating overridable conventions from immutable review-gate invariants.

## Scope

1. **Annotated diff packet generator (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` & `review-candidate.mjs`):**
   - Emit explicit `[OLD:n]`, `[NEW:n]`, and `[OLD:n,NEW:m]` line prefixes in the sealed candidate/PR diff packet.
   - Instruct reviewers in the prompt/contract that inline file/line findings must cite an exact annotated anchor from the packet; findings that cannot point to an exact diff anchor must go into the top-level summary rather than guessed line numbers.
   - Validate in `review-schemas.mjs` / `review-direct-receipt.mjs` that cited inline line anchors exist in the packet (downgrading or flagging ungrounded line citations deterministically).
2. **Explicit V0, comment-quality, and test-quality review rubric (`skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md` & `references/`):**
   - Encode concise review rules covering: minimalist why-only comments (no line-by-line narration or stale transformation comments), non-redundant behavior tests (no constructor/field-only permutations), and V0 scoping (frame optional future robustness polish as non-blocking unless correctness, security, data loss, or hangs are at risk).
   - Keep `SKILL.md` well within the skill body size cap by placing extended rubric details under `references/`.
3. **Repo-local review specialization loader (`specializes: autonomous-implementation-review`):**
   - Support optional discovery of a repo-local companion specialization file (for example `.agents/skills/review-local/SKILL.md` declaring `specializes: autonomous-implementation-review`) in read-only review packet assembly, bounded strictly to declared overridable categories (testing, comments, logging, domain style).
   - Fail closed (ignore/reject) any attempt by a local specialization to override output JSON schema, severity levels, read-only boundaries, receipt signing, or safety rules.
4. **Offline deterministic tests & packaging sync:**
   - Add deterministic fixture tests in `tests/review-annotated-diff.test.mjs` and extend `tests/review-candidate.test.mjs` covering `[OLD:n]`/`[NEW:n]`/`[OLD:n,NEW:m]` rendering, ungrounded-line rejection, V0 rubric presence, and fail-closed `review-local` specialization boundaries.
   - Synchronize affected skill/bundle version metadata and release notes.

## Hard Invariants

- Preserve sealed, read-only Direct-CLI reviewer containment, SHA-bound packet hashes, and replayable receipt verification.
- Never allow a repo-local specialization to weaken verdict schemas, severity thresholds, read-only enforcement, or security checks.
- Keep `SKILL.md` and `AGENTS.md` chains strictly inside `check-candidate.mjs` headroom limits.

## Non-Goals

- Multi-model second-round cross-critique orchestration (covered in a separate follow-up brief).
- Changing `openspec-delivery` planning freeze contracts or `wiki-delivery-sync` scripts.

## Done Looks Like

- Sealed review diff packets include `[OLD:n]`/`[NEW:n]`/`[OLD:n,NEW:m]` anchors and verify inline line citations deterministically.
- Reviewer prompts include the V0/comment/test rubric and safely load optional repo-local `specializes:` guidance without allowing base-invariant overrides.
- All new and existing unit, packaging, and `check-candidate.mjs` checks pass cleanly.
