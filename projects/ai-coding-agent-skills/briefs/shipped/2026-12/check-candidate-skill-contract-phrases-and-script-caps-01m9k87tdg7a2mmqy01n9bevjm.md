---
title: Change Brief — Guard Reviewer SKILL.md Contract Phrases and Skill Script Byte Caps in check-candidate
type: brief
project: ai-coding-agent-skills
slug: check-candidate-skill-contract-phrases-and-script-caps
change_id: check-candidate-skill-contract-phrases-and-script-caps-01m9k87tdg7a2mmqy01n9bevjm
github_issue: 715
prs: "718, 720"
lane: shipped
status: shipped
stage: merged
next_action: "Merged as PR #718 (8345addb); awaiting Wave 93 batched Archive PR"
worktree_head: 8345addbd86a06280ab2c4e4f3b9efc1f8b23a58
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/check-candidate-contracts.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 8345addbd86a06280ab2c4e4f3b9efc1f8b23a58
receipt_sha256: f61122d65d65c81a6b08a96906b67a24c5a327c7
summary: Added 3 missing autonomous-implementation-review/SKILL.md contract regexes and packaged skill-script hard byte caps in check-candidate-contracts.mjs with regression tests.
---

# Change Brief: Guard Reviewer `SKILL.md` Contract Phrases and Skill Script Byte Caps in `check-candidate`

## Goal

Eliminate two classes of preventable CI/headroom roundtrips in `< 10ms` offline inside `scripts/check-candidate-contracts.mjs` (directly addressing Wave 92 PR #711's 10-minute CI/PR-fix roundtrip where 3 regex assertions on `autonomous-implementation-review/SKILL.md` failed only on remote CI; consolidates raw observation `wave-ci-failure-01m9h6cj00nmfxbtz5zh7k11st`):

1. **Enforce missing `autonomous-implementation-review/SKILL.md` contract regexes in `checkStaticContracts` (`scripts/check-candidate-contracts.mjs`):**
   - Add the three exact test-enforced patterns from `tests/openspec-routing.test.mjs`, `tests/openspec-orchestration-core.test.mjs`, and `tests/skills.test.mjs` to the existing `check(reviewerRoot + "/SKILL.md", [...])` list:
     - `/A planning-only request stops after proposal\/spec\/design\/tasks/`
     - `/without Hermes or Herdr/`
     - `/qualified terminal adapter/`
2. **Enforce packaged skill-script hard byte caps in `checkByteCaps` (`scripts/check-candidate-contracts.mjs`):**
   - Extend `checkByteCaps` so `check-candidate.mjs` enforces the `AGENTS.md` packaged script hard ceilings offline before push:
     - `skills/software-development/openspec-delivery/scripts/*.mjs`: hard cap `42,000 B`
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/*.mjs`: hard cap `41,500 B`
     - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs`: hard cap `37,500 B`
     - Other `skills/delivery-operations/wiki-delivery-sync/scripts/*.mjs`: hard cap `38,500 B`
   - Keep `headroom` warnings disabled (`Infinity`) on the skill-script rows for now (hard-cap failure only) so currently compliant scripts (`delivery-cli.mjs` / `review-direct-worktree.mjs`) do not emit false-positive warnings while being relieved in parallel.
3. **Add deterministic regression coverage (`tests/check-candidate.test.mjs`):**
   - Verify that removing any of the 3 `SKILL.md` contract phrases fails `static_contracts` cleanly, and that exceeding a skill-script hard byte cap (e.g., `delivery-cli.mjs > 42,000 B` or a reviewer script `> 41,500 B`) fails `byte_caps` cleanly while current `main` passes with zero warnings and zero `headroomAlerts`.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-skill-contract-phrases-and-script-caps-01m9k87tdg7a2mmqy01n9bevjm/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate-contracts.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkStaticContracts`, `checkByteCaps`, and `checkArchiveProjection` checks and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts` on the candidate commit.
- Keep `scripts/check-candidate-contracts.mjs` well below `49,500 B`.
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 93).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.
