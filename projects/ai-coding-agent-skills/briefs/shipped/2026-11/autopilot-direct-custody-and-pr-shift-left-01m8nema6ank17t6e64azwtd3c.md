---
title: Change Brief — First-Class Direct-Edit Custody (schemaVersion 2), Attachment Deduplication, Portable pr-watch & Pre-PR Aikido Shift-Left
type: brief
project: ai-coding-agent-skills
slug: autopilot-direct-custody-and-pr-shift-left
change_id: autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c
github_issue: 114
lane: shipped
status: shipped
stage: publishing
prs: "115, 117"
worktree_head: 28ea8aa6ca744937d5183dfbcc2ecc4ca9b73ee6
next_action: "Implementation PR #115 merged (e27bdbb); watching 100% record-only Archive Closure PR #117 (Aikido check code passed, 0 threads) + Pages parity"
depends_on: test-suite-in-process-speedup-and-hygiene-01m8ky0ahcn8q6yameqegxt4q2
scope_paths: skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, .claude-plugin/marketplace.json, README.md, AGENTS.md, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, docs, openspec/specs, tests
scope_specs: openspec-integration, contained-independent-review, lossless-closeout-evidence, delivery-preflight-and-parity
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 42146288
receipt_sha256: 384457d2658414c6bed0b038eb5343d24e22a2e777ff4968125ee4489cbd7485
summary: "Shipped schemaVersion 2 direct-edit custody, attachment dedup, and portable pr-watch (12.15 USD settled)"
---

# Change Brief: First-Class Direct-Edit Custody (`schemaVersion: 2`), Attachment Deduplication, Portable `pr-watch` & Pre-PR Aikido Shift-Left

## Goal

Eliminate the largest remaining post-`#107` runtime and reliability friction points uncovered by live telemetry on [[delivery-preflight-codex-qualification-and-closeout-hardening-01m8khys05r8g50b0zxz31zqbd]] (`#104`) and [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]] (`#107`): promote **Direct-Edit Autopilot Custody** to a first-class `schemaVersion: 2` closeout path (retiring ad-hoc `finish-instructions.md` scripts and `schemaVersion: 1` `bootstrapDisposition` waivers), auto-deduplicate redundant `request.attachments` in `review-candidate.mjs` (preventing `+55%` packet inflation), make `pr-watch` compatible with Ubuntu LTS `gh 2.45` while returning unresolved GraphQL `reviewThreads` in the same readback, and shift Aikido SAST/Deep-Review checks left before opening a PR so `finish` drops from `~65m` to `~15–20m`. **Fail-closed alternative:** reject any closeout lacking exact-SHA candidate, gate, detached-review, and integrated-`main` hash custody, keep `review-candidate.mjs` workspace separation mandatory (`separate(worktree, reviewerWorkspace)`), and pause `finish` whenever an unresolved PR review thread or non-zero check remains.

## Empirical Motivation (`#104` & `#107` Runtime Audit)

1. **`finish` Phase Bottleneck (`65m` = `27%` of `#107` active runtime) & `gh 2.45.0` Incompatibility:**
   - In `evidence-cli.mjs`, duplicate check-run disambiguation invokes `gh api --paginate --slurp`, which fails on Ubuntu 24.04 LTS's packaged `gh 2.45.0` (`--slurp` requires `gh 2.48+`), forcing the Driver to write a `/tmp` `gh` wrapper shim at runtime.
   - `pr-watch --settle-all` watches `statusCheckRollup` check runs only, leaving asynchronous Aikido PR review threads invisible until a separate manual GraphQL query runs.
   - Four subtle cross-module edge cases on PR `#108` were caught *after* remote PR push by Aikido Deep Review (`2` remote round-trips + `3` extra review packets = `~42m` wall time), while Aikido Opengrep SAST repeatedly flagged local serverless CLI `fs` helpers (`6` false-positive threads).
2. **Self-Hosted Bootstrap Friction (`schemaVersion: 1` Waivers & Detached Workspace Footgun):**
   - Both `#104` and `#107` had to bypass `$openspec-delivery finish` with custom `finish-instructions.md` scripts and `schemaVersion: 1` `bootstrapDisposition` receipts because `finish-readiness.mjs`, `protected-finish.mjs`, and `change-guard.mjs receipt` (`schemaVersion: 2`) still assume `openspec-worker-runtime: exclusive` checkpoints (`deliveryAccepted: true`) rather than verifying direct-edit Autopilot custody (`replayDirectEditCustody` + detached Direct-CLI `status.json` + exact-SHA `captureGateBundle`).
   - During `#107`, running `review-candidate.mjs` via the older `~/.agents` skill before `#107`'s own settlement shipped locked `$22.50` of unsettled phantom budget (`3h 51m` overnight ceiling pause), and `worker.identity.workspace` still requires manual detached `/tmp` clone plumbing on every candidate/PR-fix/closure review.
