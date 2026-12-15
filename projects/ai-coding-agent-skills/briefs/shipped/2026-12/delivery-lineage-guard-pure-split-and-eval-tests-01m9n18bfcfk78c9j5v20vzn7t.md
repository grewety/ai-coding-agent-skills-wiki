---
title: Change Brief — Extract Pure Lineage/Guard/Readiness Helpers into delivery-evaluation and Add Direct Negative Unit Tests (A1 Phase 2C)
type: brief
project: ai-coding-agent-skills
slug: delivery-lineage-guard-pure-split-and-eval-tests
change_id: delivery-lineage-guard-pure-split-and-eval-tests-01m9n18bfcfk78c9j5v20vzn7t
github_issue: 818
lane: shipped
status: shipped
stage: merged
prs: "819, 821"
worktree_head: b15d7cb2024b3da099c54b5a776d53abaca750f7
next_action: "PR #819 merged at b15d7cb2; awaiting PR #820 merge for batched OpenSpec archive"
track: loop-improvement
priority: 94
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/claude-installation.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/protected-finish.test.mjs, tests/delivery-preflight.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: b15d7cb2024b3da099c54b5a776d53abaca750f7
receipt_sha256: none
summary: "Extracted pure lineage/guard/readiness predicates out of pr-fix-lineage/change-guard/finish-readiness (<34.7 KB each) into delivery-evaluation and delivery-policy (+0 files, 45/46 preserved), added 10 direct unit tests, and bumped openspec-delivery/openspec-development to 1.24.21"
---

# Change Brief: Extract Pure Lineage/Guard/Readiness Helpers into `delivery-evaluation.mjs` & Add Direct Negative Unit Tests (`A1` Phase 2C)

## Goal

Finish `openspec-delivery` script headroom relief (where 3 remaining monoliths sit at `39.6–40.0 KB`) with `+0` new packaged files (staying at `45/46`, keeping 1 file slot in reserve) and close Wave 109-A Opus 5.5 R1's sole advisory:

1. **Extract pure lineage/guard/readiness predicates into existing `delivery-evaluation.mjs` (`15,377 B`, `+0` files, zero `fs`/process sinks):**
   - Move cohesive pure evaluation/validation helpers out of `pr-fix-lineage.mjs` (`39,976 B`), `change-guard.mjs` (`39,913 B`), and `finish-readiness.mjs` (`39,630 B`) into `delivery-evaluation.mjs` so all three drop comfortably below `35,000 B` while `delivery-evaluation.mjs` stays comfortably below `35,000 B`.
   - Maintain cycle-free ESM imports, zero `fs`/process sinks in `delivery-evaluation.mjs`, and 100% export/re-export compatibility for all callers and tests.
2. **Add direct negative unit tests for `delivery-evaluation.mjs` pure helpers (Wave 109-A R1 advisory):**
   - Add concise direct unit tests (including rejection paths) in `tests/protected-finish.test.mjs` and/or `tests/delivery-preflight.test.mjs` covering the extracted pure predicates in `delivery-evaluation.mjs` (`verifyCheckpointIdentity`, `verifyCheckpointGrant`, `verifyReviewBinding`, `verifyCompletionReview`, `verifyPublicationReadiness`, `verifyFinishIssue`, `verifyHandoverRequest`, `verifyHandoverIdentity`, `verifyHarnessAttachment`, `verifyReviewLocations`, `delegatedAuthority`, `verifyFinishLineage`, `companionChanges`, `verifyCompanionChanges`, plus newly extracted lineage/guard/readiness predicates).
3. **Synchronize versions, package inventories, and companion guides:**
   - Bump `openspec-delivery` and `openspec-development` from `1.24.20` to `1.24.21` across `SKILL.md` (version line only — do NOT alter `openspec-delivery/SKILL.md` body), `.claude-plugin/marketplace.json`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `README.md`, `CHANGELOG.md`, companion guides (`docs/`), and packaging/release-notes tests.

## Scope

1. `skills/software-development/openspec-delivery/**` (`45/46` files unchanged, `+0` files)
2. Companion version pins (`.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `docs/*.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`)
3. Unit tests (`tests/protected-finish.test.mjs`, `tests/delivery-preflight.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/delivery-lineage-guard-pure-split-and-eval-tests-01m9n18bfcfk78c9j5v20vzn7t/`

## Hard Invariants

- Keep `openspec-delivery` at `45/46` packaged files, keep `openspec-delivery/SKILL.md` untouched apart from `version: 1.24.21`, keep shared `low-touch-policy.mjs` untouched / byte-identical across packages, and keep all scripts with uniform 2-space indentation well below `46,000 B` warn / `50,000 B` cap.
- Zero `fs`/process sinks in `delivery-evaluation.mjs`; maintain cycle-free ESM imports.
- **STRICTLY DISJOINT FROM WAVE 110-A:** Do NOT touch `scripts/check-candidate.mjs`, `scripts/check-candidate-contracts.mjs`, `scripts/validate-openspec-metadata.mjs`, `skills/autonomous-ai-agents/**`, `tests/check-candidate.test.mjs`, `tests/openspec-metadata.test.mjs`, or `openspec/specs/**`.

## Done Looks Like

- Targeted delivery/packaging test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.
