---
title: "Change Brief — Direct-CLI review: on-demand ANTHROPIC_API_KEY failover on OAuth quota exhaustion"
type: brief
project: ai-coding-agent-skills
slug: review-candidate-claude-api-key-fallback
change_id: review-candidate-claude-api-key-fallback-01mb3w49mrs7e5crhdvekx6a4r
github_issue: null
track: loop-improvement
priority: 22
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-schemas.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-receipt.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-cross-critique.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-role-config.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-role-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, skills/software-development/openspec-delivery/scripts/agent-role-config.mjs, skills/software-development/openspec-delivery/scripts/agent-role-adapters.mjs, skills/software-development/openspec-delivery/scripts/delivery-status.mjs, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, openspec/specs/independent-review-cross-family-and-agy/spec.md, openspec/specs/contained-independent-review/spec.md, docs/claude-reviewer.md, docs/openspec-review-configuration.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/review-direct-fixture.mjs, tests/review-direct-receipts.test.mjs, tests/review-direct-runtime.test.mjs, tests/review-candidate.test.mjs, tests/low-touch-review.test.mjs, tests/agent-setup.test.mjs, tests/delivery-preflight.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: independent-review-cross-family-and-agy, contained-independent-review
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model review R3 before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Direct-CLI Review — On-Demand `ANTHROPIC_API_KEY` Failover on OAuth Quota Exhaustion

> Operator directive (2026-12-30): support loading a private on-demand `ANTHROPIC_API_KEY` strictly as an ordered, USD-capped terminal failover when primary flat-rate Claude host OAuth (and any configured `$0` flat-rate fallback such as `agy`) settles with independently verified quota or rate-limit exhaustion.

## Goal

Extend Direct-CLI independent review (`review-candidate.mjs` and its modular runtime, adapter, preflight, schema, spend, receipt, role-validation, and `openspec-delivery` admission modules) so a `schemaVersion: 4` `host.json` can configure an ordered failover chain ending in a USD-capped `claude` `api-key` failover (`apiKeyFailover`), running **strictly last** after primary Claude host OAuth (and optional `$0` `agy` `fallbackReviewer`) settles unsuccessful with verified quota/rate-limit exhaustion—with atomic USD reservation, isolated disposable paid credentials, and full offline `--verify` replay without altering `low-touch-policy.mjs` schema-2 token/unlimited modes or historical replay.

## Scope

- **Host Config, Supported Topologies & Role Validation (`schemaVersion: 4`, mutually exclusive with `secondOpinionReviewer` and excluded from `review-cross-critique.mjs`):**
  - Update byte-identical `agent-role-config.mjs` + `agent-role-adapters.mjs` across both `autonomous-implementation-review` and `openspec-delivery`, `delivery-status.mjs` (`reviewEstimate`), `review-schemas.mjs`, `review-preflight.mjs`, `review-runtime.mjs`, and `review-cross-critique.mjs` (`!config.apiKeyFailover`).
  - Support these exact `schemaVersion: 4` failover topologies (alongside preserved `agy` -> `agy` `$0` fallback):
    1. `claude` host-OAuth primary -> optional `$0` `agy` `fallbackReviewer` -> terminal paid `claude` `apiKeyFailover`.
    2. `claude` host-OAuth primary -> terminal paid `claude` `apiKeyFailover` directly (without requiring `fallbackReviewer`).
    3. `claude` host-OAuth primary -> `$0` `agy` `fallbackReviewer` (`fallbackReviewer.authentication: { mode: "native-home", home: "<abs>" }` pinned separately from Claude OAuth, approved runtime/model tuple in `expect.json`, `proofLevel: "receipt-only"`, AgY `nativeQualification` & command-denial probes, fresh session, and isolated home/env).
  - Pin `apiKeyFailover` as `{ client: "claude", model, reasoningEffort?, authentication: { mode: "api-key", envFile: "<abs>" }, maxBudgetUsd }` with positive `maxBudgetUsd` (`<= 10`) plus optional run/change failover USD bounds; record distinct `authenticationMode` and `environmentRootsSha256` (excluding secret paths/values from hashes); verify `--max-budget-usd` in `observeDirectRuntime()` whenever `apiKeyFailover` is configured; update `delivery-status.mjs` `reviewEstimate` to validate `apiKeyFailover` cleanly and account up to 3 invocations + bounded `estimatedFailoverUsd`.
- **Ordered Free-Before-Paid Quota Gate & Deterministic Paid Eligibility:**
  - Activate paid `apiKeyFailover` strictly **last**, only when EVERY preceding eligible `$0` attempt settles quiescent and unsuccessful (`process.code > 0` OR bounded Claude `stream-json` `is_error: true` terminal quota failure with zero successful result and zero allowed-overage continuation per `scripts/readonly-review-verdict.mjs:207-211`), matching session/runtime, intact pre/post worktree/export hashes, and unambiguous sanitized `diagnosticEvidence` (`rate_limit_event` rejected + terminal quota failure or upstream HTTP 429).
  - Strictly REJECT paid failover (and NEVER stat/open `envFile`) on `529` upstream-overloaded (preserving existing `$0` `agy` fallback `529` behavior), model-unavailable, auth errors (`401`/`403`), allowed-overage continuation, conflicting success output, malformed stream, cancellation, or missing/forged evidence. Offline `--verify` proves ordered exhaustion and rejects forged or reordered attempts.
