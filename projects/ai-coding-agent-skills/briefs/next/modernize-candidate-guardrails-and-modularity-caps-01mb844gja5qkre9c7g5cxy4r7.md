---
title: "Change Brief — Modernize candidate guardrails: keep platform caps hard, demote internal modularity caps"
type: brief
project: ai-coding-agent-skills
slug: modernize-candidate-guardrails-and-modularity-caps
change_id: modernize-candidate-guardrails-and-modularity-caps-01mb844gja5qkre9c7g5cxy4r7
github_issue: "#1329"
scope_paths: scripts/limits.json, scripts/check-candidate.mjs, scripts/check-candidate-contracts.mjs, scripts/archive-change.mjs, scripts/run-readonly-review.mjs, scripts/AGENTS.md, skills/AGENTS.md, skills/software-development/openspec-delivery/scripts/delivery-status.mjs, skills/software-development/openspec-delivery/references/integration.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/wave-friction.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/software-development/openspec-delivery/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/delivery-operations/AGENTS.md, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/openspec-integration/spec.md, openspec/specs/openspec-protected-finish/spec.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/contained-independent-review/spec.md, openspec/specs/delivery-preflight-automation/spec.md, openspec/specs/delivery-preflight-and-parity/spec.md, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/exclusive-worker-runtime/spec.md, openspec/specs/release-train-driver-runtime/spec.md, openspec/specs/intent-driven-adr/spec.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/, tests/check-candidate.test.mjs, tests/claude-packaging.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-preflight.test.mjs, tests/run-readonly-review.test.mjs, tests/worktree-lifecycle.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs
scope_specs: openspec-integration, openspec-protected-finish, delivery-wiki, contained-independent-review, delivery-preflight-automation, delivery-preflight-and-parity, delivery-wiki-readiness, exclusive-worker-runtime, release-train-driver-runtime, intent-driven-adr
lane: next
status: active
stage: shaped
track: loop-improvement
priority: 10
depends_on: decouple-recovery-assess-from-packet-cap-01mbadrv05w4m6d7m04bgacqpz
prs: []
next_action: Re-stage issue 1329 after decouple-recovery-assess-from-packet-cap ships on main
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Modernize candidate guardrails: keep platform caps hard, demote internal modularity caps

## Goal

Replace obsolete, self-imposed hard CI caps that currently block clean modularity and ad-hoc script salvage (`release-train-supervisor` is at `50/50` files with zero headroom; `wiki-delivery-sync` is at `58/60`; three core OpenSpec specs are at `40.5–42.1 KB / 45 KB`; multiple scripts sit near `46–50 KB`) with a clear two-tier guardrail contract in `scripts/limits.json` and `check-candidate`:

1. **Keep genuine external / prompt-context limits hard-enforced:**
   - `AGENTS.md` cumulative chain `<= 32,768 B` (Codex CLI truncation cliff; warn at `24,576 B`) and `agentsSiblingMaxBytes: 512`.
   - `SKILL.md` always-loaded prompt budget (`<= 24,000 B` / `<= 500` lines; warn at `20,400 B`) and Claude's `200`-character description limit.
   - `README.md` bounds (`<= 16,000 B` / `<= 300` lines).
2. **Demote self-imposed internal modularity caps to advisory warnings (with generous sanity ceilings that never force code compression or awkward file cramming):**
   - **Package file counts:** Retire the tight `50`/`60`-file hard cap and `expandedPackages` special-casing; keep an advisory modularity signal (or generous sanity ceiling such as `150` files) so packages can split scripts cleanly by domain and salvage repeated ad-hoc `.mjs` helpers without hitting `50/50` or `58/60` walls.
   - **Script size:** Treat `scriptMaxLines: 900` and `scriptWarnBytes: 50,000` as advisory domain-split warnings rather than hard CI failures at `50,000 B` (with an optional generous hard sanity ceiling, e.g. `120,000 B`, only to catch accidental generated bundles).
   - **OpenSpec `spec.md` size:** Keep `specWarnBytes: 45,000` as an advisory capability-split warning while raising the hard cap (e.g. `100,000 B`) in `check-candidate`, `archive-change.mjs`, and `openspec-protected-finish` so adding clear normative acceptance scenarios never breaks archive.
   - **Reviewer `SKILL.md` special cap:** Retire the fragile `6,499`-char (`5,800` warn) special case on `autonomous-implementation-review/SKILL.md` (and `#herdr` section) in favor of the uniform `skillMdMaxBytes` / `skillMdMaxLines` contract (verifying any distribution check that still references `reviewerDistributionMaxChars: 5500` is updated coherently).
