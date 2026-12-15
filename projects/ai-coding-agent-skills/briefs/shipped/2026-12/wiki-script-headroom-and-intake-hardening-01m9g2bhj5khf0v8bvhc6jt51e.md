---
title: Change Brief — Extract wiki.mjs & lib.mjs Script Headroom and Harden Issue-Intake Availability
type: brief
project: ai-coding-agent-skills
slug: wiki-script-headroom-and-intake-hardening
change_id: wiki-script-headroom-and-intake-hardening-01m9g2bhj5khf0v8bvhc6jt51e
github_issue: 515
lane: shipped
status: shipped
stage: pr-checks
prs: "516, 517"
track: loop-improvement
priority: 96
depends_on: none
worktree_head: 0c0302cc
next_action: "Waiting for PR #516 CI and Aikido checks to settle"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, tests/wiki-issue-intake.mjs, tests/delivery-operations-briefs.test.mjs, tests/well-known-skills.test.mjs, tests/claude-packaging.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 3bef0239
receipt_sha256: none
summary: "Recovered wiki.mjs (41,460 B -> 37,063 B) and lib.mjs (41,140 B -> 37,506 B) headroom keeping all 20 wiki scripts <= 38,021 B and 38/50 files, narrowed wiki-issue-intake.mjs GraphQL revision check to ignore comment-only updatedAt churn with 10-page open-issue pagination bound, enforced intake source_issue_sha256 pins in wiki-check.mjs, and bumped wiki-delivery-sync 1.16.1 / delivery-operations 1.23.1 (Issue #515, PR #516 at c20ce2f5, Archive PR #517 at 3bef0239)."
---

# Change Brief: Extract `wiki.mjs` & `lib.mjs` Script Headroom and Harden Issue-Intake Availability

## Goal

Eliminate the acute script-size headroom bottleneck exposed during Wave 61 (`wiki.mjs` reached `41,460 B / 41,500 B` — only `40 B` remaining — and `lib.mjs` reached `41,140 B / 41,500 B` — only `360 B` remaining) and harden two low-severity findings from Wave 61 PR #513's Claude Opus 5.5 review:

1. **Recover `>= 4,000 B` script headroom in `wiki.mjs` and `>= 2,500 B` in `lib.mjs`:**
   - Move CLI subcommand dispatch glue / argument-validation helpers or secondary subcommand handlers out of `wiki.mjs` and shared frontmatter/formatting helpers out of `lib.mjs` into existing or one focused companion helper module (keeping `wiki-delivery-sync` well under `46/50` files and every script `<= 38,000 B`), updating `scaffold.mjs` ownership manifest + companion tests cleanly.
2. **Harden `wiki-issue-intake.mjs` revision-consistency check & approval-association parity:**
   - Narrow the GraphQL snapshot revision check so an unrelated public user commenting on an unapproved open issue mid-run cannot abort the entire `issue-intake` pass (compare canonical title/body/edit-timestamp per evaluated issue instead of global `updatedAt`, and bound open-issue fetch pagination cleanly).
   - Ensure `wave:approved` label approval checks and spec/docs agree explicitly on pinned numeric ID + repository triage/association checks, and flag any intake-originated brief missing `source_issue_sha256` if `wiki-check` detects an untrusted unpinned brief.
3. **Bump `wiki-delivery-sync` (`1.16.0 -> 1.16.1`) and `delivery-operations` (`1.23.0 -> 1.23.1`) across synchronized `AGENTS.md` mechanical companions** with full test parity (`tests/wiki-issue-intake.mjs`, `tests/delivery-operations-briefs.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/documentation.test.mjs`, `tests/test-shard.test.mjs`).

## Scope

1. Refactor `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs` and `lib.mjs` to recover `>= 4,000 B` / `>= 2,500 B` script headroom.
2. Harden `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs` revision check and add regression tests in `tests/wiki-issue-intake.mjs`.
3. Synchronize `scaffold.mjs` and `AGENTS.md` mechanical version/inventory companions (`wiki-delivery-sync 1.16.1`, `delivery-operations 1.23.1`).
4. Author OpenSpec artifacts (`scope_specs: none`).

## Hard Invariants

- Never weaken `wiki-issue-intake.mjs` fail-closed numeric-ID / body-hash / sanitization / quarantine guarantees.
- Keep every script in `wiki-delivery-sync` `<= 38,500 B` (well under `41,500 B`) and total files `<= 40/50`.
- Do NOT create a new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).

## Done Looks Like

- `wiki.mjs <= 37,500 B` and `lib.mjs <= 38,500 B` with zero behavioral regressions.
- Mid-run comment activity on an unrelated open issue does not abort `issue-intake`, verified by unit tests in `tests/wiki-issue-intake.mjs`.
- `node --test tests/wiki-issue-intake.mjs tests/well-known-skills.test.mjs tests/claude-packaging.test.mjs tests/documentation.test.mjs tests/test-shard.test.mjs tests/delivery-operations-briefs.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs` pass cleanly.