- **3-Stage & Dedicated USD Failover Ledger (preserving both `low-touch-policy.mjs` copies unchanged):**
  - Keep both `low-touch-policy.mjs` copies unchanged; under `tokens`/`unlimited`, `tokenInvocations`/`chargedTokens` continue accounting at most 2 `$0` attempts (`primary` + optional `$0` `fallback`), while paid `apiKeyFailover` runs reserve & settle in a dedicated atomically locked per-change USD failover ledger file (adding its exact filename to `validLedgerNames` in `review-spend.mjs`), keyed to packet, attempt, run, and change against per-invocation `maxBudgetUsd`, run USD ceiling, and remaining per-change USD failover cap.
  - Reserve `maxBudgetUsd` strictly BEFORE reading `envFile` or launching the paid child; extract billed USD via `extractCostTelemetry()` even when `tokenAccounting` is active (`review-runtime.mjs`); retain conservative full `maxBudgetUsd` on incomplete telemetry; never release uncertain spend or double-charge on duplicate settlement, crashes, retries, or concurrent packets; `$0`-only runs never consume USD failover budget.
- **Scoped Ambient Stripping, Disposable Paid Env & Cross-Platform Secret Isolation:**
  - Strip ambient `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN` when `authentication.home` is omitted specifically on `schemaVersion: 4` host-OAuth / `apiKeyFailover` configs (preserving `schemaVersion: 3` and historical replay tests), probes, `$0` fallbacks, and unrelated subprocesses; load `ANTHROPIC_API_KEY` ONLY from pinned `envFile` into a disposable paid-child environment (clearing host OAuth dirs, `ANTHROPIC_AUTH_TOKEN`, and provider base-URL/override vars) alongside `--max-budget-usd`.
  - Validate `envFile` strictly outside repo/export/evidence roots (adding `envFile` paths to `checkExportHostPaths` `protectedRoots`): regular file `<= 16 KiB`, `nlink === 1`, `O_NOFOLLOW`/no-ancestor-symlinks, owner match, POSIX `0600` / Windows owner-private NTFS ACL (`privatePath`), bounded single-line `ANTHROPIC_API_KEY=...` parse rejecting duplicate/unexpected variables or shell syntax. Ensure `--prepare`/`--check`/`--admit` check path separation via `checkExportHostPaths` without reading/statting `envFile`, and offline `--verify` requires no secret file on disk.
- **Docs, Specs, Companions & Offline Test Matrix:**
  - Update `openspec/specs/{contained-independent-review,independent-review-cross-family-and-agy}/spec.md` (`< 38,250 B` warn / `45,000 B` hard), `references/worker-handoff.md`, `docs/{claude-reviewer,openspec-review-configuration}.md`, and all `autonomous-implementation-review` + `openspec-delivery` companions (`SKILL.md` version bump ONLY on `autonomous-implementation-review/SKILL.md` so it stays `<= 5,500 chars` from `5,488 chars`; keep `46/60` files and `< 46,000 B` / `900` lines on scripts).
  - Add negative/positive offline tests in `tests/{review-direct-fixture.mjs,review-direct-receipts.test.mjs,review-direct-runtime.test.mjs,review-candidate.test.mjs,low-touch-review.test.mjs,agent-setup.test.mjs,delivery-preflight.test.mjs}` covering ordered 2-stage and 3-stage routes, `$0` `claude -> agy` isolation/qualification, `overage` / `529` / `model-unavailable` / `401` / malformed-stream rejection with zero secret reads, disposable paid-child precedence, duplicate/unexpected env lines, POSIX ownership + Windows ACL failures, redaction, concurrent/interrupted USD ledger settlement, deleted secret before `--verify`, and forged replay.

## Hard Invariants

- **Never bill API credits silently or prematurely:** `schemaVersion: 4` `$0` host-OAuth and `$0` fallback runs MUST strip `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN`; paid failover executes strictly last after settled, quiescent, unsuccessful quota/rate-limit proof across all preceding `$0` attempts, bound atomically before credential reads by positive `maxBudgetUsd` and per-change USD caps.
- **Fail-closed secret isolation & zero leakage:** Reject symlinked/hardlinked (`nlink !== 1`)/oversized/permissive (`!= 0600` POSIX, non-owner-private Windows)/in-repo `envFile` and malformed/extra `envFile` keys fail-closed; never log, export, persist, hash, or leak keys or `envFile` paths into receipts, `environmentRootsSha256`, exports, handovers, or error messages.
- **Exact offline verification & limit preservation:** Preserve `low-touch-policy.mjs` copies unchanged and schema-1/schema-2 replay, keep `autonomous-implementation-review/SKILL.md <= 5,500 chars` and `46/60` files, keep `openspec-delivery/SKILL.md <= 20,400 B`, stay under script/spec caps, and prove `--verify` offline with `envFile` absent from disk.

## Non-Goals

- Storing keys in Git repos, `_meta/local.md`, or ambient env fallback; altering `low-touch-policy.mjs` token/unlimited budget modes; relaxing `secondOpinionReviewer` / `review-cross-critique.mjs` exclusions; adding prose to `autonomous-implementation-review/SKILL.md`.

## Done Looks Like

- Direct-CLI review and `openspec-delivery` admission/estimates support ordered `$0`-first -> USD-capped `ANTHROPIC_API_KEY` failover across 2-stage and 3-stage `schemaVersion: 4` topologies with atomic USD failover ledger accounting, disposable paid env isolation, offline `--verify` without secret files, and green 3-OS CI across all `review-*`, `low-touch-review`, `agent-setup`, `delivery-preflight`, and companion tests.
