---
title: Change Brief — Parallel Gates, Faster Tests, and Incremental Review Retries
type: brief
project: ai-coding-agent-skills
slug: parallel-gates-and-incremental-review-speedup
change_id: parallel-gates-and-incremental-review-speedup-01m8hr9dsxmnrvz3ate0esbq6p
github_issue: 98
lane: shipped
status: shipped
stage: finishing
prs: "102, 103"
next_action: "Closure PR #103 (0ba73cc7, Closes #98) open and awaiting CI + Aikido Deep Review, then merge, Pages parity, and install:local --update"
worktree_head: c44d601b02d585900c913f8fac95af80d85a2eae
updated: 2026-11-29
shipped_date: 2026-11-29
shipped_commit: cc1bdf60cb08e13671149fe3dc945fd40301aa80
receipt_sha256: c0fd648d3d6e823eca8cb52c843aabb96d8c7252cb48417dee4d41a817b53f02
summary: "Shipped Parallel Gates, Faster Tests, and Incremental Review Retries (#98): isolated parallel gate bundles, checkbox-child gate inheritance, 44.05% npm test wall-time reduction (86.66s -> 48.49s), incremental-v1 preamble handling, per-packet retries, localFix delta reviews, and 0.29.0/1.19.0 release (PR #102 c44d601b, Closure PR #103 cc1bdf60, Pages 152/152 byte-matched, install:local --update 154 copies across 22 destinations)."
---

# Change Brief: Parallel Gates, Faster Tests, and Incremental Review Retries

## Goal

Cut end-to-end OpenSpec change delivery time by 3–5× by eliminating the sequential bottlenecks observed during `#92` (~2.5+ hours wall-clock): parallelize independent verification gates, speed up slow test suites, avoid redundant full-suite re-runs on checkbox-only child commits, enable targeted local fix-cycle delta reviews and per-packet `receipt-invalid` retries, and replace brittle Driver shell glue with deterministic composite CLI subcommands. **Fail-closed alternative:** keep full sequential fallback whenever a commit modifies code outside `tasks.md` or whenever a delta/retry boundary cannot be proven exact.

## Observed Bottlenecks (`#92` Session)

1. **Repeated sequential gate runs:** The 5-gate bundle (`npm test`, `npm run build`, `openspec validate --all --strict`, `validate:openspec`, `Hermes v16`) ran 4+ times serially in fresh temp checkouts (post-rebase, exact-bundle capture, post-fix, checkbox-only child commit, post-PR-fix).
2. **Slow test suites:** `npm test` (615 tests) runs heavy process-spawning suites (`low-touch-delivery.test.mjs` ~18s, `review-direct.test.mjs` serial subtests) that compound on every local fix and checkbox child commit.
3. **Full 5-packet re-reviews on tiny fixes & single-packet format failures:**
   - A 1-line local fix (`[X]` checkbox) forced a full 5-packet re-review instead of a 1-packet delta on top of the already-reviewed parent.
   - A single Sonnet preamble `Verdict:` line on packet 5/5 (`findingCount: 0`) discarded all 4 valid packets and forced a full 5-packet retry.
   - `packetConcurrency: 2` serialized 5 packets into 3 sequential waves (6–10 minutes per pass).
4. **Sequential Driver ceremony & ad-hoc shell wrappers:** The Driver hand-rolled long inline bash/python scripts (hitting `zsh` `mapfile`, unescaped quotes, accidental extra gate commands, and manual polling loops) instead of invoking single deterministic CLI subcommands.

## Scope

1. **Parallel Gate Runner & Checkbox-Child Fast Path (`delivery-cli.mjs` / `change-guard.mjs`):**
   - Run independent Goal Contract gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `validate:openspec --require-issue`, `Hermes v16`) concurrently on isolated read-only/temp snapshots and emit one sealed gate-bundle record.
   - On a verified checkbox-only child commit (parent already has passing full gates), allow a fast-path gate check (`openspec validate` + `validate:openspec` + `proveTaskCompletion`) instead of re-running `npm test`, `npm run build`, and `Hermes v16`.
2. **Test Suite Speedup (`scripts/run-tests.mjs` & slow suites):**
   - Profile the top 5 slowest test files (`low-touch-delivery.test.mjs`, `review-direct.test.mjs`, `protected-finish.test.mjs`, etc.), parallelize independent subtests (`{ concurrency: true }`), and tune shard scheduling to cut `npm test` wall time in half.
3. **Incremental Review Retries & Local Fix-Cycle Delta Reviews (`review-candidate.mjs` / `review-admission.mjs`):**
   - **Per-packet retry on `receipt-invalid`:** When packets 1..k-1 pass and packet k fails only receipt framing, allow re-running just packet k bound to the same export SHA rather than discarding the entire 5-packet run.
   - **Ignore preamble `Verdict:` lines before `BEGIN_REVIEW_RECEIPT`:** Prevent benign prose lines before the receipt start marker from triggering `receipt-invalid` when the terminal 5-line receipt frame itself is valid.
   - **Local fix-cycle delta review:** Allow a 1-packet targeted delta review for small local fixes (e.g., `<= 3` files) on top of a reviewed parent commit with 1–2 low-severity findings, not only after PR publication.
   - **Higher default `packetConcurrency` (3–5)** for Direct-CLI reviews where rate limits allow.
4. **Composite Driver CLI Subcommands (`delivery-cli.mjs`):**
   - Provide single-command `gate-capture`, `pr-watch`, and `finish-preflight` helpers so Drivers do not hand-roll shell/python wrappers or poll sequentially.

## Hard Invariants

- Never skip or weaken exact-SHA binding, zero-waiver coverage, whole-file proof (Level 2), or fail-closed verification on any code-bearing commit.
- Checkbox-child fast path applies **only** when `proveTaskCompletion` proves the sole diff against the gate-verified parent is `tasks.md` checkboxes.
- Per-packet retries must bind to the exact same `exportSha256`, `head`, and `configurationSha256` with fresh isolated reviewer sessions.

## Non-Goals

- Weakening CI or Aikido Deep Review gates on GitHub.
- Replacing OpenSpec `tasks.md` as the sole mutable task authority.

## Done Looks Like

- Full `npm test` wall-clock time reduced by `>= 40%`.
- Independent Goal Contract gates run in parallel via one `delivery-cli.mjs` command.
- Checkbox-only child commits verify in seconds without re-running `npm test` / `npm run build` / `Hermes`.
- A single-packet `receipt-invalid` failure or 1–3 file local fix no longer discards an entire 5-packet review.
