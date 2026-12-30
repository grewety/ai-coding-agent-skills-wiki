---
title: Change Brief — Isolate default standalone records_root per vault for self-referential projects/wiki
type: brief
project: ai-coding-agent-skills
slug: vault-scoped-wiki-records-root
change_id: vault-scoped-wiki-records-root-01mb3nwb13v6tyf7k6e977w46p
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-vault-lock.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/local-config.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, openspec/specs/xdg-records-layout/spec.md, openspec/specs/delivery-wiki-fleet-status/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/external-contribution-intake/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/xdg-records.test.mjs, docs/delivery-operations.md, docs/openspec-operator-runbook.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, CHANGELOG.md
scope_specs: xdg-records-layout, delivery-wiki-fleet-status, delivery-wiki-onboarding, external-contribution-intake
lane: later
status: brief
stage: brief
priority: 15
depends_on: none
prs: []
next_action: Confirm promotion, GitHub issue binding, and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Isolate default standalone records_root per vault for self-referential projects/wiki

> Cross-wiki feedback submitted from a downstream delivery-wiki vault and reviewed against the codebase by Astra 6.3 High (`codex`) and Claude Opus 5.5 High (`agy`).

## Goal

Isolate default private records for each independent delivery-wiki vault's self-referential `projects/wiki/` (`project_key: wiki`) project across both readers and writers via one shared vault-aware resolver, while preserving existing explicit bindings, trusted admission ambiguity checks, generic standalone layouts, and already-isolated vault-bus state.

### Observed Problem & Reproduction

- Every delivery-wiki vault uses `projects/wiki/` (`project_key: wiki`) as a self-link representing *that* vault's control-plane work.
- When `_meta/local.md` has no explicit self-project records override, `wiki-fleet-status.mjs` (`recordsDirectory()`), `wiki-env-probe.mjs`, and `wiki-contribution-intake.mjs` fall back to `standaloneRoots("wiki", ...)` → `<state-base>/openspec-delivery/wiki`.
- Operators and writers (`feedback-loop.mjs`, `wiki-bus.mjs`, `wiki-portfolio.mjs`, `wiki-heartbeat.mjs`, `session-rotation.mjs`, `wave-train.mjs`) also target that documented default path via `RECORDS_ROOT` / `--records-root`.
- **Reproduced impact:** With two independent vaults and no private bindings, `fleetStatus()` leaks **not only** `inbox.pending_notes` (`1` on both vaults) **but also** `train` state (`grant.json` and `wave-train.pause` → `train.paused: true` on both vaults, an authority-display risk) and `portfolio-wiki-budget.json` (read directly under the records root), with zero diagnostics.
- **Already isolated:** Vault-bus counts (`incoming`, `pending`, `held`) already live in per-vault `.vault-state-<sha>` and do not collide.

### Architecture & Resolution Design

#### 1. Shared vault-scoped self-project identity (private, opaque, rename-safe)
Derive the default records directory for the self-referential `project_key: wiki` from a **private local instance identity** rather than tracked repository metadata:
1. **Explicit self-project override in `_meta/local.md`:** Support a dedicated validated self-project setting (e.g., `settings.wiki_records_root[_<platform>]`) without weakening strict `readBindingDocument()` / `verifiedProjectBinding()` validation on non-`wiki` project rows (which require `repository` + distinct `repository_root`).
2. **Private locally provisioned instance ID (for rename stability):** Optional opaque `vault_id` stored strictly in private `_meta/local.md` settings (or private vault-state metadata) — never tracked in `projects/wiki/PROJECT.md` (avoiding clone/fork collisions and preserving byte-identical scaffold output and `doctor` project classification).
3. **Opaque canonical-path digest fallback:** `wiki-<sha256(nativePathKey(realpathSync.native(vaultRoot)))[:12]>` — reusing `wiki-vault-lock.mjs` canonicalization (Windows drive/path normalization, POSIX case preservation, symlink/alias deduplication), matching `^[a-z][a-z0-9-]*$` (required by `driver-prompt.mjs` / `admissionRoots`), avoiding private vault basename disclosure and Windows `MAX_PATH` / reserved-name traps, and preserving Windows' `...\openspec-delivery\<key>\state` suffix vs. explicit-XDG layout.

