---
title: Change Brief — Global multi-project pipeline policy and templates
type: brief
project: ai-coding-agent-skills
slug: global-pipeline-policy-and-templates
change_id: global-pipeline-policy-and-templates-01maymkvjewth6ak0v2q88q00b
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1193
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/pipeline-resolve.mjs, skills/delivery-operations/release-train-supervisor/scripts/pipeline-schema.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner-stages.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-pipeline.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/scripts/effort-profiles.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/triage-recovery.mjs, skills/delivery-operations/release-train-supervisor/scripts/agent-adapters.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/handover.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-pipeline-policy.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-supervisor-runner-boundary.test.mjs, tests/delivery-operations-supervisor-runner-preclaim.test.mjs, tests/delivery-operations-supervisor-runner-recovery.test.mjs, tests/delivery-operations-supervisor-lifecycle.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md, openspec/specs/release-train-pipeline/spec.md
scope_specs: release-train-pipeline
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-29
track: loop-improvement
priority: 15
depends_on: watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj
prs: "1194, 1195"
shipped_commit: d333c9b2
review_gates_required: none
receipt_sha256: none
summary: Implemented global multi-project pipeline policy, opt-in named templates, live composite approval custody, and prompt-driven global configurator in PR 1194 and archived in PR 1195
next_action: none
worktree_head: 724b97fbbf5bf20cbb755966d5b3f0e7e5310157
updated: 2026-12-29
---

# Change Brief: Global multi-project pipeline policy and templates

## Goal

Extend Wave B's per-project `pipeline.json` and Wave D's prompt-driven Pipeline Configurator ([[watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj]]) with a **decoupled, pull-based global configuration layer** (zero project registry) split into two owner-private files under `$CONFIG_ROOT` ([[005-xdg-records-standalone-config-and-ttl]]):

1. **`$CONFIG_ROOT/policy.json`** — host environment bindings, `allowed_adapters`, typed resource ceilings, mandatory locked policy steps, and an optional sparse operator-owned `projects.<project_key>` exception map (stricter or looser than `global`) that local projects can never weaken.
2. **`$CONFIG_ROOT/templates.json`** — overridable shared baselines expressed as complete, independently valid named templates (`extends: "<template>"`) merged via deterministic ID-based DAG operations.

Concept reviewed independently by **Claude Code Opus 5.6 (high)** and **`mcode` MiniMax-M4 (medium)**; all critical security, approval-hashing, fallback, compatibility, and DAG-merge findings from both reviews are folded below.

## Problem Context (Sanitized)

- Today every project maintains a standalone `$RECORDS_ROOT/pipeline.json`, forcing repeated manual edits across vaults when updating default models, host concurrency limits, or cross-project review rules, and coupling durable config to prunable state directories.
- Naive global/local inheritance introduces five subtle policy-bypass hazards identified in dual-model review:
  1. `pipeline.validated.json` fallback can silently run an older weaker pipeline when tightened policy fails compilation.
  2. Pre-policy runners never read `policy.json` and only respect `host.pipelines` approval digests.
  3. Runner options (`max_triage_attempts`, `stall_timeout_ms`, `update_policy`) currently sit outside `digest(pipeline)`.
  4. Missing/deleted `policy.json` looks identical to "no policy configured" unless fail-closed adoption (`policy_required: true`) is pinned.
  5. Ignoring unknown policy/template fields silently bypasses newly added rules on out-of-date runners.

## Scope

Implement via a dedicated pure resolution module (`skills/delivery-operations/release-train-supervisor/scripts/pipeline-resolve.mjs`) feeding the unchanged final `compilePipeline()` validator in `pipeline-schema.mjs` (preserving script headroom). Structured in three sequential milestones (**M1 → M2 → M3**, deliverable together or splittable into sub-briefs E1/E2/E3 if preferred at planning time):

### Milestone 1 — Policy Resolution, Composite Approval, Safe Fallback & Migration

1. **Two-Layer Operator Policy (`$CONFIG_ROOT/policy.json`):**
   - Contains `schema_version`, `min_runner_version`, `global`, optional sparse `projects.<project_key>` map (operator-owned exception index — strictly optional, no project registry), and an explicit non-semantic `metadata` envelope.
   - `project_key` MUST come from the runner's trusted host binding (never from `pipeline.json`), using exact-match restricted charset, own-property lookup, and case-fold collision rejection. Always report which override matched and warn on unmatched keys.
   - Merge `effectivePolicy = resolvePolicy(policy.global, policy.projects[projectKey])` per field: scalars replace, `allowed_adapters` uses an allowlist (never a denylist), mandatory policy steps merge by ID, and operator removal in `projects.<project_key>` is explicit.
   - Compiler invariants (`readOnly === (role !== "driver")`, `cancel_gates_on_reject === true`, required stage roles) stay immutable outside policy so they can never be loosened (e.g., a docs repo may use a cheaper gate, not drop required gate/review).
