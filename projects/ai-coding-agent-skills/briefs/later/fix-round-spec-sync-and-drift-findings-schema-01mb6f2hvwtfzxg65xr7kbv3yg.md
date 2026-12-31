---
title: "Change Brief — Enforce OpenSpec delta sync on review fix rounds and clarify drift findings schema in wave-recap"
type: brief
project: ai-coding-agent-skills
slug: fix-round-spec-sync-and-drift-findings-schema
change_id: fix-round-spec-sync-and-drift-findings-schema-01mb6f2hvwtfzxg65xr7kbv3yg
github_issue: null
friction_id: fix-round-spec-sync-and-drift-schema-20261231
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/dispatch.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-recap/spec.md, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md
scope_specs: delivery-wiki, delivery-wiki-recap, release-train-supervision
lane: later
status: brief
stage: brief
priority: 20
depends_on: supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2, rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz
prs: []
next_action: "Run R8 dual-model brief review; promote after #1288 (PR #1293) and #1292 (PR #1294) merge"
worktree_head: null
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.2-sol
brief_review_at: 2026-12-31
brief_review_sha256: 472abef43635760915f0aa9c08b161fac3dee7d49187c28d6daccd22a781c366
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-medium
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 472abef43635760915f0aa9c08b161fac3dee7d49187c28d6daccd22a781c366
brief_review_2_family: gemini
---

# Change Brief: Synchronize OpenSpec Deltas During Fix Rounds and Document Drift Findings Schema

## Goal

Prevent review-driven fix rounds from introducing verified `code-ahead` spec drift without bypassing frozen-plan approval, and expose the exact `wave-recap --findings` JSON response envelope in CLI help and pending drift previews so read-only drift auditors emit schema-valid JSON on the first pass.

## Scope

