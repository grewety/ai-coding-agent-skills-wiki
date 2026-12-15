---
title: Change Brief — Unit-Scope Script Threshold Checks in check-candidate-contracts and Polish Wave 107 R2 Spec Qualifiers
type: brief
project: ai-coding-agent-skills
slug: w107-r2-contract-and-spec-clarity-polish
change_id: w107-r2-contract-and-spec-clarity-polish-01m9mxgfdez559wgvwf7ap5wy1
github_issue: 808
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "809, 811"
next_action: "PR #809 merged at fe429b39; awaiting W108-A merge for batched archive PR"
worktree_head: fe429b395d6ce8ef3c24b9c082691bbc480a5d84
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/check-candidate-contracts.mjs, tests/check-candidate.test.mjs, openspec/specs/delivery-wiki, openspec/specs/contained-independent-review, openspec/specs/native-test-scheduling
scope_specs: delivery-wiki, contained-independent-review, native-test-scheduling
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: fe429b395d6ce8ef3c24b9c082691bbc480a5d84
receipt_sha256: none
summary: Unit-scoped script threshold checks in check-candidate-contracts.mjs and restored 4 Wave 107 R2 spec qualifiers (<29.8 KB each)
---

# Change Brief: Unit-Scope Script Threshold Checks & Polish Wave 107 R2 Spec Qualifiers

## Goal

Close the remaining Wave 107 R2 / Archive R1 Claude Opus 5.5 low-severity advisories while staying 100% file-disjoint and spec-disjoint from Wave 108-A (`reviewer-monolith-pure-helper-split-01m9mxgfbkybd52c8jpzjjh8cg`):

1. **Tighten script-threshold scoping in `scripts/check-candidate-contracts.mjs` (`checkAgentLimits`, Wave 107-A R2 advisory):**
   - Currently `thresholds` skips only clauses explicitly mentioning `spec`/`projected`/`projection`/`archive`/`SKILL.md`/`character`, so unrelated future limits like `"Release train supervision warns at 34,000 bytes."` or `"The Supervisor warns at 30 minutes."` would still fail falsely.
   - Require either a script subject (`\bscripts?\b`) OR a standalone byte-threshold directive (e.g., matching `\bbytes?\b` or `\bKB\b` without non-script subjects, and never matching non-byte units like `minutes`, `seconds`, `hours`, `days`, `files`, `chars`) so time/count/unrelated-spec warnings never false-positive while keeping all script warnings/caps and standalone byte directives strictly enforced.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering `"The Supervisor warns at 30 minutes."` (passes), `"Release train supervision warns at 34,000 bytes."` (passes), plus existing negative script/standalone byte directives (fail).
2. **Restore 4 minor Wave 107-B R2 / Archive R1 spec wording qualifiers via concise `## MODIFIED Requirements` OpenSpec deltas (keeping all 3 specs strictly `< 29,800 B`):**
   - `openspec/specs/delivery-wiki/spec.md` (`29,663 B`): restore `approved` in `Finish initializing a vault` (`approved init writes`) and `presence` in `Offline host discovery` (`tool/multiplexer/SSH agent presence`).
   - `openspec/specs/contained-independent-review/spec.md` (`29,582 B`): restore `instead` in `Prepare/check` (so approach review checks plan inventory/charter/packet/ledger instead of candidate/closure diff) and `a declared containment limit, not a packet gap` in `Approach containment limitation classification`.
   - `openspec/specs/native-test-scheduling/spec.md` (`29,373 B`): restore `independently of the scheduler` and `without running tests` in `Duration-weighted test-file partitioning with hotspot separation`.

## Scope

1. `scripts/check-candidate-contracts.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec deltas + change artifacts under `openspec/changes/w107-r2-contract-and-spec-clarity-polish-01m9mxgfdez559wgvwf7ap5wy1/`

## Hard Invariants

- Do NOT edit `openspec/specs/**` directly (`main_spec_edits` rule); keep `0` standalone `\bMUST\b` tokens, `0` `spec-semantic-lint` errors, and all 3 projected specs strictly `< 29,800 B`.
- Do NOT touch `skills/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, or `tests/review-*` / `tests/claude-packaging.test.mjs` / `tests/well-known-skills.test.mjs` / `tests/release-notes.test.mjs` (100% disjoint from Wave 108-A with zero `sharedCompanions`).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
