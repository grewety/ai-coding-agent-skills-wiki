---
title: Change Brief — Isolate default standalone records_root per vault for self-referential projects/wiki
type: brief
project: ai-coding-agent-skills
slug: vault-scoped-wiki-records-root
change_id: vault-scoped-wiki-records-root-01mb3nwb13v6tyf7k6e977w46p
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-vault-lock.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/local-config.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, openspec/specs/xdg-records-layout/spec.md, openspec/specs/delivery-wiki-fleet-status/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/external-contribution-intake/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/xdg-records.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations-wave-train.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, docs/delivery-operations.md, docs/openspec-operator-runbook.md, AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, CHANGELOG.md
scope_specs: xdg-records-layout, delivery-wiki-fleet-status, delivery-wiki-onboarding, external-contribution-intake
lane: later
status: brief
stage: brief
priority: 15
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: []
next_action: Re-review overhauled brief (R2 dual-model) after admission & headroom fixes
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Isolate default standalone records_root per vault for self-referential projects/wiki

> Cross-wiki feedback submitted from a downstream delivery-wiki vault and overhauled from dual-model R1 reviews (`codex` + `agy`). Sequenced cleanly after `#1287` (`default-concurrent-next-promotion-policy`).

## Goal

Isolate default private `records_root` for each independent delivery-wiki vault's self-referential `projects/wiki/` project across **all** readers, writers, and intake/admission callers via one shared vault-aware resolver, while preserving explicit bindings, fail-closed legacy admission evidence checks, generic standalone layouts, subprocess-free fleet discovery, and already-isolated `.vault-state-*` bus state.

### Architecture & Resolution Design

#### 1. Shared vault-scoped self-project `records_root` identity (private, opaque, rename-safe)
Recognize self-referential `projects/wiki/` cleanly against existing generated `projects/wiki/PROJECT.md` scaffolds (`type: project`, without requiring an optional `project_key: wiki` field) and derive its default `records_root` strictly from **private local identity**:
1. **Explicit self-project override in `_meta/local.md`:** Support validated `settings.wiki_records_root[_<platform>]` without weakening strict `readBindingDocument()` / `verifiedProjectBinding()` validation on non-`wiki` project rows (which require `repository` + distinct `repository_root`).
2. **Private locally provisioned `vault_id` (optional rename stability):** Stored strictly in private `_meta/local.md` settings (or private vault-state metadata) — never tracked in `projects/wiki/PROJECT.md` (preserving clone/fork uniqueness, byte-identical scaffolds, and `doctor` checks).
3. **Opaque canonical-path digest fallback:** `wiki-<sha256(nativePathKey(realpathSync.native(vaultRoot)))[:12]>` — reusing `wiki-vault-lock.mjs` canonicalization, matching `^[a-z][a-z0-9-]*$`, avoiding private basename disclosure and Windows `MAX_PATH`/reserved-name traps, and preserving Windows `...\openspec-delivery\<key>\state` vs. explicit-XDG layouts.

#### 2. Caller-specific override, admission, and legacy-evidence contracts
- **`wiki-fleet-status.mjs` (100% read-only & subprocess-free):** Read `localSections().settings` with existing in-process `identity()`/`probe()` checks — **never** call `privateSettings()` / PowerShell `verifyWindowsAcl` on Windows (`tests/wiki-fleet-status.mjs` subprocess trap). Precedence: applicable platform self-override -> plain self-override -> vault-scoped default (still ignoring global `OPENSPEC_DELIVERY_RECORDS_ROOT` / `RECORDS_ROOT`; invalid/foreign-platform overrides yield `null` + diagnostic without falling back to default). If two independent vaults resolve to the same canonical `records_root` (copied `vault_id` or identical override), return **`null` for records-derived fields** (`inbox.pending_notes`, `train`, `budget`) with privacy-safe `records-root-shared` naming peer aliases only (zero raw paths/notes), while keeping independent lane counts and `.vault-state-*` bus counts intact.
- **Admission & association callers (`wiki-contribution-intake.mjs`, `wiki-issue-intake.mjs`, `wiki-brief-grooming.mjs`, `wiki-check.mjs`, `driver-prompt.mjs`):** Supply verified vault context so default `recordsRoot` derivation matches readers, apply self-bindings explicitly in canonical comparison (`records-root-ambiguous`), and make `legacyAbsence()` fail closed whenever relevant legacy `openspec-delivery/wiki/` intake evidence (associations, decisions, revocations) exists or its absence cannot be verified (holding promotion, rewrite, and dispatch rather than treating a marker-free brief as ordinary maintenance). Preserve explicitly pinned legacy runs via verified runtime/pin upgrade without silent reassignment.
- **`wiki-env-probe.mjs` & `wiki.mjs`:** Emit one deduplicated `wiki` entry reflecting the effective resolved root (preserving `#1287` policy output & guarded transitions), expose a printable resolver (`wiki.mjs records-root --project wiki --json` or `env-probe`), and keep `configRoot` / `intake-runtime.json` explicitly unscoped (locked out of scope to avoid `contribution-admission.mjs` configRoot disagreement; tracked for separate follow-up).
- **Legacy `openspec-delivery/wiki/` state (`fleet-status` & `doctor`):** Inspect independently and emit a single unattributed `legacy-wiki-records-unattributed` advisory without double-counting, auto-merging, auto-migrating active grants/locks/pins, or breaking healthy-vault empty-diagnostics snapshots.

