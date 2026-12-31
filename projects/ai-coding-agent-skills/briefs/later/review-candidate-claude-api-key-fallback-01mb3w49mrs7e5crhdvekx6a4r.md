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
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-schemas.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-receipt.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/independent-review-cross-family-and-agy/spec.md, openspec/specs/contained-independent-review/spec.md, docs/claude-reviewer.md, docs/openspec-review-configuration.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/review-direct-fixture.mjs, tests/review-direct-receipts.test.mjs, tests/review-direct-runtime.test.mjs, tests/review-candidate.test.mjs, tests/low-touch-review.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: independent-review-cross-family-and-agy, contained-independent-review
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model review R2 before promotion to Next
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Direct-CLI Review — On-Demand `ANTHROPIC_API_KEY` Failover on OAuth Quota Exhaustion

> Operator directive (2026-12-30): support loading a private on-demand `ANTHROPIC_API_KEY` cleanly strictly as an ordered, USD-capped terminal failover when primary flat-rate Claude host OAuth (and any configured `$0` flat-rate fallback such as `agy`) settles with independently verified quota or rate-limit exhaustion.

## Goal

Extend Direct-CLI independent review (`review-candidate.mjs` and its modular runtime/preflight/adapter/schema/spend/receipt modules under `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/`) so an operator can pin an optional, USD-capped `claude` `api-key` failover in `host.json` (`schemaVersion: 4`) that runs **only** after primary host-OAuth Claude (and any preceding configured `$0` flat-rate fallback) settles with verified quota/rate-limit exhaustion—enforcing atomic USD reservation, zero ambient API-key exposure, cross-platform secret-file safety, and offline replay verification without breaking `openspec-low-touch` schema-2 token/unlimited budgets or historical replay.

## Scope

- **Ordered Failover & Host Config (`schemaVersion: 4`, mutually exclusive with `secondOpinionReviewer`):**
  - Update `review-schemas.mjs`, `review-preflight.mjs`, `review-runtime.mjs`, and `review-candidate.mjs` so `host.json` supports an explicit failover route (`fallbackReviewer` for `$0` flat-rate `agy`, optional terminal `apiKeyFailover` / ordered failover entry pinned to `runtime: "claude"`, `authentication: { mode: "api-key", envFile: "..." }`, positive `maxBudgetUsd` per invocation, and explicit per-change/per-run USD ceiling), preserving existing single `agy` fallback semantics and `secondOpinionReviewer` exclusivity.
- **Ordered Free-Before-Paid Quota Gate & Bounded Primary Proof:**
  - Update `review-direct-adapters.mjs`, `review-direct-receipt.mjs`, and `review-candidate.mjs` so paid `claude` `api-key` failover activates strictly **last**, only when EVERY preceding eligible `$0` attempt (`claude` host OAuth primary, plus `$0` `agy` fallback if configured) settles with verified quota/rate-limit exhaustion.
  - Define a bounded, sanitized `diagnosticEvidence` exhaustion proof supporting both existing `agy`/CLI stderr strings AND Claude `--output-format stream-json` quota signals (`rate_limit_event` `rejected` or terminal `error`/quota result), rejecting auth errors (`401`/`403`), overload (`529` when excluded/ambiguous), model unavailability, cancellation, integrity failure, or missing proof BEFORE touching the secret file.
  - Offline `--verify` MUST verify the ordered attempt sequence and reject forged eligibility or reordered attempts without needing credentials on disk.
- **Atomic USD Failover Reservation & Ledger Accounting (preserving schema-2 `tokens`/`unlimited`):**
  - Keep `low-touch-policy.mjs` (both copies) and schema-1/schema-2 settlement replay unchanged; extend `review-spend.mjs`, `review-schemas.mjs`, and `review-direct-receipt.mjs` with an explicit USD failover reservation/settlement record (enforcing per-invocation `maxBudgetUsd`, aggregate run USD cap, and remaining per-change USD failover cap).
  - Reserve `maxBudgetUsd` atomically BEFORE reading `envFile` or launching the failover child, settle actual billed USD (retaining conservative full `maxBudgetUsd` charge if telemetry is incomplete), reject exhausted or incompatible caps cleanly, and cover concurrent packets, interrupted settlement, retries, and offline replay.
