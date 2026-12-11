---
title: Change Brief — Add Static Workflow Guard for Skipped Indirect Ancestor Jobs
type: brief
project: ai-coding-agent-skills
slug: workflow-skipped-ancestor-deploy-guard
change_id: workflow-skipped-ancestor-deploy-guard-01m9hrawbx3ztnsm4n6ncyv096
github_issue: 569
lane: now
status: active
stage: implementing
prs: none
next_action: "Codex Driver (gpt-6.2-sol) implementing Wave 72-C (#569) in linked worktree"
worktree_head: 0f6b77ffb838e44e5fe57bd3c2f512262e4e1e51
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/workflow-hardening.test.mjs
scope_specs: none
updated: 2026-12-11
---

# Change Brief: Add Static Workflow Guard for Skipped Indirect Ancestor Jobs

## Goal

Permanently convert Wave 71's single high-severity independent-review catch (PR #564 / #560: `.github/workflows/publish-skills.yml` `deploy` lacked an explicit status function, so GitHub Actions implicit `success()` would have skipped live Pages deployment on every `push` to `main` whenever indirect ancestor `check_dispatch` was skipped — `actions/runner#491`) into a `< 1s` deterministic static workflow graph check in `tests/workflow-hardening.test.mjs`:

1. **Add static transitive skipped-ancestor status guard in `tests/workflow-hardening.test.mjs`:**
   - Parse every `.github/workflows/*.yml` job dependency graph (`jobs.<id>.needs` and `jobs.<id>.if`).
   - Detect any job `J` that transitively depends on a conditional ancestor `A` (any upstream job with an `if:` clause) through an intermediate job `M` whose own `if:` explicitly overrides implicit `success()` (for example using `!cancelled()` or `always()`).
   - Assert that `J` declares an explicit status function (`!cancelled()`, `always()`, `success()`, or `failure()`) and checks its direct `needs.<M>.result` (or intentionally opts in), rather than relying on implicit `success()` which silently skips `J` when `A` is skipped.
2. **Add unit assertions covering both compliant and offending workflow graphs:**
   - Verify the guard passes on all current `.github/workflows/*.yml` files (including `publish-skills.yml`'s `check_dispatch -> build -> deploy` chain) and rejects a synthetic workflow where `deploy` omits `!cancelled()` / explicit status check while `build` bypasses skipped `check_dispatch`.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/workflow-skipped-ancestor-deploy-guard-01m9hrawbx3ztnsm4n6ncyv096/` (`skip_specs: true`).

## Scope

1. `tests/workflow-hardening.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Runs strictly offline in `< 1s` with zero external npm dependencies.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `scripts/**`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, or `tests/publishing.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 72).

## Done Looks Like

- `node --test tests/workflow-hardening.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.
