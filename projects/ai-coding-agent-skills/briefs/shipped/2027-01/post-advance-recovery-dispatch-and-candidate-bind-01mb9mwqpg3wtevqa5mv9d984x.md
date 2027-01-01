---
title: Change Brief — Fix post-advance recovery dispatch and initial candidate binding
type: brief
project: ai-coding-agent-skills
slug: post-advance-recovery-dispatch-and-candidate-bind
change_id: post-advance-recovery-dispatch-and-candidate-bind-01mb9mwqpg3wtevqa5mv9d984x
github_issue: "1308"
scope_specs: openspec-planning-and-freeze
scope_paths: skills/software-development/openspec-delivery/scripts/operator-recovery.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/operator-recovery.mjs, skills/software-development/openspec-delivery/scripts/delivery-control.mjs, skills/software-development/openspec-delivery/scripts/recovery-custody.mjs, tests/approach-convergence.test.mjs, skills/software-development/openspec-delivery/references/operator-recovery.md, skills/software-development/openspec-delivery/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, .agents/plugins/marketplace.json, .cursor-plugin/marketplace.json, plugin.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, docs/openspec-operator-runbook.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
priority: 11
depends_on: none
lane: shipped
status: shipped
stage: review
prs: "1309, 1310"
next_action: "R2 Claude Opus 5.6 exact-candidate review clean (Verdict: No findings), Opengrep 0 findings; PR #1309 opened at 060f7486; watching CI and Aikido checks."
worktree_head: 060f7486789c0c409a34c76eace9de624b6e7679
updated: 2027-01-01
shipped_date: 2027-01-01
shipped_commit: 0ece3eb3cf198affbcb7c0166319b86b4a010f21
review_gates_required: none
receipt_sha256: none
summary: "Fix post-advance recovery dispatch, un-exhausted source capacity, and initial C1 candidate binding across openspec-delivery 1.34.1 and autonomous-implementation-review 0.44.2."
---

# Change Brief: Fix post-advance recovery dispatch and initial candidate binding

## Goal

Fix the post-`advance` recovery continuation path in `openspec-delivery` and `autonomous-implementation-review` so a change that recovers in `planning` and validly advances (`kind: "advance"`) into `implementation` with unused `sourceLimit` capacity (`0/3` corrections used) can dispatch Phase 2 (`deliveryCommand("decision", { deliveryPhase: "dispatch" })`), apply source corrections within its un-exhausted `sourceLimit`, bind its first post-`advance` implementation candidate commit `C1` (`ancestor(plan, C1)` with zero `source` corrections) through `advance(implementation -> review/finish)`, and complete exact-candidate review, `result`, `integration`, and `archive-change` without widening limits or bypassing recovery custody.

## Scope

1. **Un-exhausted post-`advance` allowance (`operator-recovery.mjs`, synced across both packages):**
   - In `allowance()` and `chargeCorrection()`, recognize un-exhausted phases entered via a signed `planning -> implementation` (or `planning -> implementation -> review`) `advance` transition when `state.usage.corrections < state.limits.corrections` and `(state.limits.cumulative === undefined || state.usage.cumulative < state.limits.cumulative)` (with zero blockers in `liveRecoveryCard`), without requiring a spurious implementation-phase `cycles` grant.
   - Preserve fail-closed behavior whenever `state.usage.corrections >= state.limits.corrections`, `state.usage.cumulative >= state.limits.cumulative`, `held.phase !== "planning"` without an active `cycles` grant, or any blocker/revocation/expiry holds.
2. **Initial `dispatch` candidate identity (`delivery-control.mjs`):**
   - In `deliveryDecision()`, when `phase === "dispatch"` and `operatorRecovery` is at `sourcePhase !== "planning"` without an explicit `candidate` snapshot (`input.head` omitted on initial `dispatch`), pass `candidate?.head ?? identity.plan` to `correctionAllowance(...)` so initial `dispatch` works cleanly in `worktree-lifecycle.mjs` worktrees without failing `ignoredOutputs` on `node_modules` symlinks.