3. **Silent Packet Inflation (`14 -> 9` Packets = `+$12.50` Hold) & Non-Reporting Reviewer Cost Bounds:**
   - Listing already-changed `63 KB` + `29 KB` spec files in `request.attachments` duplicated `123 KB` into every packet (`candidate-review-01`: `14` packets / `$35.00` instead of `9` packets / `$22.50`), tripping the automatic spend cap pre-launch.
   - Reviewers with `costControl: "external-bound-required"` (such as `grok` and `agy`, which do not emit `total_cost_usd`) retain full `maxBudgetUsd × packets` holds on settlement; `delivery-preflight.mjs` does not yet surface expected post-settlement hold impact for non-reporting vs. reporting reviewers.

## Scope

1. **First-Class Direct-Edit Autopilot Custody (`schemaVersion: 2`) & Candidate-CLI Preference (`openspec-delivery`):**
   - Extend `finish-readiness.mjs`, `protected-finish.mjs`, and `change-guard.mjs receipt` (`schemaVersion: 2`) to accept verified **Direct-Edit Autopilot Custody** (`replayDirectEditCustody` + stream-verified detached Direct-CLI `status.json` with `zeroWaiver: true` + exact-SHA `captureGateBundle`) alongside `openspec-worker-runtime: exclusive`, eliminating `schemaVersion: 1` `bootstrapDisposition` overrides on routine Autopilot releases.
   - Document and wire candidate-worktree script execution (verified outside `$WT` via clean detached snapshot) when a repository modifies `openspec-delivery` or `autonomous-implementation-review` itself, while keeping `install:local --update` strictly post-merge.
2. **Detached Reviewer Workspace Automation, Non-Destructive Trash Quarantine (`mv` over `rm -rf`), Attachment Deduplication & Preflight Cost-Hold Readout (`autonomous-implementation-review` / `delivery-preflight.mjs`):**
   - In `review-candidate.mjs --prepare`: automatically deduplicate any `request.attachments` path already included in the candidate diff/packet inventory (emitting a machine-readable `deduplicatedAttachments` field instead of duplicating bytes across packets), and support `--auto-detached-workspace` (retiring superseded detached clones via non-destructive same-filesystem `fs.rename` to an `0700` `openspec-trash/obsolete-<change>-<ts>-*` staging folder rather than `rm -rf` so sandboxed Auto-review policies never block cleanup).
   - In `delivery-preflight.mjs`: report whether the pinned reviewer emits native cost telemetry (`costSettlement: "reported" | "retained-upper-bound"`) so `grok`/`agy` `maxBudgetUsd` sizing against `maxTotalUsd` is visible in `0.12s` preflight.
3. **Portable `gh 2.x` `pr-watch`, Optional `SKIPPED` Check Settlement, GraphQL `reviewThreads` Readback & Pre-PR Shift-Left (`evidence-cli.mjs` / `docs/`):**
   - Replace `gh api --paginate --slurp` in `evidence-cli.mjs` with `gh 2.45`-compatible `--paginate --jq '.check_runs[]'` NDJSON parsing (with regression coverage for multi-page check-run responses without `--slurp`), and map `COMPLETED` / `SKIPPED` (and `NEUTRAL`) check conclusions deterministically (preserving fail-closed required-check enforcement while allowing optional checks such as `Aikido Security: Deep Review` on test-only or record-only PRs to settle without spurious `state: "unverified"`).
   - Include unresolved GraphQL `reviewThreads` (`totalUnresolved`, thread IDs, comment URLs, `isOutdated`, and commit OIDs) directly in `pr-watch` JSON output so check settlement and review-thread inspection happen in a single deterministic call.
   - Add optional pre-PR local SAST/review hook support in `delivery-preflight.mjs` / `openspec-delivery` references so local scanners run before `gh pr create`, and synchronize `1.14.9` / `0.29.7` / `1.19.7` versions and current documentation across `SKILL.md`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `skills/*/AGENTS.md`, and `docs/`.

## Hard Invariants

- Keep all skill packages `<= 50` files, all script files `<= 65,536` bytes, and all promoted `openspec/specs/*/spec.md` files `<= 63,488` bytes.
- Never weaken `separate(worktree, reviewerWorkspace)` independence, exact-SHA gate/review bindings, or fail-closed cost settlement.
- Keep `pr-watch` strictly read-only (`0` mutations, `0` automatic thread resolutions without explicit operator disposition on false positives).

## Non-Goals

- Auto-ignoring SAST or Deep-Review false positives without an explicit operator Decision Card.
- Modifying `run-implementer.mjs` worker adapters (covered separately in [[agy-implementer-qualification-01m8gvt1jgb0hjps603gqzqfcn]]).

## Done Looks Like

- An Autopilot change (`propose-to-finish-ready`) runs through standard `finish-readiness` and `protected-finish` to a `schemaVersion: 2` `receipt.json` with zero manual bootstrap waivers.
- `pr-watch --settle-all` runs cleanly on `gh 2.45+` without `--slurp` and reports both check runs and unresolved GraphQL `reviewThreads`.
- Redundant `request.attachments` no longer inflate packet counts, and all 6 repository gates + detached Direct-CLI candidate review pass with `0` findings.
