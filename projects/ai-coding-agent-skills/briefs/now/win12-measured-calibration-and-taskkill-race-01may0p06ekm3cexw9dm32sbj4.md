---
title: "Change Brief — Calibrate win32/12 with measured PR #1132 spans, trim win8 evaluation outlier, and fix Windows taskkill race in agent-adapters"
type: brief
project: ai-coding-agent-skills
slug: win12-measured-calibration-and-taskkill-race
change_id: win12-measured-calibration-and-taskkill-race-01may0p06ekm3cexw9dm32sbj4
github_issue: 1137
scope_paths: .github/AGENTS.md, openspec/specs/native-test-scheduling/spec.md, scripts/shard-weights.json, scripts/test-shard.mjs, skills/delivery-operations/release-train-supervisor/scripts/agent-adapters.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/test-shard.test.mjs, tests/fixture-shards.json, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: native-test-scheduling
lane: now
status: active
stage: planning
track: loop-improvement
priority: 7
depends_on: none
prs: ""
next_action: "Wave 38 Phase 1 planning (Issue #1137)"
worktree_head: null
updated: 2026-12-28
---

# Change Brief: Calibrate `win32/12` with measured PR `#1132`/`#1135` spans, trim `win8` evaluation outlier, and fix Windows `taskkill` race in `agent-adapters`

## Goal

Follow up on verified live PR `#1132` (`run 52264121143` and `run 52266799586`) + PR `#1135` (`run 52274185213`: Windows 12 shards `187s`–`310s`, median `213.5s`, outliers `win8` `310s`, `win7` `283s`, `win1` `280s`) telemetry and Opus 5.6 R3 Low validation notes:

1. Replace the provisional `win32/12` reserved-slot and even Briefs `150,850 ms` estimates in `scripts/test-shard.mjs` and `tests/test-shard.test.mjs` with measured Blacksmith Windows 12-shard spans from `run 52266799586` (adding an additive calibration record in `scripts/shard-weights.json`).
2. Trim the `win8` Windows critical-path outlier (`delivery-operations-supervisor-evaluation.test.mjs`: `369s` on `run 52266799586`) by shifting heavy Windows-slow evaluation fixtures across the lighter `delivery-operations-supervisor*.test.mjs` suites (preserving all 7 `<= 1.05` worker bounds and exact 149-title inventory) to push Windows median reliably `<= 198s` (`3m18s`) and peak `<= ~240s`.
3. Fix the pre-existing Windows `taskkill` exit race in `skills/delivery-operations/release-train-supervisor/scripts/agent-adapters.mjs:121-128` (`stop(error)` overwriting a real child/RPC failure such as `mismatched live reply` with `Unconfirmed process tree cancellation` when `taskkill` races an already-exiting child process, observed on PR `#1132` `run 52264121143` job `161625030474`), with a deterministic regression test and paired skill/marketplace version bump.
4. Reconcile the 5 confirmed Wave-36 `native-test-scheduling` spec-drift items (consolidating raw `wave-recap` stubs `wave-drift-4c2904cdb35563f55ec2-01mawz4s00frdsfdxs7jccky60`, `wave-drift-38bfc5634ab689ea2e33-01mawz4s00gfm5qcfxa3n7em0y`, `wave-drift-8bf7c724a66c9b0c7224-01mawz4s00c4w8tv9cjhkyk5ec`, `wave-drift-294b82fd9173cecead20-01mawz4s00j6rpmrda0g09bw1q`, and `wave-drift-c71747135eadd6919200-01mawz4s00dz706qh3g10qsasd`):
   - `openspec/specs/native-test-scheduling/spec.md:101,106` (three vs twelve independently scheduled `delivery-operations` suites in `tests/test-shards.mjs:31`).
   - `openspec/specs/native-test-scheduling/spec.md:214` (six-shard 75-file Wave 71 vs 78-file layout in `tests/test-shard.test.mjs:107,877`).
   - `openspec/specs/native-test-scheduling/spec.md:521-522` & `:498` (`win32/12` measured calibration weight source and placement contract in `scripts/test-shard.mjs:161,181,536,617`).
   - `.github/AGENTS.md:22` (macOS default sharded fixture concurrency cap four -> six matching `openspec/specs/native-test-scheduling/spec.md:18,29` and `tests/test-shards.mjs:23`).

## Hard Invariants

- Never skip tests, relax assertions, or alter historical calibration run IDs / replay ceilings.
- Preserve fail-closed process-tree cancellation verification when the child process is actually still alive after `terminate(child)`.
- Zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.

## Done Looks Like

- Measured `win32/12` spans replace provisional estimates, `win8` outlier is balanced with peer shards, Windows `agent-adapters.mjs` `stop()` preserves original errors when the child has already exited, and hosted CI confirms green `15/15` runs with Windows median `<= 198s`.