## Scope & Headroom Discipline

- **File/line/byte budgets:** `wiki-delivery-sync` sits at `57/60` files — allow at most `<= 1` extracted shared resolver module (`58/60`, updating `wiki-runtime.mjs` `parseRuntimeOwnership()` runtimeNames baseline and packaging/installer tests). Avoid adding bloat to `wiki-help.mjs` (already `~46,589 B` vs `50,000 B` cap), keep `SKILL.md <= 18,450 B` (`tests/well-known-skills.test.mjs` limit; place detailed guidance in `references/local-environment-onboarding.md` and `references/bootstrap-and-migration.md`), keep `external-contribution-intake/spec.md` (`38,045 B`) deltas minimal (`< 45,000 B` projected), and rebase cleanly onto post-`#1287` `main` using `PROJECT.md` `parallel_companions` recipes (`packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `CHANGELOG.md`, `AGENTS.md`, guides, and packaging/docs tests).

## Hard Invariants

- Readers, writers, and admission callers agree on the exact scoped `records_root` for a vault's self-project `wiki`; `wiki-fleet-status.mjs` stays 100% read-only and subprocess-free (zero Windows `verifyWindowsAcl` PowerShell calls).
- Admission holds promotion, rewrite, and dispatch whenever legacy `openspec-delivery/wiki/` evidence exists or legacy absence cannot be verified; strict `records-root-ambiguous` / `config-root-ambiguous` checks stay fail closed, and pinned legacy runs are preserved.
- Ambiguous shared self-project roots (`records-root-shared`) return `null` for records-derived fields without cross-attributing data or leaking raw paths.
- Never weaken non-`wiki` `readBindingDocument()` / `verifiedProjectBinding()` validation, modify `configRoot` / `intake-runtime.json` layout here, or introduce tracked IDs into scaffolded `projects/wiki/PROJECT.md`.

## Non-Goals

- Vault-scoping `configRoot` / `intake-runtime.json` (deferred to a separate paired follow-up that includes `contribution-admission.mjs`), renaming `projects/wiki/`, changing non-`wiki` `standaloneRoots(<project>)` layouts, or auto-migrating active legacy locks/grants/pins.

## Done Looks Like

- Two independent vaults (identical basenames or tracked `repository` metadata) with no private bindings resolve distinct `wiki` `records_root`s (`0` cross-leaked observations), while aliases/junctions of one vault resolve identically without false warnings; copied `vault_id` / colliding overrides trigger `records-root-shared` + `null` records-derived fields.
- Admission tests prove fail-closed holds on stripped intake markers, revoked decisions, empty new scoped root, and unreadable legacy `openspec-delivery/wiki/` stores, while preserving explicitly pinned legacy runs and rejecting canonical `records-root-ambiguous` mismatches across `wiki-issue-intake`, `wiki-brief-grooming`, `wiki-check`, and `driver-prompt`.
- Subprocess traps (`tests/wiki-fleet-status.mjs`), `delivery-operations-env-probe.test.mjs`, `xdg-records.test.mjs`, packaging/installer/CLI `dist` tests, script/spec/skill headroom gates, and `npm test` pass cleanly on post-`#1287` `main`.
