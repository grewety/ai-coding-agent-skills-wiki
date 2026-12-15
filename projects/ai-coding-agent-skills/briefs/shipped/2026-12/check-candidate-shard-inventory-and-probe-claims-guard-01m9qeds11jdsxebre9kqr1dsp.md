---
title: Change Brief — Candidate Shard-Weights Inventory Guard, Single-Operator Probe-Claims Filter & Backticked Pitfalls Tag Support
type: brief
project: ai-coding-agent-skills
slug: check-candidate-shard-inventory-and-probe-claims-guard
change_id: check-candidate-shard-inventory-and-probe-claims-guard-01m9qeds11jdsxebre9kqr1dsp
github_issue: 912
prs: "915, 916"
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, AGENTS.md, skills/delivery-operations/AGENTS.md, CHANGELOG.md, README.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/test-shard.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-preflight-automation
next_action: "Driver A implementing #912 in linked worktree"
worktree_head: 3cc7830a4b618b986ecb4975ae187d04b9e67264
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 5220f2482b403af463817b2f052a0a2b771d17ca
receipt_sha256: none
summary: "Added 1-2ms shard-weights inventory check in check-candidate.mjs, single-operator _probe-only claims scaffold filter in wiki-claims.mjs/doctor, backticked external pitfalls tag recognition and logs/wave-recaps/*.md check allowance in wiki-delivery-sync 1.23.0 / delivery-operations 1.30.0 (#912, PR #915, Archive #916)"
---

# Change Brief: Candidate Shard-Weights Inventory Guard, Single-Operator Probe-Claims Filter & Backticked Pitfalls Tag Support

## Goal

Eliminate three real Wave 128 friction sources permanently in code (`check-candidate.mjs`, `wiki-claims.mjs`, and `wiki-wave-recap.mjs`), consolidating and superseding `wave-schema-error-01m9pb6000jrzznnx7vdt1ne49`.

## Scope

1. **Shift-Left Calibrated `tests/*.test.mjs` Inventory Check in `scripts/check-candidate.mjs`:**
   - Verify in `< 5ms` inside `check-candidate.mjs` that the repository's `tests/*.test.mjs` directory inventory matches the calibrated `win32` and `darwin` tables in `scripts/shard-weights.json` (matching `tests/test-shard.test.mjs:443`), failing with an actionable hint to either import new test modules as `tests/<module>.mjs` from an existing calibrated `tests/*.test.mjs` suite or calibrate `scripts/shard-weights.json`—catching uncalibrated test-file additions locally before independent review or CI.
2. **Single-Operator `_probe`-Only `claims` Branch Tolerance (`wiki-claims.mjs`):**
   - Refine `claimProjectConfigured(root, project)` so a qualification scaffold branch (`refs/remotes/origin/claims` or `refs/heads/claims`) containing only `claims/README.md` / `claims/_probe/**` (with zero project claim records, `wiki.claimRemote` unset, no `refs/wiki-claims/` refs, and `owners` absent from working/staged/HEAD `PROJECT.md`) does NOT force an ownerless single-operator project into shared-lease mode, while preserving 100% of shared custody whenever `owners:`, `wiki.claimRemote`, `refs/wiki-claims/`, or real claim ledger records exist.
3. **Backticked `` `[external]` `` Pitfall Tag Recognition & `logs/wave-recaps/*.md` Check Allowance (`wiki-wave-recap.mjs`, `wiki-check.mjs`):**
   - Inspect raw rule text (outside fenced code blocks) alongside `markdownOutsideCode` in `parsePitfallRules` so inline-code-formatted `` `[external]` `` tags in `runbooks/pitfalls.md` are recognized as tracked `[external]` rules rather than stripped by `markdownOutsideCode`.
   - Exempt `wave-recap --write-recap` Markdown summaries under `logs/wave-recaps/<project>/<wave_id>.md` from `wiki-check.mjs` `[log-location]` (`logs/YYYY-MM/YYYY-MM-DD-<slug>.md`) rejection so `--write-recap` outputs pass `wiki-check --strict` out of the box.
4. **Specs & Offline Regression Tests:**
   - Update `delivery-wiki` (keeping projected `openspec/specs/delivery-wiki/spec.md <= 36,000 B` by concisely tightening an existing requirement) and `delivery-preflight-automation` specs and add offline tests in `tests/test-shard.test.mjs`, `tests/delivery-operations-briefs.test.mjs`, and `tests/delivery-operations.test.mjs`.

## Hard Invariants

- Projected `openspec/specs/delivery-wiki/spec.md <= 36,000 B` (`0` `headroomAlerts`).
- Zero weakening of multi-writer shared-roster lease custody when `owners:` or real claim records exist.

## Non-Goals

- Modifying `README.md` layout or `scripts/check-candidate-contracts.mjs` (owned by parallel Wave 129 `streamlined-egm-style-readme-and-specialized-docs-split-01m9q9jcat5yeznzdd7tmxt1np`).

## Done Looks Like

- `check-candidate.mjs` catches uncalibrated `tests/*.test.mjs` additions locally in `< 5ms`, single-operator vaults with `_probe`-only `claims` branches work without manual negative refspecs, and `wave-recap` recognizes both `[external]` and `` `[external]` `` tags cleanly.
