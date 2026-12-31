---
title: Change Brief — Isolate default standalone records_root per vault for self-referential projects/wiki
type: brief
project: ai-coding-agent-skills
slug: vault-scoped-wiki-records-root
change_id: vault-scoped-wiki-records-root-01mb3nwb13v6tyf7k6e977w46p
github_issue: 1300
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-vault-lock.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/local-config.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/xdg-records-layout/spec.md, openspec/specs/delivery-wiki-fleet-status/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/external-contribution-intake/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/xdg-records.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, docs/delivery-operations.md, docs/claude-installation.md, docs/environment-preparation.md, docs/openspec-workflow.md, docs/openspec-operator-runbook.md, AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, CHANGELOG.md
scope_specs: xdg-records-layout, delivery-wiki-fleet-status, delivery-wiki-onboarding, external-contribution-intake
lane: now
status: brief
stage: proposing
priority: 15
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: []
next_action: "Phase 1 OpenSpec propose and charter-v1 freeze review in driver-vault-records"
worktree_head: 522fafa290d9ad78cd15b34fe0c49d9f7ec95a31
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.2-sol
brief_review_at: 2026-12-31
brief_review_sha256: 982b10abc8fca17d09ff380e9c825d4774954f55346ee53f182bcb9e0eeacaf0
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-medium
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 982b10abc8fca17d09ff380e9c825d4774954f55346ee53f182bcb9e0eeacaf0
brief_review_2_family: gemini
---

# Change Brief: Isolate default standalone records_root per vault for self-referential projects/wiki

> Cross-wiki feedback submitted from a downstream delivery-wiki vault and refined from dual-model R1/R2 reviews (`codex` + `agy`).

## Goal

Isolate default private `records_root` for each independent delivery-wiki vault's self-referential `projects/wiki/` project across **all** readers, writers, and intake/admission/dispatch callers via one shared vault-aware resolver, while preserving explicit bindings, fail-closed legacy admission evidence checks, generic standalone layouts, subprocess-free fleet discovery, and already-isolated `.vault-state-*` bus state.

### Architecture & Resolution Design

#### 1. Shared vault-scoped self-project `records_root` identity (private, opaque, rename-safe)
Recognize self-referential `projects/wiki/` cleanly against existing generated `projects/wiki/PROJECT.md` scaffolds (`type: project`, without requiring an optional `project_key: wiki` field) and derive its default `records_root` strictly from **private local identity**:
1. **Explicit `[projects.wiki]` binding or self-project override in `_meta/local.md`:** Precedence for self-project `wiki`: native `[projects.wiki]` `records_root_<platform>` row binding -> plain `[projects.wiki]` `records_root` row binding -> validated platform override `settings.wiki_records_root_<platform>` -> plain `settings.wiki_records_root` -> vault-scoped default (retaining diagnostics for unusable or foreign-only bindings, never falling back across invalid/foreign overrides, and never weakening strict `readBindingDocument()` / `verifiedProjectBinding()` validation on non-`wiki` rows, which require `repository` + distinct `repository_root`).
2. **Private locally provisioned `vault_id` (optional rename stability):** Stored strictly in private `_meta/local.md` settings (or private vault-state metadata) — never tracked in `projects/wiki/PROJECT.md` (preserving clone/fork uniqueness, byte-identical scaffolds, and `doctor` checks).
3. **Opaque canonical-path digest fallback:** `wiki-<sha256(nativePathKey(realpathSync.native(vaultRoot)))[:12]>` under the resolved state base (`XDG_STATE_HOME` / OS default) — reusing `wiki-vault-lock.mjs` canonicalization, matching `^[a-z][a-z0-9-]*$`, avoiding private basename disclosure and Windows `MAX_PATH`/reserved-name traps, and preserving Windows `...\openspec-delivery\<key>\state` vs. explicit-XDG layouts. `XDG_STATE_HOME` supplies the base directory for default derivation while explicit CLI/env `OPENSPEC_DELIVERY_RECORDS_ROOT` / `RECORDS_ROOT` still participate independently in `admissionRoots()` canonical comparison (`records-root-ambiguous`).