#### 2. Caller-specific override policies (do not collapse into one global precedence rule)
Preserve each subsystem's existing security contract while sharing the vault-aware default derivation:
- **`wiki-fleet-status.mjs` (multi-vault read-only):** Applicable platform self-override → plain self-override → vault-scoped default. Continue ignoring global `OPENSPEC_DELIVERY_RECORDS_ROOT` / `RECORDS_ROOT`; keep malformed, unsafe, or foreign-platform-only overrides unavailable (`null` + diagnostic) without falling back to default.
- **`wiki-contribution-intake.mjs` / `wiki-issue-intake.mjs` / `wiki-check.mjs` (trusted admission):** Preserve strict `records-root-ambiguous` / `config-root-ambiguous` disagreement rejection (`external-contribution-intake/spec.md`) — never silently override conflicting roots. Pass verified vault context so default derivation agrees with readers.
- **`wiki-env-probe.mjs`:** Emit one deduplicated `wiki` entry reflecting the effective resolved root (including self-overrides) and flag ambient global overrides or legacy unscoped roots.
- **Writers & operators (`wiki.mjs`):** Expose a deterministic, printable resolver (e.g., `wiki.mjs records-root --project wiki --json` or `env-probe`) and update operator runbooks so writers and Supervisors target the exact same scoped root as readers.

#### 3. Explicit boundary on `configRoot` and `worktreesRoot` (decide during proposal)
- `standaloneRoots()` currently keys `configRoot`, `recordsRoot`, and `worktreesRoot` by `project`; `configRoot` holds `intake-runtime.json` pinned to `pin.vault === realpath(root)` (so two vaults sharing `configRoot` can also collide on admission pins).
- Default approach for this change: scope `recordsRoot` (and evaluate during proposal whether `configRoot` / `intake-runtime.json` should be vault-scoped in the same change or split into a paired follow-up to bound admission-pin migration risk). Keep `worktreesRoot` and the byte-identical `openspec-delivery` / `autonomous-implementation-review` `agent-configuration.mjs` pair out of scope unless explicitly expanded.

#### 4. Collision diagnostics & legacy `openspec-delivery/wiki/` handling
- **Cross-vault collisions (`fleet-status`):** Retain resolved canonical `records_root` identities across discovered vaults in one pass (distinguishing aliases/junctions of one vault from independent vaults) and emit a stable privacy-safe reason code (e.g., `records-root-shared`) naming only peer vault aliases — never raw records paths, note contents, or native OS error strings.
- **Single-vault local checks (`doctor` / `env-probe`):** Report local self-binding errors, unsafe permissions/symlinks, orphaned/renamed scoped roots, ambient shared `OPENSPEC_DELIVERY_RECORDS_ROOT`, and legacy unscoped `openspec-delivery/wiki/` presence (since `doctor` has no global vault registry).
- **Legacy state (`openspec-delivery/wiki/`):** Inspect independently (`inbox/`, `feedback/`, `grant.json`, pause files, `portfolio-wiki-budget.json`, intake evidence) and emit a single unattributed advisory diagnostic (`legacy-wiki-records-unattributed`) without double-counting per vault, auto-merging counts, auto-migrating active grants/locks/pins, or breaking healthy-vault empty-diagnostics golden snapshots.

## Scope

