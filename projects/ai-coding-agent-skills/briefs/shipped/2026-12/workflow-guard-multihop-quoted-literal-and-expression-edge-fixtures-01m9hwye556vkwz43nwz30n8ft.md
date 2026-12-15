---
title: Change Brief — Pin Multi-Hop Quoted-Literal and Expression Edge Fixtures in Workflow Guard
type: brief
project: ai-coding-agent-skills
slug: workflow-guard-multihop-quoted-literal-and-expression-edge-fixtures
change_id: workflow-guard-multihop-quoted-literal-and-expression-edge-fixtures-01m9hwye556vkwz43nwz30n8ft
github_issue: 583
lane: shipped
status: shipped
stage: merged
prs: "584, 587"
worktree_head: e13893a33b65628277a77e5b675e100bca662ff6
next_action: "Squash-merged PR #584 at e13893a3; awaiting W74-A and W74-B for batched Wave 74 Archive PR"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/workflow-hardening.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: e13893a33b65628277a77e5b675e100bca662ff6
receipt_sha256: none
summary: "Restored 5-job multi-hop quoted-literal workflow-guard fixture and pinned scanner token-polarity behavior for comparison and function-argument edge forms (Issue #583, PR #584 at e13893a3, Archive PR #587 at 36467318)"
---

# Change Brief: Pin Multi-Hop Quoted-Literal and Expression Edge Fixtures in Workflow Guard

## Goal

Close PR #577 (Wave 73-C `#576`) Claude Opus 5.5 R1 low findings #1 and #2 in `tests/workflow-hardening.test.mjs`:

1. **Restore the 5-job multi-hop quoted-literal regression fixture:**
   - Add a synthetic 5-job multi-hop graph (`conditional -> a -> build -> verify -> deploy` where `build` has `if: contains('success()', 'success')` and produces zero violations) so multi-hop propagation parity with quoted literals is explicitly tested alongside the single-hop `conditional -> M -> deploy` test (closing PR #577 R1 low finding #2).
2. **Pin scanner token-polarity behavior on comparison and function-argument forms:**
   - Add a brief clarifying comment above the status-call scanner plus focused synthetic fixtures pinning the intended token-polarity behavior for comparison expressions (e.g. `!(failure() == false)`, `cancelled() != true`) and status calls inside function arguments (`!contains(x, failure())`) so future edits cannot silently shift edge-case classification (closing PR #577 R1 low finding #1).
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/workflow-guard-multihop-quoted-literal-and-expression-edge-fixtures-01m9hwye556vkwz43nwz30n8ft/` (`skip_specs: true`).

## Scope

1. `tests/workflow-hardening.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Runs strictly offline in `< 1s` with zero new external npm dependencies.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `scripts/**`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/native-test-scheduling.test.mjs`, `tests/delivery-operations*.mjs`, `tests/pages-parity.test.mjs`, `tests/ci-supply-chain.test.mjs`, or `tests/implementer-sandbox.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 74).

## Done Looks Like

- `node --test tests/workflow-hardening.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.
