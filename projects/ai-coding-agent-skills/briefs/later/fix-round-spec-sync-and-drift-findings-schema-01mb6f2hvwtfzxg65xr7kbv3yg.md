---
title: "Change Brief — Enforce OpenSpec delta sync on review fix rounds and clarify drift findings schema in wave-recap"
type: brief
project: ai-coding-agent-skills
slug: fix-round-spec-sync-and-drift-findings-schema
change_id: fix-round-spec-sync-and-drift-findings-schema-01mb6f2hvwtfzxg65xr7kbv3yg
github_issue: null
friction_id: fix-round-spec-sync-and-drift-schema-20261231
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/dispatch.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-recap/spec.md, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md
scope_specs: delivery-wiki, delivery-wiki-recap, release-train-supervision
lane: later
status: brief
stage: brief
priority: 20
depends_on: none
prs: []
next_action: Run R2 dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Synchronize OpenSpec Deltas During Fix Rounds and Document Drift Findings Schema

## Goal

Prevent review-driven fix rounds from introducing verified `code-ahead` spec drift without bypassing frozen-plan approval, and expose the exact `wave-recap --findings` JSON response envelope in CLI help and pending drift previews so read-only drift auditors emit schema-valid JSON on the first pass.

## Scope

1. **Fix-round spec coverage checkpoint & frozen-plan safety (`release-train-supervision`):**
   - Document an explicit Driver/Supervisor checkpoint before successor review on Stage 1 / Stage 2 fix rounds in `skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md` (keeping `autonomous-implementation-review/SKILL.md` within its `5,500`-char cap via version-only bump) and `release-train-supervisor/references/{cli-efficiency.md,driver-safeguards.md,dispatch.md}` (adding zero new files to `release-train-supervisor`'s `50/50` inventory), backed by normative delta in `openspec/specs/release-train-supervision/spec.md` (`<= 45,000 B`):
     - If the fix restores behavior already covered by the frozen delta/canonical spec, keep the frozen planning files untouched and record verified spec coverage in fix handover.
     - If the fix adds, removes, or narrows user-facing controls, edge-case guards, or config outputs beyond the frozen plan, verify the active owning store (`openspec/` in-repo vs `--store <id>` for external/shadow stores; never create product `openspec/` in zero-footprint repos), require an explicit plan/spec amendment plus successor frozen-plan approval (or Operator Decision Card on goal/scope/acceptance boundary drift), then re-run strict validation, gates, and independent review on the updated candidate. Hold immediately when amendment authority is absent.
2. **Expose drift finding schema cleanly in `wiki-help.mjs` & `wiki-wave-recap.mjs` (`wiki-delivery-sync`):**
   - Add the copyable `wave-recap --findings` envelope and `validateDivergence` field rules to `subcommandHelp["wave-recap"]` in `wiki-help.mjs` (concise ~300–500 B addition, keeping `wiki-help.mjs < 50,000 B`).
   - Emit `finding_schema` strictly as additive metadata in pending JSON drift previews (`source === undefined`, concise `< 15` lines / `< 800 B` in `wiki-wave-recap.mjs`, keeping `< 900` lines / `< 50,000 B`), strictly outside `request_id` calculation and outside persisted completed recaps (`logs/wave-recaps/<project>/<wave_id>.json`):
     - Top-level JSON array containing one response object per current `request_id` (including `findings: []` for clean requests);
     - Item fields `{ key, type, confirmed, summary, citations }` (`key` slug `<= 80` chars; `type` in `spec-ahead | code-ahead | contradiction`; boolean `confirmed`; nonblank hygiene-checked `summary <= 500` chars; repo-relative `path:line` `citations` / split `spec_citations` + `code_citations` referencing both `request.spec` and tracked non-`openspec/` implementation).
3. **Regression coverage in existing test suites (`tests/delivery-operations.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`):**
   - CLI `--help` + pending preview `finding_schema` round-trip, stable `request_id`, unchanged completed recap bytes, and byte-for-byte replay idempotence;
   - Fail-closed refusals for stale/duplicate/missing request IDs, invalid/out-of-range/missing-implementation citations, and unsafe summaries;
   - Fix-round tests covering unchanged spec semantics, authorized amendment + re-validation, and frozen-plan hold (both in-repo and `--store <id>` ownership).

## Hard Invariants

- Preserve `openspec-planning-and-freeze`: modifying covered planning files during implementation/fix rounds stops automatic continuation until re-approved by the applicable authority.
- Preserve `validateDivergence` fail-closed checks, privacy hygiene, `request_id` digests, and byte-for-byte completed recap persistence.
- Respect all repository size limits (`autonomous-implementation-review/SKILL.md <= 5,500` chars, `release-train-supervisor <= 50` files, `wiki-wave-recap.mjs < 900` L / `< 50,000 B`, `wiki-help.mjs < 50,000 B`, `openspec/specs/release-train-supervision/spec.md <= 45,000 B`).

## Non-Goals

- Weakening `validateDivergence` or auto-approving unapproved scope/acceptance boundary changes during fix rounds.

## Done Looks Like

- Fix-round guidance enforces spec-sync with frozen-plan safety across in-repo and `--store <id>` projects, `wave-recap` help + pending drift preview expose exact schema rules without altering `request_id` or completed recaps, and existing test suites pass.
