---
title: Spec drift — delivery-wiki/brief-new-intake-lanes-narrower-than-spec
type: brief
project: ai-coding-agent-skills
slug: wave-drift-ad8cef057eb8fed6495f
change_id: wave-drift-ad8cef057eb8fed6495f-01matcr200gyya4jascwwf4e50
github_issue: "1085"
lane: shipped
status: shipped
stage: integrated
prs: "1086, 1087"
worktree_head: b8686b42a1ac290e0b7a378b4b3df7d04acbe289
next_action: "Merged PR #1086 and archive PR #1087; ready for brief-ship"
gate: full-delivery
track: loop-improvement
priority: 7
depends_on: none
updated: 2026-12-27
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
drift_key: delivery-wiki/brief-new-intake-lanes-narrower-than-spec
shipped_date: 2026-12-27
shipped_commit: a6d3a747862eca3bc9f9e22c51a3dc25870bc3f2
review_gates_required: none
receipt_sha256: none
summary: "Reconcile delivery-wiki brief-new intake lanes across spec, docs, skill, and tests (1.39.10 / 1.49.10)"
---

# Spec drift — delivery-wiki/brief-new-intake-lanes-narrower-than-spec

Verify and reconcile `delivery-wiki` `brief-new` lane intake rules across the spec, claim custody guide, runtime, and tests (consolidating `delivery-wiki/brief-new-contributed-intake-docs-stale` from superseded `` `wave-drift-005a506884c9c260c871-01matcr2002f5vqybpwn4gza0h` ``).

Evidence:
- `openspec/specs/delivery-wiki/spec.md:26` (`Scenario: Create and move a brief` says a brief given a slug is exclusively created under `briefs/{now,next,later,parked,contributed}/`, without separating creation lanes from `brief-move` destinations).
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:65` and `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs:583` (`brief-new` rejects `now` and `next` and admits `later`, `parked`, and `contributed`; `tests/delivery-operations.test.mjs:655` pins `now` rejection).
- `docs/delivery-operations.md:854` vs `docs/delivery-operations.md:313` (line 854 says `brief-new` admits only `Later` or `Parked`, contradicting line 313, `wiki-briefs.mjs:65`, and `wiki-claims.mjs:583` which accept `contributed`).

Wave wave-22 recorded 2 event(s).
Verification record: waves/wave-22/wave-record.json (SHA-256 fbbce91abada88babd781347bb13ef39ccc38e83c606cbf14ff459b3f5dd4fb2)
Drift findings: waves/wave-22/drift-findings.json (SHA-256 ae20f7acc93e89155094848074f4f59eb54e822c9ecfcd5ac83deb7df26d42f3)

## Goal

Reconcile `openspec/specs/delivery-wiki/spec.md` (`Scenario: Create and move a brief` via a frontmatter-free OpenSpec delta), `docs/delivery-operations.md:854`, and regression tests so `brief-new` creation lanes (`later`, `parked`, `contributed`) and `brief-move` lane transitions (`now`, `next`, `later`, `parked`, `contributed`) are unambiguously specified and consistent across spec, docs, runtime, and tests.

## Scope

- Author an OpenSpec change delta (`specs/delivery-wiki/spec.md`, no YAML frontmatter) separating `brief-new` creation lanes (`later`, `parked`, `contributed`) from `brief-move` destinations (`now`, `next`, `later`, `parked`, `contributed`), keeping `openspec/specs/delivery-wiki/spec.md` untouched until closeout.
- Align `docs/delivery-operations.md:854` (and any affected `wiki-delivery-sync` docs/tests) so `contributed` intake is accurately documented alongside `later` and `parked`.
- Add/verify targeted regression assertions in existing `test(...)` blocks (`tests/delivery-operations.test.mjs`, `tests/documentation.test.mjs`) without touching `tests/fixture-durations.json` or `tests/fixture-shards.json`.
- If files under `skills/delivery-operations/wiki-delivery-sync/**` change, bump `wiki-delivery-sync` / `@grewety/delivery-wiki` (`1.39.9 -> 1.39.10`) and `delivery-operations` (`1.49.9 -> 1.49.10`) across mechanical companions; otherwise keep versions unchanged (`1.39.9` / `1.49.9`).

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates, trusted minting, exclusive brief creation, lane/owner custody checks, and keep `skills/delivery-operations/AGENTS.md` untouched (`24,568 / 24,576` B).