- **Core wiki runtime & resolver:** Extract/share vault-aware self-project records resolution across `lib.mjs`, `scaffold-paths.mjs`, `wiki-vault-lock.mjs`, `wiki-fleet-status.mjs` (keep under the 900-line script limit; currently 839 lines), `wiki-env-probe.mjs`, `wiki-contribution-intake.mjs`, `wiki-issue-intake.mjs`, `wiki-check.mjs`, `wiki-runtime.mjs`, `local-config.mjs`, `wiki.mjs`, `wiki-help.mjs`, and `scaffold.mjs`.
- **Specifications:** Update `openspec/specs/xdg-records-layout/spec.md`, `delivery-wiki-fleet-status/spec.md`, `delivery-wiki-onboarding/spec.md`, and `external-contribution-intake/spec.md` (if admission defaults change).
- **Tests:** Update `tests/wiki-fleet-status.mjs`, `tests/delivery-operations-env-probe.test.mjs` (including line 175 legacy `wiki` assertion), `tests/delivery-operations.test.mjs` (intake & `wiki-check`), and `tests/delivery-operations-portfolio.test.mjs`; keep `tests/xdg-records.test.mjs` passing as a regression check.
- **Docs, templates & distribution:** Update `docs/delivery-operations.md`, `docs/openspec-operator-runbook.md`, `references/local-environment-onboarding.md`, `references/bootstrap-and-migration.md` (reader-upgrade ordering), `templates/vault-local.md`, `SKILL.md`, `packages/delivery-wiki-cli/package.json` (and rebuilt `dist`), `.claude-plugin/marketplace.json`, `README.md`, and `CHANGELOG.md`.

## Hard Invariants

- Readers and writers resolve the exact same scoped path for a vault's self-project `wiki`.
- Never weaken strict `readBindingDocument()` / `verifiedProjectBinding()` validation for non-`wiki` project rows, and never break existing explicit per-project bindings.
- Never silently drop, overwrite, auto-migrate, or misattribute existing files under legacy `<state-base>/openspec-delivery/wiki/`.
- Scoped directory names match `^[a-z][a-z0-9-]*$` and never leak private vault basenames or records paths in diagnostics.
- Scaffolded vaults remain byte-identical for identical inputs/clocks (no random tracked ID in `projects/wiki/PROJECT.md`).
- Generic non-self projects named `wiki` outside the delivery-wiki self-project context retain existing behavior.
- Preserve `fleet-status` schema v1 backward compatibility, subprocess-free read-only discovery, healthy-vault empty-diagnostics snapshots, and `null` vs. `0` semantics on missing/unsafe vs. verified-empty roots.
- Preserve `external-contribution-intake` strict `records-root-ambiguous` / `config-root-ambiguous` rejection and existing pinned runs.

## Non-Goals

- Renaming `projects/wiki/` inside tracked delivery-wiki vaults.
- Changing non-`wiki` project default `standaloneRoots(<project>)` layout or modifying `openspec-delivery` / `autonomous-implementation-review` `agent-configuration.mjs` (unless separately scoped).
- Automatic unattended migration of active grants, decision evidence, locks, or runtime pins from legacy `openspec-delivery/wiki/`.

## Done Looks Like

- Two independent vaults (including vaults with identical basenames or identical tracked `repository` metadata) with no private bindings resolve distinct `wiki` records roots; a note, pause marker, `grant.json`, handover, and synthetic `portfolio-wiki-budget.json` in Vault A produce zero corresponding observations in Vault B.
- Repeated aliases/symlinks/junctions to one vault resolve to the same root without false collision warnings; two distinct vaults explicitly configured to the same `records_root` trigger `records-root-shared` naming peer aliases only (zero raw paths).
- Explicit platform and plain self-overrides take precedence where supported; invalid or foreign-platform-only overrides remain unavailable (`null` + diagnostic) without falling back to default.
- `fleet-status` continues ignoring global `OPENSPEC_DELIVERY_RECORDS_ROOT`; `env-probe` reports one deduplicated `wiki` entry; admission rejects conflicting supplied roots; operators/writers can print and consume the exact scoped root.
- Legacy-only, mixed legacy/scoped, and explicitly pinned legacy fixtures preserve all existing bytes and emit a single unattributed `legacy-wiki-records-unattributed` advisory without breaking healthy-vault empty-diagnostics golden snapshots.
- Linux, macOS, Windows, and WSL2 test fixtures verify deterministic derivation, platform `state` suffixes, privacy assertions, subprocess/write traps, npm package parity, `openspec validate --strict`, and full `npm test`.