2. **Typed Clamping with Floors & Directions (No Generic Merge):**
   - Only explicitly typed numeric/tier host ceilings clamp down with a structured `policy_clamped` provenance entry (`requested`, `effective`, `source`, `rule_id`), never rewriting source files:
     - `max_concurrent_by_stage`: floor `>= 1`, enforced at runtime without rewriting the graph.
     - `max_review_rounds`: floor `>= 1`; exhaustion blocks integration.
     - `stall_timeout_ms`: explicit floor and strictly `< timeout`.
     - `max_triage_attempts`: floor `>= 1`.
     - `effort_max`: cannot silently weaken a policy-locked mandatory reviewer (policy conflicting with its own step is a compile error).
     - `timeout` on mandatory review/gate: timeout is never treated as a pass.
   - Malformed values (wrong type, `NaN`, non-integer, negative, forbidden zero) and structural/security weakening attempts always **fail closed**.
3. **Composite Approval Digest & Legacy Compatibility:**
   - When neither global files nor `policy_required: true` are active, effective output and `digest(pipeline)` remain **byte-identical** to existing standalone pipelines.
   - When global config or `policy_required: true` is active, approve a canonical composite digest over `{ contract_version, pipeline, runnerOptions, effectivePolicy }` (binding `max_triage_attempts`, `stall_timeout_ms`, `update_policy`, and clamped execution options) while excluding provenance, warnings, timestamps, absolute paths, and `metadata`.
   - Record source fingerprints (policy, selected template, local pipeline) and host identity separately for audit and cache invalidation.
4. **Safe Fallback, Fail-Closed Adoption & Pre-Policy Runner Protection:**
   - Add host-level `policy_required: true` set on adoption so a missing, deleted, unreadable, or badly permissioned `policy.json` fails closed instead of failing open.
   - Policy, custody, template, schema, and approval failures **never** fall back to `pipeline.validated.json`. Any retained fallback must match all current input fingerprints and re-validate against current policy.
   - **ADR 005 migration rule:** prefer `$CONFIG_ROOT/<project>/pipeline.json`, falling back to `$RECORDS_ROOT/pipeline.json` only when the `$CONFIG_ROOT` file does not exist. An invalid `$CONFIG_ROOT` file never falls through to `$RECORDS_ROOT`; if both exist, stop with an explicit migration error. Adopting policy retires the project's prior `host.pipelines` digests and moves (not copies) `$RECORDS_ROOT/pipeline.json` so pre-policy runners cannot run an unpolicied pipeline.
5. **Mid-Wave Immutability & Cross-OS Custody:**
   - Read each input file once from bytes (no TOCTOU), pin effective pipeline, runner options, and input digests at wave start (global edits apply to the next wave), and halt at the next checkpoint if the approved digest is revoked or the policy digest changes unexpectedly.
   - Treat WSL2 and native Windows as separate hosts with separate `$CONFIG_ROOT` and approvals (no `/mnt/c` sharing or symlinks; reject relative paths, symlinks, junctions, reparse points, and non-private permissions/ACLs; print resolved root and policy digest at preflight; keep non-roaming host ceilings out of roaming `%APPDATA%` or document explicit export/import).

### Milestone 2 — Templates, ID-Based DAG Merging & Forward/Backward Compatibility

1. **Named Complete Templates (`$CONFIG_ROOT/templates.json`):**
   - Shared defaults live inside named, complete, independently valid templates (no partial templates, no implicit global default silently altering legacy standalone projects).
   - Local `pipeline.json` opts in via a **single-level** `extends: "<template>"` (no inheritance chains, no multiple inheritance).
2. **Deterministic ID-Based DAG Merging:**
   - Resolution order is strictly **template → local → policy → `compilePipeline()`** with fixed canonical step ordering (template steps, local additions, policy steps).
   - Step IDs are globally unique and immutable across the entire pipeline; reserve the `policy_` prefix for policy-injected steps.
   - Local operations:
     - `add`: fails if ID already exists or uses the reserved `policy_` prefix.
     - `patch`: narrows to mutable fields only (`id`, `role`, `readOnly`, and stage are immutable); fails on missing ID; single-step stages (`implement`, `fix`, `recap`) allow `patch` only.
     - `disable`: fails on missing ID, on `policy.json`-locked steps, or if any remaining step lists it in `depends_on` (never silently rewire dependencies).
   - Policy-locked steps originate exclusively from `policy.json` (never mutable templates), cannot depend on project-controlled steps, and must pass on the final candidate SHA before `integrate` even if cancelled mid-round (`skipped`, `cancelled`, and `timeout` are never passes).
3. **Strict Forward/Backward Compatibility & `--explain`:**
   - **Unknown fields fail closed by default** in `policy.json` and in the *selected* template (no error-prone `critical_rules` allowlist).
   - Validate only `global` + the active project's entry in `policy.json` and only the *selected* template in `templates.json`, so one project's newer rule or unused template never breaks unrelated projects.
   - Permit arbitrary non-semantic advisory keys only inside an explicit `metadata` envelope (including length-limited `description`, treated strictly as untrusted quoted data; never fetch `$schema` remotely; keep `introduced_in`, `deprecated_by`, and `migration_hint` in the shipped JSON Schema rather than config files).
   - Never ask an LLM to interpret unknown fields at runtime. Add `wave-train-pipeline explain` to print the materialized pipeline, per-field provenance (`policy.json` / `templates.json` / local), and any `policy_clamped` entries.

