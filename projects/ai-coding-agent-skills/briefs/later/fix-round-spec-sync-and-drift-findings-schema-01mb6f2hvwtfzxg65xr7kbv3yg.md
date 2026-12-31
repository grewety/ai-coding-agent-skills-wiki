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
next_action: Run R3 dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Synchronize OpenSpec Deltas During Fix Rounds and Document Drift Findings Schema

## Goal

Prevent review-driven fix rounds from introducing verified `code-ahead` spec drift without bypassing frozen-plan approval, and expose the exact `wave-recap --findings` JSON response envelope in CLI help and pending drift previews so read-only drift auditors emit schema-valid JSON on the first pass.

## Scope

1. **Fix-round spec coverage checkpoint & frozen-plan safety (`release-train-supervision`):**
   - Document an explicit Driver/Supervisor checkpoint before successor review on Stage 1 / Stage 2 fix rounds in `skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md` (keeping `autonomous-implementation-review/SKILL.md` within its `5,500`-char cap via version-only bump) and `release-train-supervisor/references/{cli-efficiency.md,driver-safeguards.md,dispatch.md}` (adding zero new files to `release-train-supervisor`'s `50/50` inventory), backed by a normative delta in `openspec/specs/release-train-supervision/spec.md` (`<= 45,000 B`):
     - If the fix restores behavior already covered by the frozen delta/canonical spec, leave frozen planning files untouched and record verified spec coverage in fix handover.
     - If the fix adds, removes, or narrows user-facing controls, edge-case guards, or config outputs outside the frozen delta, follow the exact freeze-safe sequence: verify the owning store (`openspec/` in-repo vs `--store <id>` external/shadow store; never create product `openspec/` in zero-footprint repos) and amendment authority **before** editing -> stop for Operator Decision Card disposition **before** mutation on material goal/scope/acceptance drift -> strictly validate and independently (`charter-v1`) review the amended plan **before** issuing exact successor frozen-plan approval -> implement code/tests -> rerun verification gates and Stage 1 / Stage 2 independent review on the updated candidate. Hold immediately if amendment authority is absent.
2. **Expose drift finding schema cleanly in `wiki-help.mjs` & `wiki-wave-recap.mjs` (`wiki-delivery-sync`):**
   - Add the copyable `wave-recap --findings` response envelope and `validateDivergence` field rules to `subcommandHelp["wave-recap"]` in `wiki-help.mjs` (concise ~300–500 B addition, keeping `wiki-help.mjs < 50,000 B`).
   - Emit `drift.finding_schema` (`{ top_level: "array", response_envelope: ["request_id", "findings"], finding_fields: ["key", "type", "confirmed", "summary", "citations|spec_citations+code_citations"], allowed_types: ["spec-ahead", "code-ahead", "contradiction"], citation_rule: "provide either citations[] or both spec_citations[] and code_citations[] (never mix); positive in-range line numbers against pinned snapshots", max_summary_chars: 500 }`) strictly as output-only JSON metadata on pending drift previews (`source === undefined && !audit.complete`, i.e., `requests.length > 0`), strictly outside `request_id` calculation and never passed to `writeWaveRecap` or persisted in completed recaps (`logs/wave-recaps/<project>/<wave_id>.json`), including zero-request `complete: true` recaps.
   - Express the identical envelope (`request_id` array covering all current requests including `findings: []` when clean, `key` slug `<= 80` chars, `type`, boolean `confirmed`, nonblank hygiene-checked `summary <= 500` chars, mutually exclusive `citations[]` OR `spec_citations[] + code_citations[]` referencing both `request.spec` and tracked non-`openspec/` implementation) in both CLI help and `drift.finding_schema`. Keep `wiki-wave-recap.mjs` addition `< 15` lines / `< 800 B` (`< 900` lines / `< 50,000 B`).
3. **Contract & regression test coverage (`tests/delivery-operations.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`, `tests/documentation.test.mjs`):**
   - CLI `--help` + pending preview `drift.finding_schema` shape and parity checks, stable `request_id`, byte-for-byte completed recap persistence & replay idempotence (including a completed zero-request recap written and replayed without `--findings`);
   - Fail-closed refusals for stale/duplicate/missing request IDs, mixed `citations` + `spec_citations`/`code_citations`, out-of-range/wrong-spec/missing-implementation citations, and unsafe summaries (testing both valid `citations[]` and split `spec_citations[] + code_citations[]` forms);
   - Doc/spec/handoff contract assertions for Part 1 (no new executable runtime script in `openspec-delivery` is required beyond existing freeze checks) verifying in-repo vs `--store <id>` ownership, pre-edit amendment authority + strict validation/review before successor freeze approval, and hold behavior when authority is missing.

## Hard Invariants

- Preserve `openspec-planning-and-freeze`: modifying covered planning files during implementation/fix rounds stops automatic continuation until re-approved by the applicable authority.
- Preserve `validateDivergence` fail-closed checks, privacy hygiene, `request_id` digests, and byte-for-byte completed recap persistence.
- Respect all repository size limits (`autonomous-implementation-review/SKILL.md <= 5,500` chars, `release-train-supervisor <= 50` files, `wiki-wave-recap.mjs < 900` L / `< 50,000 B`, `wiki-help.mjs < 50,000 B`, `openspec/specs/release-train-supervision/spec.md <= 45,000 B`).

## Non-Goals

- Weakening `validateDivergence` or auto-approving unapproved scope/acceptance boundary changes during fix rounds.

## Done Looks Like

- Fix-round guidance enforces spec-sync with frozen-plan safety across in-repo and `--store <id>` projects, `wave-recap` help + pending drift preview expose exact schema rules without altering `request_id` or completed recaps, and existing test suites pass.
