---
title: "Change Brief — Reconcile 5 legacy contradictions in contained-independent-review, delivery-preflight-automation, and openspec-integration specs"
type: brief
project: ai-coding-agent-skills
slug: reconcile-legacy-spec-contradictions
change_id: reconcile-legacy-spec-contradictions-01mb1amwy0k6kf132f256pnkth
github_issue: "1221"
scope_paths: openspec/specs/contained-independent-review/spec.md, openspec/specs/delivery-preflight-automation/spec.md, openspec/specs/openspec-integration/spec.md
scope_specs: contained-independent-review, delivery-preflight-automation, openspec-integration
lane: shipped
status: shipped
stage: merged
priority: 30
depends_on: none
prs: "1225"
next_action: "Archive #1221 after Wave-53 #1223 merges"
worktree_head: ab9c2072c719e2bd1efaf90cf383ffc41f2beffa
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 2101e01ec407f42a2e01cfe7b96caed96d587bbf
review_gates_required: none
receipt_sha256: none
summary: "Reconciled 5 legacy contradictions across review, preflight, and openspec-integration specs (PR #1225)"
---

# Change Brief: Reconcile 5 legacy contradictions in contained-independent-review, delivery-preflight-automation, and openspec-integration specs

## Goal

Reconcile all five verified legacy specification contradictions surfaced during the Wave-52 Opus 5.6 spec-drift audit (`6f806446`) without breaking any byte-cap headroom thresholds:
1. `review-concurrency-four-five-unsupported`: `openspec/specs/contained-independent-review/spec.md:255` describes concurrency `3-5`, whereas `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs:83` and `agent-role-adapters.mjs:87` reject `packetConcurrency > 3`.
2. `reviewer-skill-character-cap-mismatch`: `openspec/specs/contained-independent-review/spec.md:445` states a `5,800`-char cap, whereas `scripts/limits.json:10-12` configures `reviewerDistributionMaxChars: 5500`, `reviewerSkillWarnChars: 5800`, and `reviewerSkillMaxChars: 6499`.
3. `static-agy-prompt-transport-conflict`: `openspec/specs/delivery-preflight-automation/spec.md:74` still says static AgY prompts travel as literal argv, contradicting `openspec/specs/independent-review-cross-family-and-agy/spec.md:16` and `review-direct-adapters.mjs:76,431` (stdin-only `stream-json` transport).
4. `spec-byte-cap-stale`: `openspec/specs/openspec-integration/spec.md:357` still cites `63,488 UTF-8 B`, contradicting lines `466,494` and `scripts/limits.json:13` (`specMaxBytes: 45000`).
5. `security-acceptance-package-count-stale`: `openspec/specs/openspec-integration/spec.md:169` still cites `7` complete packages instead of the `9` published packages (`CONTRIBUTING.md:49`).

## Scope

- `openspec/specs/contained-independent-review/spec.md`
- `openspec/specs/delivery-preflight-automation/spec.md`
- `openspec/specs/openspec-integration/spec.md`

## Hard Invariants

- Keep all updated spec files strictly under `38,250` bytes (`byte_caps` warn threshold) and passing `openspec validate --all --strict` plus `validate-openspec-metadata.mjs --require-issue`.
- Match exact shipped behavior in `review-preflight.mjs`, `review-direct-adapters.mjs`, `scripts/limits.json`, and `CONTRIBUTING.md`.

## Non-Goals

- Changing runtime concurrency limits, `limits.json` caps, or published package inventory.

## Done Looks Like

- All 5 contradictions are reconciled cleanly via OpenSpec delta specs and archived; a follow-up drift audit on those specs reports zero findings.
