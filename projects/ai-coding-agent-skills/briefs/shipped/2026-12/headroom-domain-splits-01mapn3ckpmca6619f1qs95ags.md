---
title: "Change Brief — Headroom Phase 3 — Domain-driven splits, structural metrics, and cross-agent instruction hygiene"
type: brief
project: ai-coding-agent-skills
slug: headroom-domain-splits
change_id: headroom-domain-splits-01mapn3ckpmca6619f1qs95ags
github_issue: "1019"
lane: shipped
status: shipped
stage: propose
prs: "1020, 1021"
track: architecture
priority: 80
depends_on: headroom-single-source-limits-01mapn381r3q3khyk8mvn0ct4g
scope_paths: openspec/specs/release-train-supervision/spec.md, openspec/specs/openspec-integration/spec.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/external-contribution-intake/spec.md, skills/delivery-operations/wiki-delivery-sync/scripts/, scripts/check-candidate-contracts.mjs, tests/
scope_specs: release-train-supervision, openspec-integration, delivery-wiki, external-contribution-intake
next_action: "Wave 7 Codex Driver executing Phase 3 in isolated worktree"
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: c0f996352978d8d6ddce6e558ff52a4cefa0af97
receipt_sha256: none
summary: "Phase 3 headroom redesign: split 3 near-46 KB wiki runtime scripts into 6 cohesive <35 KB modules, closed scripts_sha256 admission pin gap, added Python 3.9 static check and 900-line cohesion advisory, recorded Dec 8-13 restoration audit (#1019, PR #1020/#1021)"
---

# Change Brief: Headroom Phase 3 — Domain-driven splits, structural metrics, and cross-agent instruction hygiene

## Goal (Decision Card `I1`)

Decompose overloaded specs and near-46 KB scripts along natural domain boundaries (now unblocked by Phases 1–2), replace raw byte pressure on code with structural cohesion metrics, and audit/remove any remaining superseded instructions or dead compatibility shims.

## Scope

1. **Domain-driven spec splits** (preserving every requirement and scenario verbatim via strict semantic validation; treat size purely as a split trigger, never a compression wall):
   - `release-train-supervision` (`34,000` B)
   - `openspec-integration` (`34,495` B)
   - `delivery-wiki` (`35,932` B)
   - `external-contribution-intake` (`38,045` B)
2. **Extract cohesive helper modules from near-46 KB `wiki-delivery-sync` scripts** (Tier 3 scripts cost 0 startup tokens):
   - `wiki-env-probe.mjs` (`45,871` B)
   - `wiki-check.mjs` (`45,719` B)
   - `wiki-contribution-intake.mjs` (`45,698` B)
3. **Shift script warnings from raw bytes to structural cohesion signals:**
   - Add/evaluate max function length, nesting depth, or PR growth-delta warnings (clear names, explicit errors, and comments should be rewarded, not penalized).
   - Keep `check-candidate-sinks.mjs` bounded (or aligned safely).
4. **Audit & refactor superseded framework prose/checks:**
   - Remove obsolete legacy notes, duplicate advisory prose already enforced by deterministic hooks/CI, and stale cross-agent drift across `skills/*/AGENTS.md` (keeping every root + child `AGENTS.md` chain well below Codex's cumulative `32,768` B default).
5. **Surface readable guardrails in wave planning/recap tooling:**
   - Wire `check-candidate` / `scripts/limits.json` guardrail outputs (cumulative `AGENTS.md` chain bytes, `SKILL.md` line counts, structural cohesion warnings, spec split triggers) into daily `wave-plan` / `wave-recap` `headroomAlerts` so every threshold crossing becomes an actionable, readable marker to iterate on the framework.
6. **Restore clarity & nuance lost in Dec 8–13 compression commits (selective restoration, not blind `git revert`):**
   - Compare and restore full readable prose, explicit qualifiers, and clear `**WHEN**`/`**THEN**`/`**AND**` formatting lost under old byte walls:
     - `release-train-supervision`: compare against `4a7f28e1^` (`#307`, Dec 8)
     - `delivery-wiki`: compare against `4a7f28e1^` (`#307`) & `8f162d02^` (`#806`, Dec 12)
     - `openspec-integration`: compare against `4a7f28e1^` (`#307`) & `f013c8a8^` (`#726`, Dec 11)
     - `contained-independent-review`: compare against `4a7f28e1^` (`#307`) & `e0d7bcb6^` (`#768`, Dec 12)
     - `native-test-scheduling`: compare against `8f162d02^` (`#806`, Dec 12)
   - Audit `+0 file` cramming refactors (`e7f43931` `#835`, `14a2ee5d` `#845`, `a95061f0` `#850`, `b35b02a4` `#864`) and extract cohesive domain helpers where unrelated code was merged solely to stay under old `42/45/46` file caps.
   - Add a Python 3.9+ compatibility check/guardrail (from Wave 5 PR `#1014` macOS catch: disallow Python 3.10+ only kwargs like `realpath(..., strict=True)` in scripts targeting macOS system `/usr/bin/python3`).

## Hard Invariants

- Behavior-preserving splits: zero dropped normative requirements, scenarios, or regression coverage.
- Reliability, deterministic cross-platform/cross-agent behavior, and zero quality degradation outrank self-defined caps.
- Refactor superseded aspects by default instead of layering shims.
- Keep `wiki-delivery-sync` tests, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate` green across Linux, macOS, and Windows.

## Non-Goals

- Changing CLI surface or breaking existing installed skills/wiki contracts.

## Done Looks Like

- Overloaded specs and scripts are cleanly split along cohesive domain boundaries with zero lost invariants.
- Script warnings measure real complexity/cohesion rather than punishing clear prose/names.
- Superseded/duplicate instructions are removed and root + child `AGENTS.md` chains fit safely inside Codex's cumulative `32,768` B budget.
- All CI suites pass across Linux, macOS, and Windows.
