---
title: Spec drift — align native-test-scheduling spec with win32/12 calibration and npm test sharding
type: brief
project: ai-coding-agent-skills
slug: wave-drift-2bd1c71a489488602c44
change_id: wave-drift-2bd1c71a489488602c44-01mazhhg00njvfn1ssewx7p0m5
github_issue: "1201"
lane: now
status: proposing
stage: phase-1
gate: full-delivery
track: loop-improvement
priority: 5
depends_on: none
prs: none
next_action: "Phase 1 planning in linked worktree (#1201)"
worktree_head: d6308b15a06d5bc22472b07158883dad23a09093
updated: 2026-12-29
scope_paths: openspec/specs/native-test-scheduling/spec.md
scope_specs: native-test-scheduling
drift_key: native-test-scheduling/win12-calibration-inputs-run-ids
---

# Spec drift — align native-test-scheduling spec with win32/12 calibration and npm test sharding

Consolidated Wave-49 spec-drift audit findings for `openspec/specs/native-test-scheduling/spec.md` (superseding `wave-drift-7a9322ef6818f8e31544-01mazhhg00mhjabz319t7j74y8`):

1. **`win12-calibration-inputs-run-ids` (`openspec/specs/native-test-scheduling/spec.md:519`, `scripts/test-shard.mjs:159`):** Update `Calibrate Blacksmith shard estimates` to reflect `windowsPlacementMs` from runs `52442292922`, `52399320030`, and `52464123191` (plus `52476807688` if retained), describing `52266799586` and `52274185213` as retained historical observations and rounded medians as fallback weights.
2. **`unsharded-npm-test-concurrency-cap` (`openspec/specs/native-test-scheduling/spec.md:43`, `tests/test-shards.mjs:17`):** Clarify `Unchanged serial and unsharded paths` (`unsharded` = runs without fixture splitting such as `--portable` / extra runner args / `< 2` CPUs, whereas default full `npm test` invokes `native(true)` with sharded fixture caps `6` macOS / `8` Windows and `AI_SKILLS_TEST_CONCURRENCY` override).

Wave wave-49 recorded 2 confirmed drift findings.
Verification record: waves/wave-49/verification.json (SHA-256 8d0c737b73a1bd03fc0c341b912427f8f3ecc8b525dad6af707753c54e282280)
Drift findings: waves/wave-49/drift-results.json (SHA-256 5ff66e0da012547aa2e871cde2e9535ecbc9c8ebf50762efc1ce8dc9b440b76c)

## Scope

Update `openspec/specs/native-test-scheduling/spec.md` cleanly via OpenSpec delta spec without weakening any concurrency, isolation, or parity requirements.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.
