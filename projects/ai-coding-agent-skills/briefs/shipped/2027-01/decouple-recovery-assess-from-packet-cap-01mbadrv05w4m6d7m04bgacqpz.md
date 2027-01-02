---
title: Change Brief — Decouple lightweight recovery assess settlements from 20-packet ceiling
type: brief
project: ai-coding-agent-skills
slug: decouple-recovery-assess-from-packet-cap
change_id: decouple-recovery-assess-from-packet-cap-01mbadrv05w4m6d7m04bgacqpz
github_issue: "1330"
track: loop-improvement
priority: 14
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/operator-recovery.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/operator-recovery.mjs, skills/software-development/openspec-delivery/scripts/low-touch-policy.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/low-touch-policy.mjs, tests/delivery-preflight.test.mjs, CHANGELOG.md, .claude-plugin/marketplace.json, plugin.json, .agents/plugins/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/marketplace.json, .cursor-plugin/plugin.json, README.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-integration
lane: shipped
status: shipped
stage: pr-open
prs: "1331, 1332"
next_action: "Watch PR #1331 CI checks and merge once green"
worktree_head: 78cabd8133cc9b558e12d9bf06e5c422403d2850
updated: 2027-01-02
shipped_date: 2027-01-02
shipped_commit: bdd0f6ebc80623ec32d642af91c7f9c04acfd906
review_gates_required: none
receipt_sha256: none
summary: Decouple verified zero-packet assess-control recovery assessments from the 20-packet execution review cap and clarify settlement accounting.
---

# Change Brief: Decouple lightweight recovery assess settlements from 20-packet ceiling

> **Wave 66 Evidence:** On `#1317`, resolving 17 iterative `charter-v1` findings (`F1..F17`) across 11 rounds consumed `11` review-ledger packets plus `9` `operator-recovery` `assess`+`settle` entries = `20/20` `packets`, hitting an unexpandable `blockers: ["packets"]` stop on `cycles-8` (`recovery-query-24-output.json`) even after all findings were fixed (`r11-fixed`).

## Goal

Prevent routine signed `operator-recovery` `assess` settlements (used to recover after `charter-v1` rounds) from burning half of a change's non-expandable `maxPackets: 20` resource ceiling: either exclude zero-execution `assess` control records from `packets` consumption OR support explicit signed `maxPackets` recovery grants via `low-touch-policy.mjs` / `operator-recovery.mjs` (both dual copies kept byte-identical).

## Scope

- Dual copies of `operator-recovery.mjs` and `low-touch-policy.mjs`, `openspec/specs/openspec-integration/spec.md`, `tests/delivery-preflight.test.mjs`, and mechanical companions.

## Hard Invariants

- Maintain fail-closed Ed25519 signature verification and anti-replay nonces on every recovery extension; keep dual copies of `operator-recovery.mjs` and `low-touch-policy.mjs` byte-identical.

## Non-Goals

- Removing resource ceilings on autonomous execution rounds or bypassing operator custody for real budget expansion.

## Done Looks Like

- Signed recovery cycles do not exhaust the `20`-packet execution review budget prematurely, and multi-round `charter-v1` recoveries preserve remaining packet headroom for Phase 2 + Stage 2 reviews.
