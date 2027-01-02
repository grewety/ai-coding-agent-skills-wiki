---
title: Change Brief — Unblock review-inputs fileLimit for large modified test files
type: brief
project: ai-coding-agent-skills
slug: unblock-review-inputs-file-limit-and-large-test-diffs
change_id: unblock-review-inputs-file-limit-and-large-test-diffs-01mbadrttnrz4mc1v8ym8wyq5w
github_issue: "1322"
track: loop-improvement
priority: 12
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/run-implementer.mjs, tests/review-candidate.test.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: contained-independent-review
lane: shipped
status: shipped
stage: pr-open
prs: "1325, 1326"
next_action: "Watch PR #1325 CI checks and merge once green"
worktree_head: 9f66ab938b298da308a67a488b3198e8e889f7d7
updated: 2027-01-02
shipped_date: 2027-01-02
shipped_commit: b0925d0797edc9ef2c57557bd0c038ecdae6d299
review_gates_required: none
receipt_sha256: none
summary: "Review oversized top-level tests/*.mjs diffs via full-source scan with bounded change hunks"
---

# Change Brief: Unblock review-inputs fileLimit for large modified test files

> **Wave 66 Evidence:** During `#1318` Stage 2, `review-candidate.mjs --prepare` failed fail-closed at `review-inputs.mjs:308` (`run-implementer.mjs:57` `fileLimit = 128 * 1024`) solely because pre-existing test files on `main` (`tests/delivery-operations-wave-train.mjs` `169,404 B`, `tests/delivery-operations.test.mjs` `164,461 B`) exceeded `128 KiB`, forcing an ad-hoc static zero-tool `claude -p` wrapper (`run-1318-stage2-r2.mjs`) instead of the standard `review-candidate.mjs` flow.

## Goal

Update `review-inputs.mjs` (`autonomous-implementation-review`) so changed files exceeding the `128 KiB` inline full-file limit (especially large multi-suite `tests/*.mjs` files) no longer abort `review-candidate.mjs --prepare`: support deterministic diff/hunk-bounded context extraction (or controlled larger test-file allowance) within total packet byte budgets while preserving fail-closed binary, symlink, secret, and out-of-root containment checks.

## Scope

- `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs`, `run-implementer.mjs`, `tests/review-candidate.test.mjs`, `contained-independent-review` spec, and mechanical companions.

## Hard Invariants

- Preserve fail-closed symlink/traversal, binary-file, secret-redaction, and packet byte-ceiling guarantees; never silently drop modified diff hunks from reviewer visibility.

## Non-Goals

- Bypassing `review-candidate.mjs` packet preparation or weakening read-only review verification.

## Done Looks Like

- Candidates modifying small hunks in `tests/delivery-operations-wave-train.mjs` (`169 KB`) or `tests/delivery-operations.test.mjs` (`164 KB`) prepare and execute cleanly through `review-candidate.mjs` without custom static review scripts.
