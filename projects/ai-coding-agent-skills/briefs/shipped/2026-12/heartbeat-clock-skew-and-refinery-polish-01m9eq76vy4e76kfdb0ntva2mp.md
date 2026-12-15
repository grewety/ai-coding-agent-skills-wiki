---
title: Change Brief — Heartbeat Clock-Skew Parity, Refinery Guard, and Decision-Gate Scope Polish
type: brief
project: ai-coding-agent-skills
slug: heartbeat-clock-skew-and-refinery-polish
change_id: heartbeat-clock-skew-and-refinery-polish-01m9eq76vy4e76kfdb0ntva2mp
github_issue: 485
lane: shipped
status: shipped
stage: pr-checks
prs: "487, 488"
worktree_head: 7895de78b5d452a33e6a41f082fbef8d2db2a8f0
next_action: "Waiting for PR #487 CI checks (verify + Aikido) to settle on 7895de78"
track: loop-improvement
priority: 60
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, CHANGELOG.md, tests/delivery-operations.test.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: eb6408afe7b5ee606cdec84c8743bc544659f187
receipt_sha256: 10fd088cacf62bee51951cc03e18df0945322154
summary: "Hardened heartbeat 60s clock-skew parity, attributed post-merge Refinery recovery, and opt-in decision-gate root/changeId pinning (PR #487, Archive PR #488; delivery-operations 1.22.1)"
---

# Change Brief: Heartbeat Clock-Skew Parity, Refinery Guard, and Decision-Gate Scope Polish

## Goal

Close all small non-blocking follow-ups surfaced by independent Claude Opus 5.5 reviews across Waves 53, 54, and 55 in one tight, low-risk hardening pass:

1. **Observation clock-skew parity (`wiki-heartbeat.mjs`):** Apply the same 60-second `clockSkew` tolerance used by `wiki-portfolio.mjs` budget/circuit ledgers inside `readObservationEvidence` so slight cross-host clock drift (`<= 60s`) does not falsely mark `portfolio-<project>-signals.json` as `corrupt-state`, while still rejecting timestamps beyond `now + 60s`.
2. **Refinery abandon guard & merge-admission freshness (`wave-train.mjs`):** Add an optional operator-identity / post-merge guard on `refinery abandon --force` and use `merge_admitted_at` for the post-check-merge re-rebase freshness check.
3. **Decision-gate root pinning & `changeId` scope clarity (`wave-train.mjs`, `decision-gate-bridge.mjs`, `references/wave-train.md`, `CHANGELOG.md`):**
   - Support explicit opt-in strict pinning (`requirePinnedDecisionRoot: true`) on Wave-Train grants that enable async Decision Gates so unpinned grants cannot silently diverge from explicit `--records-root` CLI calls.
   - Tighten `changeId` forwarding at the `claimWave` -> `assertDecisionAllowsWave` boundary when claiming a specific change so per-change halts/resolutions stay scoped cleanly, and document the `privateRecordsRoot` requirement on `claimWave` in `CHANGELOG.md`.

## Scope

1. Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs` (`readObservationEvidence`) to reuse the 60s `clockSkew` tolerance and add offline unit coverage in `tests/delivery-operations.test.mjs`.
2. Update `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs`, `decision-gate-bridge.mjs`, `references/wave-train.md`, and `CHANGELOG.md` for the Refinery abandon guard, `merge_admitted_at` freshness, `requirePinnedDecisionRoot` / `changeId` claim-scope strictness, and `privateRecordsRoot` changelog note, with deterministic offline tests in `tests/delivery-operations-supervisor.test.mjs`.

## Hard Invariants

- Fail closed on timestamps beyond the 60s `clockSkew` tolerance, corrupt private JSON, mismatched/unpinned required decision roots, and unauthorized `refinery abandon --force`.
- Preserve backward compatibility with existing `heartbeat`, `portfolio-digest`, `refinery`, and `decision-gate-bridge` CLI schemas and zero headroom alerts in `check-candidate.mjs`.
- Keep `skills/delivery-operations/release-train-supervisor/SKILL.md` (`6,508` chars), `openspec/specs/**`, `openspec/changes/archive/**`, `record-io.mjs`, and `.github/**` untouched.

## Non-Goals

- Changing heartbeat action semantics, ROI floor defaults, or Refinery lock custody semantics.
- Modifying `scripts/shard-weights.json` or `tests/test-shard.test.mjs` (kept cleanly disjoint for parallel Wave 56 execution).

## Done Looks Like

- `readObservationEvidence` accepts `<= 60s` clock skew and rejects `> 60s` future timestamps with deterministic tests.
- `refinery abandon --force`, `merge_admitted_at` freshness, and `requirePinnedDecisionRoot` / `changeId` decision-gate scoping pass deterministic offline tests with zero headroom warnings.
- All repository, packaging, OpenSpec, and candidate checks pass.
