---
title: Change Brief — PR-Watch Pending Aggregate Check Support and Delivery-Wiki Spec Polish
type: brief
project: ai-coding-agent-skills
slug: pr-watch-pending-aggregate-checks-and-delivery-wiki-spec-polish
change_id: pr-watch-pending-aggregate-checks-and-delivery-wiki-spec-polish-01m9awc3p345rpb6j1jzj3bscw
github_issue: "#351"
lane: shipped
status: shipped
stage: implementing
worktree_head: cb22df8d27b939bc3cd43af39a57f68759a3aca6
next_action: Driver W27-B implementing OpenSpec change and targeted gates in isolated worktree
track: loop-improvement
priority: 88
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/delivery-operations/release-train-supervisor, tests/pr-watch.test.mjs, tests/pr-watch-snapshot.test.mjs
scope_specs: delivery-wiki, openspec-protected-finish
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 4db08afe88b0dc3494569b0709cbb8bdd93e67f2
receipt_sha256: none
prs: "352, 353, 359"
summary: "Wave 27 shipped CWD-independent check-candidate + win32 shard rebalance + fast Driver gate rule (#352, 45a61e3), pr-watch pending aggregate-check support + delivery-wiki spec polish (#353, 73f8e3c), combined OpenSpec archive (#359, 4db08af), and wiki ASCII unknown-status hints + byte-exact recap idempotency + companions (0d733ac)"
---

# Change Brief: PR-Watch Pending Aggregate Check Support and Delivery-Wiki Spec Polish

## Goal

Fix the `pr-watch --settle-all` premature `unverified` exit when watching GitHub Actions workflows whose aggregate `verify` job has not started yet, and close the Wave 26-B / Archive Claude R1 low advisory on `delivery-wiki/spec.md`:

1. **Treat absent aggregate `requiredChecks` as `pending` while sibling checks are in flight (`skills/software-development/openspec-delivery`, `skills/delivery-operations/release-train-supervisor`, `tests/pr-watch.test.mjs`, `tests/pr-watch-snapshot.test.mjs`, `openspec-protected-finish` delta):**
   - In Wave 26, `delivery-cli.mjs pr-watch --settle-all` with `requiredChecks: ["verify", "Aikido Security: check code"]` exited `unverified: Check missing or ambiguous` at observation 2 (`22s`) because GitHub Actions only emits the `verify` aggregate job after all 10 matrix shards (`Verify skills (...)`) finish!
   - Update `pr-watch` (and `pr-watch-snapshot.mjs` if affected) so that when a required check name is not yet present AND at least one other check on the exact head is still `pending`/`queued`/`in_progress`, `pr-watch --settle-all` keeps polling as `pending` until either the check appears and settles, all checks settle without it (still failing closed with `unverified`!), or `timeoutMs` expires.
   - Add regression tests in `tests/pr-watch.test.mjs` and `tests/pr-watch-snapshot.test.mjs` covering (a) absent aggregate check while sibling matrix jobs are in-progress -> continues polling -> succeeds once aggregate job passes, and (b) absent aggregate check after all sibling jobs complete -> fails closed with `unverified`.
   - Keep EVERY `.mjs` script in `openspec-delivery` `<= 42,000 B` (`<= 44/50` files) and `release-train-supervisor` `<= 42,000 B` (`<= 21/50` files) with `script_sast_sinks: passed`.
2. **Restore fail-closed claim-recovery wording in `openspec/specs/delivery-wiki/spec.md` (closes W26-B / Archive R1 Low #1):**
   - Replace `"log automatic replacement only of expired Parked/Later/Next leases with no work in flight"` at line 444 with unambiguous fail-closed wording (`"automatically replace only expired Parked/Later/Next leases with no work in flight and log it"`) while keeping projected post-archive `delivery-wiki/spec.md <= 34,000 B`.
   - Tighten the `v1.10.3` `### Features` bullet in `CHANGELOG.md` (W26-B R1 Low #2).
3. **Patch version bumps & synchronized companions:**
   - Bump `openspec-delivery` (`1.24.8 -> 1.24.9`), `openspec-development` (`1.24.8 -> 1.24.9`), `release-train-supervisor` (`1.11.1 -> 1.11.2`), and `delivery-operations` (`1.16.3 -> 1.16.4`) across all synchronized companions (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).

## Problem Statement

Observed in Wave 26:
- `delivery-cli.mjs pr-watch --settle-all` failed closed in 22s on PR `#347` because GitHub Actions' `verify` aggregate job is only emitted after its 10 `Verify skills` matrix shards complete, forcing fallback to `gh pr checks --watch`.
- Wave 26-B and Archive Claude R1 both flagged ambiguous claim-recovery phrasing in `openspec/specs/delivery-wiki/spec.md` line 444.

## Scope

1. Update `pr-watch` (and `pr-watch-snapshot.mjs` if needed) + regression tests + `openspec-protected-finish` delta.
2. Restore claim-recovery fail-closed wording in `openspec/specs/delivery-wiki/spec.md` (`<= 34,000 B` post-archive).
3. Patch version bumps + synchronized companions.

## Hard Invariants

- Fail-closed preserved: if all observed checks finish and a required check is still missing or ambiguous, `pr-watch` MUST still return `unverified` (never silently pass).
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, every `openspec-delivery` and `release-train-supervisor` script `<= 42,000 B`, and `delivery-wiki/spec.md <= 34,000 B` post-archive.
- 100% disjoint from sibling Wave 27 brief `check-candidate-root-resolution-and-win3-shard-rebalance-01m9awc3m0j8fntdev6fa2qnp8` beyond declared `parallel_companions`.

## Non-Goals

- Modifying `scripts/check-candidate.mjs`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, or `openspec/specs/{native-test-scheduling,openspec-integration}`.

## Done Looks Like

- `delivery-cli.mjs pr-watch --settle-all` waits cleanly for deferred GitHub Actions aggregate `verify` checks while still failing closed when checks settle without them, `delivery-wiki/spec.md` restores unambiguous fail-closed claim-recovery wording `<= 34,000 B`, and all gates pass.
