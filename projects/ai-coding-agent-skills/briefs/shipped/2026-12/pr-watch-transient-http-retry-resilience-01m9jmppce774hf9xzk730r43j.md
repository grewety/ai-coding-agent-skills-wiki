---
title: Change Brief — Tolerate Bounded Transient GitHub Poll Errors in PR-Watch
type: brief
project: ai-coding-agent-skills
slug: pr-watch-transient-http-retry-resilience
change_id: pr-watch-transient-http-retry-resilience-01m9jmppce774hf9xzk730r43j
github_issue: 658
lane: shipped
status: shipped
stage: implementing
worktree_head: ae29f00aa1e5ec53869b2866a209b87a955bcb3f
next_action: Driver W85-B implementing bounded transient GitHub poll error retries in delivery-cli pr-watch
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/evidence-cli.mjs, tests/pr-watch.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 56475561
receipt_sha256: none
prs: "663, 664"
summary: "Added bounded 2-retry tolerance for transient GitHub poll errors in delivery-cli pr-watch while preserving fail-closed permanent error handling (live-dogfooded on Archive PR #664)"
---

# Change Brief: Tolerate Bounded Transient GitHub Poll Errors in PR-Watch

## Goal

Eliminate premature `state: "unverified"` aborts when `delivery-cli.mjs pr-watch` encounters a single transient GitHub GraphQL/API error (as occurred on Wave 84 PR `#655` observation #7 with `HTTP 499: 499 (https://api.github.com/graphql)`):

1. **Bounded consecutive transient-poll retry inside `watchPullRequest` (`skills/software-development/openspec-delivery/scripts/evidence-cli.mjs`):**
   - Classify clearly transient GitHub poll errors (`HTTP 499`, `HTTP 502`, `HTTP 503`, `HTTP 504`, `ETIMEDOUT`, `ECONNRESET`, `EAI_AGAIN`, `TLS handshake timeout`, `EOF` from `gh pr view` / GraphQL).
   - Tolerate up to 2 consecutive transient poll errors (sleeping `intervalMs` within the existing `timeoutMs` deadline and resetting the consecutive transient error counter on any successful poll) before failing closed with `state: "unverified"` on the 3rd consecutive transient failure or deadline expiry.
   - Keep permanent/non-transient errors (`HTTP 401`, `HTTP 403`, `HTTP 404`, `HTTP 422`, invalid JSON, head mismatch, missing `gh` executable) strictly fail-closed on first occurrence with zero retry delay.
2. **Deterministic unit tests (`tests/pr-watch.test.mjs`):**
   - Add unit tests verifying:
     - Recovery after 1 and 2 consecutive transient `HTTP 499` / `HTTP 502` poll failures when the next poll succeeds (and consecutive counter resets after a successful poll).
     - Fail-closed `state: "unverified"` on a 3rd consecutive transient failure or when `timeoutMs` budget expires.
     - Immediate fail-closed (`observations === 1`, zero retries) on non-transient `HTTP 404` and `HTTP 401` errors.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/pr-watch-transient-http-retry-resilience-01m9jmppce774hf9xzk730r43j/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/scripts/evidence-cli.mjs`
2. `tests/pr-watch.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `openspec-delivery` `pr-watch` JSON output fields, exact-head matching, `--settle-all` semantics, and `openspec-delivery` file count (`44/50` files, zero new files in `skills/**`).
- Keep `skills/software-development/openspec-delivery/scripts/evidence-cli.mjs` well below the script byte cap and zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 85).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/pr-watch.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.
