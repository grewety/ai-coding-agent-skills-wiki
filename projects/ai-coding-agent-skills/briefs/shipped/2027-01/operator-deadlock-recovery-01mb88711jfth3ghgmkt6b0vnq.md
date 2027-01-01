---
title: Change Brief — Recover stalled delivery with operator-selected additional cycles
type: brief
project: ai-coding-agent-skills
slug: operator-deadlock-recovery
change_id: operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq
github_issue: "1302"
scope_specs: openspec-planning-and-freeze, contained-independent-review, delivery-preflight-automation
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/, skills/software-development/openspec-delivery/, openspec/specs/openspec-planning-and-freeze/spec.md, openspec/specs/contained-independent-review/spec.md, openspec/specs/delivery-preflight-automation/spec.md, tests/approach-convergence.test.mjs, tests/orchestration-corrections.test.mjs, tests/review-candidate.test.mjs, tests/review-direct-receipts.test.mjs, tests/operator-workflow.test.mjs, tests/delivery-preflight.test.mjs, tests/low-touch-delivery.test.mjs, tests/low-touch-review.test.mjs, skills/autonomous-ai-agents/AGENTS.md, skills/software-development/AGENTS.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, .agents/plugins/marketplace.json, .cursor-plugin/marketplace.json, plugin.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, docs/openspec-operator-runbook.md, docs/openspec-review-configuration.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/external-verification.test.mjs, tests/openspec-routing.test.mjs
lane: shipped
priority: 1
status: shipped
stage: finish
prs: "1303, 1304"
next_action: "PR #1303 (0d6d04f5) passed Ubuntu and macOS CI and 8/12 Windows shards, but failed 4 Windows shards (3/12, 9/12, 10/12, 11/12) on two Windows-only test issues: (1) tests/low-touch-review.test.mjs:1266 skipped chmod(entryFile, 0o400) on win32 before sealed readClosed check; (2) tests/delivery-runtime-setup.mjs:43-44 sets XDG_CONFIG_HOME outside USERPROFILE without APPDATA/LOCALAPPDATA, tripping resolveRecordsLayout private-profile guard when recoveryBoundary runs on local commands. Decision Card AT pending operator approval for bounded PR-fix commit; #1301/#1289/#1300 remain held."
worktree_head: 0d6d04f51dee5ef1d715eb416def488a62416686
updated: 2027-01-01
depends_on: none
shipped_date: 2027-01-01
shipped_commit: a8e2e1a89c96b001660d11887f642021868e073b
review_gates_required: none
receipt_sha256: c868ead3e91096c9ff1d2ba3631797637596ca217249ccff54eda2b41a155c30
summary: "Add operator-selected deadlock recovery cycles, Low-finding deferral custody, and replay/status closure"
---

# Change Brief: Recover stalled delivery with operator-selected additional cycles

## Goal

Let the operator request a bounded way forward whenever delivery stalls, including after a correction or review limit is reached. Let the operator choose how many additional cycles to authorize. Keep useful local work moving when the only remaining issue is advisory, while ensuring the issue is fixed before publication.

The first case is [[explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m]] (charter correction, #1301). The operator requested two further cycles. The fourth review found a real wording issue, F4. The intended version is already determined by the repository packaging rules. Name the Claude marketplace’s `openspec-development` entry as the reference for the five mirrors in the next authorized proposal edit. Keep F4 visible until independently verified.

## Scope

Provide one operator-facing recovery procedure for planning, implementation and review, including resumed work. Diagnose the actual stop and report which limits bind before asking for a decision. Show consumption, remaining time and spend, proposed additional cycles, new totals and what the next action would be. Report non-cycle blockers separately.

Allow a fresh, independent, read-only reviewer from another model family to assess whether the approach is sound, the remedy is feasible and a Low finding can safely wait. The reviewer must see the exact held inputs, findings and relevant project rules under an authorized disclosure. Require qualified routing and a recorded assessment. The operator owns the grant. An endorsement alone changes no authority.

Separate two decisions. A cycle grant adds a positive, finite operator-selected count to the named phase and explicitly covered review allowance. A finding disposition allows bounded local progress while a particular grounded Low issue remains open. Either may be requested independently. Reconcile the generic charter, selected proof replay, freeze, approval and dispatch checks so that a permitted deferral is preserved as such throughout. Keep ordinary clean approval distinct. Show the same disposition after restart.

For Wave 64, demonstrate the requested transition from three consumed corrections and four consumed planning rounds to ceilings of five and six respectively. Treat these numbers as an example. Show how a proposal fix can receive fresh validation, exact review and reapproval without losing the previous plan or implementation draft. Coordinate with the one-amendment design in #1301 to avoid competing grants. Keep the general policy and its verification independent of the held implementation.

## Hard Invariants

Only an authenticated, explicit operator decision may extend an exhausted allowance. Bind it to the exact change, phase, reviewed inputs, policy, evidence history, independent assessment, permitted actions, additional counts and expiry. Preserve all prior charges, findings, attempts and approvals. Consume each grant once across retries, crashes, concurrent claims and rotations. Never renew implicitly. A later request requires fresh evidence and a new decision.

Defer only a verified in-scope Low finding that leaves the goal, implementation, safety and acceptance unambiguous. Record the remedy, owner, evidence and closure gate. Keep it open without changing its severity or reporting a clean review. Require the fix and independent verification before publication. Keep the OpenSpec task record authoritative.

Do not extend time, cost, token, external disclosure, Git or publication authority by implication. Preserve exact approval for changed planning bytes. Fail closed on missing custody, substantive blockers, coverage gaps, security concerns, unclear scope or conflicting authority. A change cannot authorize itself. Support previously exhausted histories only after an independently verified policy is in effect.

## Non-Goals

No global ceiling increase, automatic retry loop, replacement identity to reset usage, blanket Low waiver, new reviewer credentials or model-specific dependency. No edits to historical receipts, no release authorization and no automatic resumption of unrelated held work.

## Done Looks Like

Replay the Wave 64 case offline. Show the original refusal, an independently authorized local continuation with F4 visibly open, the later wording fix, fresh review and exact reapproval, and refusal to publish while F4 remains unresolved. Prove a one-cycle grant, a two-cycle grant, a narrower grant, exhaustion and a second separately requested decision.

Test missing, forged, revoked, stale, replayed and concurrent grants, reviewer disagreement, higher severity, changed inputs and exhausted unrelated budgets. Verify identical decisions in live delivery, offline replay and Supervisor resume. Keep limits and transitions owned in validated code and queryable from the CLI. Update the product specifications, tests and guidance together.