#### 2. Caller-specific override, admission, dispatch, and legacy-evidence contracts
- **`wiki-fleet-status.mjs` (100% read-only & subprocess-free):** Read `localSections().settings` and `[projects.wiki]` rows via existing in-process `identity()`/`probe()` checks — **never** call `privateSettings()` / PowerShell `verifyWindowsAcl` on Windows (`tests/wiki-fleet-status.mjs` subprocess trap). Still ignore global `OPENSPEC_DELIVERY_RECORDS_ROOT` / `RECORDS_ROOT`; invalid/foreign-platform overrides yield `null` + diagnostic without falling back to default. If two independent vaults resolve to the same canonical `records_root` (copied `vault_id` or identical override), return **`null` for records-derived fields** (`inbox.pending_notes`, `train`, `budget`) with privacy-safe `records-root-shared` naming peer aliases only (zero raw paths/notes), while keeping independent lane counts and `.vault-state-*` bus counts intact.
- **Admission & dispatch callers (`wiki-contribution-intake.mjs`, `wiki-issue-intake.mjs`, `wiki-brief-grooming.mjs`, `wiki-check.mjs`, `driver-prompt.mjs`):**
  - Supply verified vault context so `admissionRoots()` default derivation matches readers, apply self-bindings explicitly in canonical comparison (`records-root-ambiguous`), and run `legacyAbsence()` fail closed whenever relevant legacy `openspec-delivery/wiki/` intake evidence (associations, decisions, revocations) exists or its absence cannot be verified (holding promotion, rewrite, and dispatch even when the new scoped root has no `intake/` directory). Preserve explicitly pinned legacy runs via verified runtime/pin upgrade without silent reassignment.
  - Because `driver-prompt.mjs` runs from the independently installed `release-train-supervisor` package (`../wiki-delivery-sync` is not co-located in isolated installs), execute a package-safe handoff against the verified vault runtime/CLI (or self-contained resolved paths) and enforce the legacy absence check **before** returning early on a marker-free brief.
- **`wiki-env-probe.mjs` & `wiki.mjs`:** Emit one deduplicated `wiki` entry reflecting the effective resolved root (preserving `#1287` policy output & guarded transitions), expose a printable resolver (`wiki.mjs records-root --project wiki --json` or `env-probe`), and keep `configRoot` / `intake-runtime.json` explicitly unscoped (locked out of scope to avoid `contribution-admission.mjs` configRoot disagreement).
- **Legacy `openspec-delivery/wiki/` state (`fleet-status` & `doctor`):** Inspect independently and emit a single unattributed `legacy-wiki-records-unattributed` advisory without double-counting, auto-merging, auto-migrating active grants/locks/pins, or breaking healthy-vault empty-diagnostics snapshots.

## Scope & Headroom Discipline

- **File/line/byte budgets & upgrade compatibility:** `wiki-delivery-sync` sits at `57/60` skill package files (`<= 58/60` if extracting `<= 1` shared resolver module), while `starterFiles()` / `runtimeNames` currently generates **`38` manifest entries** (expanding to **`39` entries** if 1 helper is added). Retain the exact prior **`38`-entry `runtimeNames` inventory** inside `wiki-runtime.mjs` `parseRuntimeOwnership()` alongside any updated **`39`-entry inventory** (and test upgrading a vault generated from that 38-entry baseline manifest alongside fresh installs so upgrades never fail with `"Ambiguous runtime ownership"`). Keep `wiki-help.mjs` `< 50,000 B`, `SKILL.md <= 18,450 B` (put detailed docs in `references/`), `external-contribution-intake/spec.md` `< 45,000 B`, and follow `PROJECT.md` `parallel_companions` recipes across packaging/docs/tests (`packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `CHANGELOG.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, guides).

## Hard Invariants

- Readers, writers, admission, and `driver-prompt.mjs` dispatch agree on the exact scoped `records_root` for `wiki` (with package-safe cross-skill resolution); `wiki-fleet-status.mjs` stays 100% read-only and subprocess-free.
- `legacyAbsence()` holds promotion, rewrite, and marker-free `driver-prompt.mjs` dispatch whenever legacy `openspec-delivery/wiki/` evidence exists or legacy absence cannot be verified (including when the new scoped root lacks `intake/`); strict `records-root-ambiguous` / `config-root-ambiguous` checks stay fail closed, and pinned legacy runs are preserved.
- Shared colliding roots (`records-root-shared`) return `null` for records-derived fields; prior `38`-entry `parseRuntimeOwnership()` baseline manifests remain upgradable without ownership ambiguity; `configRoot` / `intake-runtime.json` stays untouched.

## Non-Goals

- Vault-scoping `configRoot` / `intake-runtime.json` (deferred to a separate paired follow-up that includes `contribution-admission.mjs`), renaming `projects/wiki/`, changing non-`wiki` `standaloneRoots(<project>)` layouts, or auto-migrating active legacy locks/grants/pins.

## Done Looks Like

- Two independent vaults (identical basenames or tracked `repository` metadata) with no private bindings resolve distinct `wiki` `records_root`s (`0` cross-leaked observations), explicit `[projects.wiki]` / self-overrides / `XDG_STATE_HOME` / canonical disagreements behave deterministically across fleet, env-probe, intake, grooming, and dispatch, aliases/junctions of one vault resolve identically, and copied `vault_id` / colliding overrides trigger `records-root-shared` + `null` records-derived fields.
- Admission & installed `driver-prompt.mjs` tests prove fail-closed holds on stripped markers, revoked decisions, empty new scoped root (no `intake/`), and unreadable legacy stores while preserving explicitly pinned legacy runs.
- Existing `38`-entry baseline manifest vault upgrade tests, subprocess traps (`tests/wiki-fleet-status.mjs`), native row precedence tests, `delivery-operations-env-probe.test.mjs`, `xdg-records.test.mjs`, packaging/installer/CLI `dist` tests, script/spec/skill headroom gates, and `npm test` pass cleanly.
