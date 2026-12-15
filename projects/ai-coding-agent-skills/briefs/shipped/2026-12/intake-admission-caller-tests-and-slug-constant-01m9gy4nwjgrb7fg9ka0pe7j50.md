---
title: Change Brief — Share Intake Slug Pattern and Add Brief-Move/Wave-Plan Admission Regressions
type: brief
project: ai-coding-agent-skills
slug: intake-admission-caller-tests-and-slug-constant
change_id: intake-admission-caller-tests-and-slug-constant-01m9gy4nwjgrb7fg9ka0pe7j50
github_issue: 533
prs: "535, 536"
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 65
depends_on: none
worktree_head: 11bdeea8c3473e3029a733b6a0291bc7e4034357
next_action: "Merged via PR #535; batched Wave 66 archive in progress"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, tests/wiki-issue-intake.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 11bdeea8c3473e3029a733b6a0291bc7e4034357
receipt_sha256: none
summary: "Shared string-guarded isIntakeBriefSlug helper between wiki-issue-intake.mjs and wiki-check.mjs, added brief-move/wave-plan/first-snapshot/REST admission regressions, and synced wiki-delivery-sync 1.16.4 / delivery-operations 1.23.5 (PR #535, archived via PR #536)."
---

# Change Brief: Share Intake Slug Pattern and Add Brief-Move/Wave-Plan Admission Regressions

## Goal

Close the low-severity Wave 64 PR #525 Claude Opus 5.5 R1/R2 review notes in `wiki-delivery-sync` cleanly:

1. **Deduplicate the `github-issue-<n>` slug pattern and add explicit string type guard:**
   - Export a shared `INTAKE_SLUG_RE = /^github-issue-[1-9]\d*$/` (or helper `isIntakeBriefSlug(slug)` checking `typeof slug === "string" && INTAKE_SLUG_RE.test(slug)`) from `wiki-issue-intake.mjs` and reuse it in `wiki-check.mjs` so the two checks can never drift apart and non-string slugs are handled explicitly without coercion.
2. **Add end-to-end caller & first-snapshot regression coverage in `tests/wiki-issue-intake.mjs`:**
   - Verify unpinned `github-issue-<n>` briefs are actually blocked through both callers: `brief-move` promotion (`wiki-briefs.mjs`) and `wave-plan` selection (`wiki-wave.mjs`).
   - Add regression coverage for malformed labels in the first GraphQL snapshot (`before` read) and a REST response missing a `labels` array.
3. **Synchronize `wiki-delivery-sync` / `delivery-operations` companions** cleanly and author OpenSpec artifacts (`scope_specs: none`).

## Scope

1. Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs`, `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs`, and `tests/wiki-issue-intake.mjs`.
2. Synchronize `wiki-delivery-sync` and `delivery-operations` companion version pins and author OpenSpec artifacts (`scope_specs: none`).

## Hard Invariants

- Keep all `wiki-delivery-sync` scripts within their `AGENTS.md` byte caps (`wiki.mjs <= 37,500 B`, all other scripts `<= 38,500 B`).
- Do NOT break manually authored briefs without `source_issue_sha256`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the calibrated 75-file `scripts/shard-weights.json` inventory).
- Disjoint from `script-static-scope-typeof-guard-01m9gy4nsvszd5dw4z9rg73a5k` (enabling a 2-Driver parallel Wave 66).

## Done Looks Like

- `wiki-issue-intake.mjs` and `wiki-check.mjs` share one `isIntakeBriefSlug()` helper with `typeof slug === "string"` guard.
- `tests/wiki-issue-intake.mjs` proves `brief-move` and `wave-plan` reject unpinned `github-issue-<n>` briefs and first-snapshot / REST malformed labels fail closed.
- All affected test suites, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.