- **Strict Secret Isolation & Cross-Platform Validation:**
  - Update `review-direct-adapters.mjs` and `review-preflight.mjs` to strip **both** `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN` from primary Claude host-OAuth runs (even when `authentication.home` is omitted, e.g., Windows host OAuth), metadata probes, `$0` fallbacks, and unrelated child processes; drop ambient `ANTHROPIC_API_KEY` inheritance so credentials load solely from pinned `envFile` into the single isolated failover child alongside `--max-budget-usd`.
  - Validate `envFile` cleanly outside repositories, review exports, and evidence roots (adding `envFile` parent/path checks to `checkExportHostPaths` `protectedRoots`): require regular file (`<= 16 KiB`), `nlink === 1`, `O_NOFOLLOW`/no-ancestor-symlinks, owner match, POSIX `0600` / Windows NTFS owner-private ACL (`privatePath`, or fail-closed rejection), bounded non-shell `KEY=VALUE` parse (no shell evaluation); ensure `--prepare`/`--check`/`--admit`/`--verify` never read or require the secret file.
- **Docs, Specs, Companions & Headroom:**
  - Update `openspec/specs/{contained-independent-review,independent-review-cross-family-and-agy}/spec.md` (keeping `< 38,250 B` warn / `45,000 B` hard — `contained-independent-review` currently `34,554 B`), `references/worker-handoff.md`, `docs/claude-reviewer.md`, `docs/openspec-review-configuration.md`, and all `skills/autonomous-ai-agents/AGENTS.md` companions (`SKILL.md` receives ONLY version bump so it stays `<= 5,500 chars` from `5,488 chars`; package stays `46/60` files, scripts `< 46,000 B` warn / `50,000 B` hard).
  - Add unit, failure, security, concurrency, and replay tests across `tests/review-direct-fixture.mjs`, `tests/review-direct-receipts.test.mjs`, `tests/review-direct-runtime.test.mjs`, `tests/review-candidate.test.mjs`, and `tests/low-touch-review.test.mjs` with offline execution and zero credentials on disk for `--verify`.

## Hard Invariants

- **Never bill API credits silently or prematurely:** Primary host-OAuth runs (including host OAuth without `authentication.home`) and all `$0` runs MUST strip `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN`; paid failover executes strictly last after independently verified quota/rate-limit exhaustion on every preceding `$0` attempt, bound atomically by explicit positive `maxBudgetUsd` and per-change USD cap.
- **Fail-closed secret isolation & zero leakage:** Reject symlinked/hardlinked (`nlink !== 1`)/oversized/permissive (`!= 0600` on POSIX, non-owner-private on Windows)/in-repo `envFile` fail-closed; never log, export, persist, or leak credential values or secret paths into exports, receipts, handovers, or error messages.
- **Exact offline verification & compatibility:** `--verify` requires no secret file on disk and proves ordered quota exhaustion, failover runtime/auth/model, export/commit hashes, and USD reservation/settlement parity while preserving schema-1/schema-2 replay, `SKILL.md <= 5,500 chars`, and all file/spec/script limits.

## Non-Goals

- Storing API keys in Git repos, `_meta/local.md`, or ambient env vars; altering `low-touch-policy.mjs` token/unlimited schema-2 modes; relaxing cross-family or `secondOpinionReviewer` rules; adding prose to `SKILL.md`.

## Done Looks Like

- Direct-CLI review supports ordered `$0`-first -> USD-capped `ANTHROPIC_API_KEY` failover with atomic USD ledger accounting, cross-platform `envFile` confinement, zero `ANTHROPIC_API_*` leakage, offline `--verify` proof without secrets on disk, passing `tests/review-*.test.mjs` & `low-touch-review.test.mjs` & companion tests, and clean 3-OS CI.