3. **Encode the Guardrail Fitness Audit as a default end-of-wave recap rule** in `release-train-supervisor/references/self-improvement-loop.md` (Q5): whenever a cap fires or crowds headroom, test whether it reflects a real external/platform constraint vs. an outdated internal cap, and modernize obsolete internal caps rather than contorting code or prose.

## Scope

1. **Two-tier `scripts/limits.json` & candidate/archive/preflight enforcement:**
   - Update `scripts/limits.json`, `scripts/check-candidate.mjs`, `scripts/check-candidate-contracts.mjs`, `scripts/archive-change.mjs`, `scripts/run-readonly-review.mjs`, `skills/software-development/openspec-delivery/scripts/delivery-status.mjs`, and `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs` so all tools read the modernized single-source thresholds from `scripts/limits.json` without contradictory hardcoded `50`/`60`/`45,000`/`50,000`/`6,499` literals.
   - Keep `headroomAlerts` structured and readable for advisory warnings so `wave-recap` and `wiki-heartbeat` still surface real growth trends without generating false hard-fail churn.
2. **Synchronized specs, docs, and tests:**
   - Update the affected OpenSpec specs (via proper OpenSpec deltas and archive), `tests/check-candidate.test.mjs`, `tests/delivery-preflight.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`, `tests/run-readonly-review.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and mechanical version/companion docs.
   - Add the default Q5 **Guardrail Fitness Audit** rule to `skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md`.

## Hard Invariants

- Preserve every real external/platform safety cap unchanged: Codex `32,768 B` cumulative `AGENTS.md` chain, `SKILL.md` `24,000 B` / `500` lines, Claude `200`-char description limit, and `agentsSiblingMaxBytes: 512`.
- Keep `scripts/limits.json` as the single source of truth; zero divergent hardcoded file/byte ceilings across `check-candidate`, `archive-change`, `delivery-status`, `run-readonly-review`, or `wiki-heartbeat`.
- Preserve all security, static-scope, shared-script byte-identity, version-pin, and Hermes parity checks unchanged.
- Honor `PROJECT.md` Rule #8 & #9: reliability, determinism, and clean modularity strictly outrank self-defined caps; remove superseded limits instead of layering exceptions.

## Non-Goals

- Relaxing security checks, SAST sink checks, version-pin checks, or Codex's real `32 KiB` `AGENTS.md` limit.
- Splitting or refactoring existing scripts/specs inside this change beyond what is needed to update the guardrail checks and tests.

## Done Looks Like

- `npm run check:candidate -- --base origin/main --json` passes with `release-train-supervisor` and `wiki-delivery-sync` cleanly unblocked to add new modular scripts/helpers without artificial `50/50` or `58/60` hard failures.
- External/platform caps (`AGENTS.md` `32 KiB`, `SKILL.md` `24 KB`/`500 L`, Claude `200`-char description) remain strict hard fails; internal modularity signals (file count, script bytes/lines, spec bytes) act as clear advisory warnings with generous sanity ceilings.
- `release-train-supervisor/references/self-improvement-loop.md` encodes the Q5 Guardrail Fitness Audit as a default recap rule, and all unit/packaging/preflight/OpenSpec tests pass on Linux, macOS, and Windows.