3. **Initial post-`advance` implementation candidate binding (`operator-recovery.mjs` dual copies, `recovery-custody.mjs`):**
   - In `advancePhase()` (for `phase === "implementation"` advancing to `"review"` or `"finish"`), allow binding the initial implementation candidate `C1` (`candidate !== state.candidate`) ONLY when `!state.sources.length`, `state.usage.corrections === state.sourceStart`, `state.transitions` contains a `planning -> implementation` `advance`, and (via `recovery-custody.mjs`) `ancestor(repo, state.candidate, grant.candidate)` holds with unchanged planning inputs (`same(planning(repo, grant.candidate, change, custom).inputs, state.inputs)`). Bind any `implementerFamily`/`implementerSession`/`implementers` carried on that grant to `state.implementerFamilies` / `state.implementerSessions` so the candidate's author cannot assess or close it.
   - Keep `candidate === state.candidate` strictly enforced once any `source` correction exists, when advancing from `review`, or when `held.phase !== "planning"`.
4. **Tests & Spec (`tests/approach-convergence.test.mjs`, `openspec/changes/.../specs/openspec-planning-and-freeze/spec.md`):**
   - Add regression tests in `tests/approach-convergence.test.mjs` proving:
     1) `planning` recovery -> `advance(planning -> implementation, candidate: plan)` -> `deliveryDecision({ phase: "dispatch" })` succeeds with `candidate: undefined` and `sourceLimit: 3`;
     2) `advance(implementation -> review, candidate: C1)` binds `C1` cleanly when `C1` is a valid descendant of `plan` with unchanged planning inputs and `0` source corrections, passes `reviewRecovery` + `deliveryDecision({ phase: "result" })` + `advance("finish")` + `integration` + `archive-change`, and charges `source` corrections within `sourceLimit: 3` while still failing closed once exhausted, on non-ancestors, on changed planning inputs, or when `state.sources.length > 0`.
   - Keep the delta active during implementation (projected `openspec/specs/openspec-planning-and-freeze/spec.md` `< 45,000` bytes validated via `check:candidate`), promoting to the main spec only during post-merge `archive-change`; update `skills/software-development/openspec-delivery/references/operator-recovery.md` to document ordinary post-advance capacity without a grant, the one-time C1 binding conditions (ancestry, unchanged planning inputs, zero source corrections), and writer identities on that advance.
5. **Pre-approved mechanical companions:**
   - Keep both copies of `operator-recovery.mjs` byte-identical.
   - Bump `openspec-delivery` `1.34.0 -> 1.34.1` (`openspec-development` `1.34.0 -> 1.34.1` in `.claude-plugin/marketplace.json` and the 5 single-root mirror manifests `.agents/plugins/marketplace.json`, `.cursor-plugin/marketplace.json`, `plugin.json`, `.codex-plugin/plugin.json`, `.cursor-plugin/plugin.json`) and `autonomous-implementation-review` `0.44.1 -> 0.44.2` (`autonomous-orchestration` `1.34.1 -> 1.34.2`), synchronizing `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `docs/openspec-operator-runbook.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, and `tests/documentation.test.mjs`.

## Hard Invariants

- Never weaken exhausted-phase `cycles` enforcement, `source` correction charging, implementer/assessor/closer independence, ancestry checks, or unchanged-planning-input checks.
- Keep `skills/software-development/openspec-delivery/scripts/operator-recovery.mjs` and `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/operator-recovery.mjs` byte-identical.
- Preserve all existing negative tests in `tests/approach-convergence.test.mjs` without altering historical expectations.

## Non-Goals

- Changing `#1301`'s fourth-charter-correction semantics, widening `sourceLimit` or `cumulative` caps, or modifying `change-guard.mjs` `clean()`/`ignoredOutputs()` rules.

## Done Looks Like

- `deliveryCommand("decision", { deliveryPhase: "dispatch" })`, `advance(implementation -> review, candidate: C1)`, `reviewRecovery`, `deliveryCommand("decision", { deliveryPhase: "result" })`, `advance("finish")`, `integration`, and `archive-change` pass end-to-end on a post-`advance` recovery history in `tests/approach-convergence.test.mjs`.
- Focused tests, `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run check:candidate -- --base origin/main --json`, and `opengrep` pass cleanly.