1. **Fix-round spec coverage checkpoint & frozen-plan safety (`release-train-supervision`):**
   - Document an explicit Driver/Supervisor checkpoint before successor review on Stage 1 / Stage 2 fix rounds in `skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md` (keeping `autonomous-implementation-review/SKILL.md` within its `5,500`-char cap via version-only bump) and `release-train-supervisor/references/{cli-efficiency.md,driver-safeguards.md,dispatch.md}` (adding zero new files to `release-train-supervisor`'s `50/50` inventory), backed by a normative `release-train-supervision` spec update in `openspec/specs/release-train-supervision/spec.md` (`<= 45,000 B`):
     - Compute the **effective spec** by applying the active change's frozen delta over the verified canonical spec baseline (with delta taking precedence on overrides).
     - **Restoring effective-spec behavior:** When the fix restores behavior already required by the effective spec, leave frozen planning bytes untouched and record verified spec coverage in fix handover.
     - **User-facing behavior change outside the effective spec (including changed defaults, widened accepted ranges, or added/removed/narrowed controls):** Follow the exact freeze-safe sequence: verify the full pre-edit amendment/validation/review/successor-freeze grant and the owning store (`openspec/` in-repo vs `--store <id>` external/shadow store; never create product `openspec/` in zero-footprint repos) **before** editing -> stop for Operator Decision Card disposition **before** mutation on material goal/scope/acceptance drift -> have the **Driver (sole delta writer)** amend the active change's delta in the owning store -> bind strict validation (`--strict`) and an accepted independent planning review under the inherited review policy to the exact successor freeze **before** exact successor approval, and require explicit **Operator disposition** before brief-bound execution resumes whenever covered planning bytes changed after freeze (`openspec-planning-and-freeze`) -> implement code/tests -> rerun verification gates and Stage 1 / Stage 2 independent review on the updated candidate. Hold immediately when amendment/freeze authority is absent.
2. **Expose drift finding schema cleanly in `wiki-help.mjs`, `self-improvement-loop.md`, `delivery-wiki-recap`, & `wiki-wave-recap.mjs` (`wiki-delivery-sync` / `release-train-supervisor`):**
   - Add a normative `delivery-wiki-recap` spec update (`openspec/specs/delivery-wiki-recap/spec.md`) specifying when `drift.finding_schema` appears, requiring minimum citation evidence (`request.spec` anywhere in citations + at least one tracked non-`openspec/` implementation path verified by the reviewer, with CLI validating tracked non-`openspec/` path group and 1-based line bounds, permitting additional valid `openspec/` citations), and guaranteeing unchanged `request_id` digests and completed recap persistence bytes.
   - Define one shared hoisted finding-schema helper in `scaffold.mjs` (keeping `scaffold.mjs < 900` L and `wiki-wave-recap.mjs` growth `< 15` lines / `< 400 B`, `< 900` L / `< 50,000 B`) evaluated dynamically at render time in `wiki-help.mjs` (~300–500 B, keeping `< 50,000 B`; zero top-level template interpolation so importing `scaffold.mjs` directly never triggers an ESM circular-import `ReferenceError`) and reused by `wiki-wave-recap.mjs`, plus update `release-train-supervisor/references/self-improvement-loop.md` so drift-auditor instructions align with `{ request_id, findings: [] }` on clean requests, minimum evidence (exact `request.spec` anywhere in `spec_citations[]`/citations + tracked non-`openspec/` implementation evidence), and split-array path groups (`spec_citations[]` ONLY `openspec/` paths; `code_citations[]` ONLY tracked non-`openspec/` paths).
   - Emit `drift.finding_schema` (`{ top_level: "array", item_shape: { request_id: "string (one object per current request, scalar ID)", findings: "array ([] when clean)" }, finding_fields: ["key", "type", "confirmed", "summary", "citations|spec_citations+code_citations"], key_rule: "starts with lowercase ASCII letter [a-z], lowercase alphanumeric segments separated by single hyphens '-', length <= 80", confirmed_rule: "boolean", summary_rule: "nonblank string <= 500 chars passing hygiene checks", allowed_types: ["spec-ahead", "code-ahead", "contradiction"], citation_rule: "positive 1-based in-range repo-relative path:line against respective pinned snapshots; every finding MUST cite exact request.spec anywhere in spec_citations[]/citations[] plus >=1 tracked non-openspec path (reviewer verifies implementation relevance; extra valid openspec/ citations allowed); provide either citations[] or both spec_citations[] (openspec/ paths ONLY) and code_citations[] (non-openspec/ paths ONLY), never mix" }`) strictly as output-only JSON metadata on pending drift previews (`source === undefined && !audit.complete`, i.e., `requests.length > 0`), strictly outside `request_id` calculation and never passed to `writeWaveRecap` or persisted in completed recaps (`logs/wave-recaps/<project>/<wave_id>.json`), including zero-request `complete: true` recaps.
3. **Contract & regression test coverage (`tests/delivery-operations.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`, `tests/documentation.test.mjs`):**
   - Direct `scaffold.mjs` import + CLI `--help` + `self-improvement-loop.md` + pending preview `drift.finding_schema` shape and parity checks, stable `request_id`, unchanged completed recap bytes, and byte-for-byte replay of a zero-request recap seeded from `6684edbb`-produced JSON / separately fixed expected bytes without `--findings` (asserting exact byte equality, `drift.complete === true`, and absence of `finding_schema`);
   - Fail-closed `validateDivergence` boundary tests: stale/duplicate/missing request IDs, mixed `citations` + `spec_citations`/`code_citations`, missing `request.spec` or missing implementation citation on both forms, out-of-range/`0`/wrong-spec/wrong-group (`non-openspec` in `spec_citations` and `openspec` in `code_citations`) split citations, leading-digit/invalid `key`, non-boolean `confirmed`, and blank/oversized/unsafe `summary` (testing both valid `citations[]` and split `spec_citations[] + code_citations[]` forms, including a passing split-array case with an extra valid `openspec/` citation placed **first** before `request.spec`);
   - Doc/spec/handoff contract assertions for Part 1 (no new executable runtime script in `openspec-delivery` is required beyond existing freeze checks) verifying effective-spec precedence (including a conflict case where the frozen delta overrides canonical behavior), in-repo vs `--store <id>` ownership, sole-writer Driver delta amendment + full pre-edit grant + strict validation/independent planning review bound to exact successor freeze before approval, Operator disposition on post-freeze covered-byte mutation, and hold without authority; plus sequencing `#1288`/`#1292` merges before freeze/dispatch.

## Hard Invariants

- Preserve `openspec-planning-and-freeze`: modifying covered planning files during implementation/fix rounds stops automatic continuation until re-approved by the applicable authority.
- Preserve `validateDivergence` fail-closed checks, privacy hygiene, `request_id` digests, and byte-for-byte completed recap persistence.
- Respect all repository size limits (`autonomous-implementation-review/SKILL.md <= 5,500` chars, `release-train-supervisor <= 50` files, `wiki-wave-recap.mjs < 900` L / `< 50,000 B`, `wiki-help.mjs < 50,000 B`, `openspec/specs/release-train-supervision/spec.md <= 45,000 B`).

## Non-Goals

- Weakening `validateDivergence` or auto-approving unapproved scope/acceptance boundary changes during fix rounds.

## Done Looks Like

- Fix-round guidance enforces spec-sync with frozen-plan safety across in-repo and `--store <id>` projects, `wave-recap` help + pending drift preview expose exact schema rules without altering `request_id` or completed recaps, and existing test suites pass.
