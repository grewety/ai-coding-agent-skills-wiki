---
title: Change Brief — Support two-stage second-opinion reviews and AgY stream-json stdin transport
type: brief
project: ai-coding-agent-skills
slug: two-stage-second-opinion-review-and-agy-stream-json
change_id: two-stage-second-opinion-review-and-agy-stream-json-01marnyqjb5cv9f9s2w9zd7tx4
github_issue: 1049
lane: shipped
status: shipped
stage: pr-open
priority: 16
depends_on: host-side-e2e-worktree-gate-split-and-ci-baseline-01marnywjcd812e7hqxek6pe6w
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, tests/review-direct-runtime.test.mjs, tests/review-candidate.test.mjs
prs: "1052, 1053"
next_action: "Watch PR #1052 CI, merge, verify Pages, archive, ship"
worktree_head: 7a7dd7687d1231b4d7978b5028763bc895eb1036
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 16dcafc9286e76c053fb683b5dcb59a953b3b233
review_gates_required: none
receipt_sha256: none
summary: "Added two-stage cross-family second-opinion reviews, bounded paired spend/concurrency qualification, and AgY stream-json stdin transport (#1049, PRs #1052/#1053)"
---

# Change Brief: Support two-stage second-opinion reviews and AgY stream-json stdin transport

## Goal

Make **two-stage cross-family independent review** (Stage 1 primary reviewer → Stage 2 second-opinion reviewer ingesting both the exact diff and Stage 1's findings) a first-class, declarative capability in `autonomous-implementation-review`, and eliminate `ARG_MAX` failures for read-only Antigravity CLI (`agy`) reviews by standardizing on `--input-format stream-json --output-format stream-json` over stdin.

## Verified Findings

Observed during multi-change wave reviews using `claude` (`claude-opus-5-6`) as Stage 1 primary reviewer and `agy` (`gemini-4-neon-high --effort high`) as Stage 2 second-opinion reviewer:

1. **`agy --print=<prompt>` hits OS `ARG_MAX` limits on realistic review packets:**
   - `staticAgyArgv` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs:67-85`) and `references/cli-efficiency.md` still pass the entire prompt via `--print=<prompt>`, capped at 32,767 bytes on Windows (`CreateProcess`) and 131,072 bytes on Linux (`MAX_ARG_STRLEN`).
   - Passing a full candidate diff plus Stage 1 findings (~132 KiB) via `--print <prompt>` failed with `exit null` / `E2BIG`, and `--print -` treated `"-"` literally instead of reading stdin.
   - Switching to `agy --input-format stream-json --output-format stream-json --disable-slash-commands --continue=false --conversation= --model <model> --effort <effort> --settings <readonly-json>` with `{"event":"user","message":{"content":...}}\n` on stdin and assembling `step_update.step_type === "agent_response"` `text_delta` chunks completely removes `ARG_MAX` limits across Linux, macOS, and Windows while preserving strict tool-denied read-only isolation.
2. **No declarative two-stage second-opinion review pipeline:**
   - `directReviewHost` (`review-direct-adapters.mjs:33-38`) currently restricts `fallbackReviewer` exclusively to `agy/claude-opus-5-5-medium -> agy/gemini-4-carbon-medium` and treats it only as a fallback rather than an optional Stage 2 second-opinion pass.
   - Running a Stage 2 second-opinion reviewer (from a distinct model family) that inspects both the exact candidate diff and Stage 1's findings caught real functional, URL-encoding, and WCAG defects missed by Stage 1 alone and filtered false positives—but currently requires custom one-off wrapper scripts outside `review-candidate.mjs`.

## Scope

### 1. Generalized two-stage second-opinion configuration & runner (`review-direct-adapters.mjs`, `review-candidate.mjs`)
- Extend host review configuration validation to accept an optional `secondOpinionReviewer` (alongside preserving existing `fallbackReviewer` compatibility), requiring:
  - A qualified read-only direct adapter (`claude`, `codex`, `agy`, `grok`, `opencode`, `kilo`).
  - A strictly independent model family from both the implementer and Stage 1 primary reviewer (verified via `worktreeReviewerFamily` / provider-family checks).
- Add two-stage execution support in `review-candidate.mjs` (opt-in via config or explicit flag):
  - Run Stage 1 primary review against the exact candidate diff/packet.
  - Feed Stage 1's structured findings + the exact same candidate diff/packet to Stage 2 (`secondOpinionReviewer`) over stdin/file transport (never argv).
  - Emit a merged, auditable verdict/receipt recording both Stage 1 and Stage 2 verdicts, model/client pins, and combined findings without silently dropping blocking issues from either stage.

### 2. Replace `ARG_MAX`-bound `agy --print=` guidance with `stream-json` stdin transport
- Update `review-direct-adapters.mjs` and `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md` so read-only `agy` audits use `--input-format stream-json --output-format stream-json --disable-slash-commands --continue=false --conversation=` with stdin JSON framing (`{"event":"user","message":{"content":...}}`) and explicit `step_update` (`agent_response` / `text_delta`) parsing, preserving the exact tool-denied `--settings` containment verification (`verifyAgyCommandDenial`).
- Keep backward compatibility for existing qualified `staticAgyArgv` tests/callers if needed, or cleanly migrate/deprecate `--print=` where `stream-json` stdin strictly supersedes it.

### 3. Tests (`tests/review-direct-runtime.test.mjs`, `tests/review-candidate.test.mjs`)
- Add unit tests verifying:
  - Cross-family `secondOpinionReviewer` validation (accepts distinct families such as `claude` + `agy/gemini-*`; rejects same-family pairs or unverified settings).
  - End-to-end two-stage mock review execution producing a merged receipt that surfaces blocking findings from either stage.
  - `agy` `stream-json` stdin transport handling payloads `> 131,072` bytes cleanly without hitting `ARG_MAX`, parsing `text_delta` chunks deterministically, and enforcing tool-denied `--settings`.

## Hard Invariants

- Never weaken read-only tool denial (`allow: []`, `ask: []`, `deny: ["read_file(*)", "write_file(*)", "command(*)", "read_url(*)", "mcp(*)"]` for isolated packet reviews) or `verifyAgyCommandDenial`.
- Enforce strict model-family independence across implementer, primary reviewer, and second-opinion reviewer (never allow a silent same-family rubber stamp).
- Never pass large review diffs or findings packets through argv (`--print=`) when `stream-json` stdin transport is available.
- Preserve existing single-stage review receipts, spend caps, and fail-closed schema validation.
- Keep zero machine-local paths, usernames, or credentials in tracked files.

## Non-Goals

- Adding new external paid API providers or changing OAuth login flows.
- Requiring two-stage review on projects that have not configured `secondOpinionReviewer`.

## Done Looks Like

- Projects configuring a primary reviewer (e.g., `claude` `claude-opus-5-6`) plus a distinct-family `secondOpinionReviewer` (e.g., `agy` `gemini-4-neon-high` with `effort: high`) execute Stage 1 → Stage 2 automatically through `review-candidate.mjs` with a single merged receipt.
- Large `agy` review packets (`> 128 KiB`) succeed reliably on Linux, macOS, and Windows over `stream-json` stdin without `ARG_MAX` / `E2BIG` failures.
- `node --test tests/review-direct-runtime.test.mjs tests/review-candidate.test.mjs`, `npm run check:candidate`, and `npm run build` pass cleanly.