### Milestone 3 — Prompt-Driven Global Configurator, Batch Preview/Approval & Rollback

1. **Global Configurator Targets & Structural Trust Boundaries (`wave-train-pipeline`):**
   - Support natural-language edits targeting local `pipeline.json` or global `policy.json` / `templates.json` directly without requiring a mandatory extra CLI flag or blocking confirmation gate, enforced by hard structural boundaries:
     - **Explicit scope trigger:** ambiguous prompts always default to the local project; global edits activate only when the prompt explicitly names global scope (`policy.json` / `templates.json`).
     - **Interactive operator source only:** never triggered from repository files, PR/issue comments, Driver output, or unattended Supervisor/Watchdog turns.
     - **Strict edit/approval separation:** the configurator **never** writes `host.pipelines` approvals. Provide a dedicated batch preview + approval CLI (`wave-train-pipeline approve`) that performs a best-effort scan of `$CONFIG_ROOT` and `$RECORDS_ROOT` (explicitly labeled non-authoritative, zero registry dependency).
     - **Deterministic patch writer:** LLM emits a bounded structured patch; deterministic writer validates schema, refuses to edit a `policy.json` it cannot fully validate, semantically preserves untouched `metadata` and unused templates, enforces allowlisted canonical paths + no symlink/reparse traversal + owner-private custody + lock with compare-and-swap on read digest (preventing concurrent lost updates) + atomic write + fsync + rollback snapshot (rollback uses the exact same validation and approval path).
   - Explicitly document the OS threat boundary: owner-private permissions (`0600` / Windows NTFS ACL) protect against drift and cross-user tampering, not a hostile same-user process.
2. **Documentation & Tests:**
   - Update `release-train-supervisor` `SKILL.md`, `references/wave-train.md`, `docs/`, `openspec/specs/release-train-supervision/spec.md`, and bundle metadata.
   - Add offline deterministic unit/integration tests in `tests/delivery-operations-pipeline-policy.test.mjs` covering all minimum acceptance scenarios below.

## Hard Invariants

1. Resolution order is strictly `template -> local -> policy -> compilePipeline()` (policy is always evaluated last).
2. With no global files and `policy_required` unset, output and digests are byte-identical to existing standalone pipelines.
3. Composite approval digest covers every execution-affecting field including `runnerOptions`, clamped values, and `effectivePolicy` (excluding provenance, warnings, and `metadata`).
4. Policy, custody, template, schema, and approval failures never fall back to `pipeline.validated.json`.
5. An invalid `$CONFIG_ROOT/<project>/pipeline.json` never falls through to `$RECORDS_ROOT`; dual-file presence stops with an explicit migration error.
6. Adopting policy retires earlier `host.pipelines` digests and moves `$RECORDS_ROOT/pipeline.json`.
7. Active waves pin compiled inputs; explicit digest revocation or unexpected policy change halts at the next checkpoint.
8. Only `policy.json` defines security locks; local pipelines cannot loosen `effectivePolicy`, and the configurator never approves its own output.
9. Every mandatory policy step must pass on the final candidate SHA before `integrate` (`skipped`, `cancelled`, and `timeout` are never passes).
10. Every clamp has a typed direction, a floor, and a `policy_clamped` provenance entry; malformed values fail closed.
11. Rollback follows the exact same validation and approval path as any forward edit.

## Non-Goals

- Adding a mandatory central project registry or coupling config resolution to Wave D's optional Watchdog `$STATE_ROOT/registry.json`.
- Multi-level template inheritance chains, multiple inheritance, or partial/incomplete templates.
- Automatic cross-host synchronization of `$CONFIG_ROOT` between WSL2, Windows, or remote machines.
- Runtime LLM interpretation of unknown config fields, `$schema` remote fetching, or automatic approval updates.

## Done Looks Like

- `pipeline-resolve.mjs`, `wave-train-runner.mjs`, and `wave-train-pipeline.mjs` implement M1–M3 cleanly within repository script headroom caps, passing all existing suites plus `tests/delivery-operations-pipeline-policy.test.mjs` covering at minimum:
  - Golden digests for existing standalone pipelines (byte-identical backward compatibility)
  - Policy tightened while an older `pipeline.validated.json` exists (no bypass)
  - Pre-policy runner blocked against a migrated project (prior digests retired, legacy file moved)
  - Deleted/missing `policy.json` failing closed when `policy_required: true`
  - Template change to `update_policy` / `runnerOptions` changing the composite approval digest
  - Global edit and explicit digest revocation during an active wave
  - Numeric ceiling clamping with floors and `policy_clamped` provenance vs. fail-closed malformed values and structural weakening
  - Disabling a step with dependents, duplicate/renamed/reserved `policy_` step IDs, and single-step stage protection
  - Project claiming another project's `project_key` (rejected via host binding) and case-fold key collisions
  - Unknown fields failing closed in `policy.json` / selected template while unused templates and `metadata` survive round-trip edits
  - Concurrent global edits caught via compare-and-swap lock, plus edit/approval separation and rollback re-validation.
