---
title: Change Brief — Allow Tracked Pre-Existing Synthetic Paths in Review Export Preflight
type: brief
project: ai-coding-agent-skills
slug: review-preflight-synthetic-fixture-allowlist
change_id: review-preflight-synthetic-fixture-allowlist-01m95ex2ctgb5wp479pf33v633
github_issue: 274
prs: "275, 276"
lane: shipped
status: shipped
stage: pr-open
next_action: "Monitor PR #275 3-OS CI and Aikido; squash-merge and run fast-path archive PR once green"
worktree_head: 0e6afaedaca5c93b5a612f72142e7632e935e8e9
priority: 9
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, tests/low-touch-review.test.mjs, tests/review-direct.test.mjs, .claude-plugin/marketplace.json, README.md, docs/claude-installation.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-preflight-automation
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: a59ecb9ffe362544b58742b48dc1e196fd824f88
receipt_sha256: none
summary: "Broadened tracked-test synthetic fixture allowance in review-preflight.mjs with fail-closed operator-root and unanchored home-owner checks, whole-repo parity tests, and synchronized 0.38.2/1.28.2 versions (PR #275 + archive PR #276, Closes #274)"
---

# Change Brief: Allow Tracked Pre-Existing Synthetic Paths in Review Export Preflight

## Goal

Fix `review-preflight.mjs` (`host-path-redaction` check around lines 743–750) so `review-candidate.mjs --prepare` does not false-reject tracked test preimages/postimages containing pre-existing synthetic fixture literals (such as drive-letter workspace paths `c:/workspace/checkout`, `c:/sibling/checkout`, `c:/a`, or synthetic example-home paths) while continuing to fail closed on any real operator host path, username, or non-test absolute path.

## Problem Statement

Consolidates Wave 5 `wave-recap` findings (`wave-schema-error-01m94acz00sgzppbppk3th8tqk`, `wave-headroom-near-miss-01m94acz00pc2hwwr45weg69xj`, `wave-security-finding-01m94acz00wyg9rv1vesth67xg`, `wave-governance-observation-01m94acz00q87ecqqb3z7vawmz`):

- In both Wave 5A (`#229`) and Wave 5B (`#230`), `review-candidate.mjs --prepare` rejected candidate exports before model launch with `"Review export contains an unclassified host path"` because `review-preflight.mjs:746-748` only exempted a tiny hardcoded list of synthetic prefixes (`alice`, `bob`, `example`, `c:/other`, `d:/private/rules`), tripping on already-committed synthetic paths in `tests/delivery-operations.test.mjs`, `tests/documentation.test.mjs`, and `tests/herdr-pane-state.test.mjs` (`c:/workspace/checkout`, `d:/workspace/checkout`, `c:/sibling/checkout`, `c:/a`).
- Also note Wave 5's `headroom_near_miss` (parallel 20–30m native Windows/macOS runs) is directly addressed by Wave 6 (`native-fixture-subprocess-reduction-01m95cdb6t8ttsp441r0rb5cpm` and `windows-defender-process-exclusions-01m95cdb2me0nt916edxptjkr5`), and Wave 5's Windows Codex elevated-sandbox observation is documented in `docs/worker-runtime.md`.

## Scope

1. Broaden the synthetic-fixture classification in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs` so tracked test files (`base/tests/**` and `target/tests/**`) distinguish real operator host paths (matching actual `os.homedir()`, `os.userInfo().username`, `process.env.USERPROFILE`, `process.env.APPDATA`, `process.env.LOCALAPPDATA`, or non-synthetic user homes) from benign tracked synthetic test paths (`c:/workspace/...`, `d:/workspace/...`, `c:/sibling/...`, `c:/a`, synthetic example-home placeholders, etc.).
2. Add deterministic unit tests in `tests/low-touch-review.test.mjs` covering both real host-path rejection (fail-closed) and benign pre-existing synthetic test fixtures (`c:/workspace/checkout`, `c:/a`, `tests/documentation.test.mjs`).
3. Keep both packages within `50` files with byte-identical shared scripts and `addedFindings: 0` under Hermes `skills-guard`.

## Hard Invariants

- Never weaken host-path rejection for non-test files or for any path referencing the actual host user/home/AppData/temp root.
- Preserve `autonomous-implementation-review` `50/50` file cap, `openspec-delivery <= 50` files, byte-identical shared scripts, and `openspec-integration/spec.md <= 45,000` bytes.

## Non-Goals

- Disabling host-path redaction or weakening export custody checks.

## Done Looks Like

- `review-candidate.mjs --prepare` succeeds cleanly on candidates modifying `tests/delivery-operations.test.mjs`, `tests/documentation.test.mjs`, and `tests/herdr-pane-state.test.mjs` without false `"unclassified host path"` failures, while still rejecting real host paths in tests and all absolute host paths outside `tests/`.
