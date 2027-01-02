---
title: "Change Brief — Sync worker-handoff limits, support large JSON fixture diffs, and pre-include companion docs in charter freeze"
type: brief
project: ai-coding-agent-skills
slug: sync-worker-handoff-limits-and-json-fixture-review
change_id: sync-worker-handoff-limits-and-json-fixture-review-01mbarv25yqtmxdh3eg4mwn2v6
github_issue: null
track: loop-improvement
priority: 16
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/software-development/openspec-delivery/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/gate-capture.mjs, skills/software-development/openspec-delivery/scripts/gate-capture.mjs, tests/review-candidate.test.mjs, tests/documentation.test.mjs
scope_specs: contained-independent-review, openspec-planning-and-freeze
lane: later
status: brief
stage: brief
prs: []
next_action: Review scope and promote when ready
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Sync worker-handoff limits, support large JSON fixture diffs, and pre-include companion docs in charter freeze

> **Wave 67 Evidence:** After `#1322` shipped, `references/worker-handoff.md:560` still states an unconditional `128 KiB` per-file export limit without documenting the top-level `tests/*.mjs` hunk-scan path; `#1321`'s `scripts/shard-weights.json` (`151,921 B`) still failed `review-candidate.mjs --prepare` on `128 KiB`; and `#1322` `gate-capture.mjs` rejected un-listed `AGENTS.md` / `docs/*.md` `parallel_companions` edits that were omitted from the frozen `proposal.md` Goal Contract.

## Goal

1. Sync `references/worker-handoff.md` (`:560` in both byte-identical copies if mirrored) with the `#1322` `tests/*.mjs` > `128 KiB` full-source + hunk-scan rules.
2. Extend `review-inputs.mjs` (`autonomous-implementation-review`) with deterministic diff/hunk-bounded context for large generated JSON weight/duration fixtures (`scripts/*.json` > `128 KiB`, preserving full security/symlink/binary fail-closed guards).
3. Update planning/freeze preflight so changes touching portable skills or scripts automatically warn or pre-populate declared `parallel_companions` (`AGENTS.md`, `CHANGELOG.md`, `README.md`, `docs/*`) in `proposal.md` before `charter-v1` freeze, preventing late `gate-capture.mjs` companion holds.

## Scope

- `worker-handoff.md`, `review-inputs.mjs`, dual `gate-capture.mjs` helpers, `tests/review-candidate.test.mjs`, `tests/documentation.test.mjs`.

## Hard Invariants

- Preserve fail-closed symlink/traversal, secret-redaction, whole-file security checks, and strict charter companion containment.

## Non-Goals

- Weakening `gate-capture.mjs` companion verification for undeclared code edits.

## Done Looks Like

- `worker-handoff.md` matches runtime behavior, changes modifying `scripts/shard-weights.json` prepare cleanly via `review-candidate.mjs`, and `charter-v1` preflight catches missing `parallel_companions` before R1 review.
