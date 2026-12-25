---
title: "Change Brief — Add cross-OS per-platform bindings support in _meta/local.md"
type: brief
project: ai-coding-agent-skills
slug: cross-os-local-bindings
change_id: cross-os-local-bindings-01map4ds6v7kb9k84zp2adcar7
github_issue: "1003"
lane: shipped
status: shipped
stage: finish-ready
prs: "1004, 1005"
track: capability
priority: 95
depends_on: wiki-delivery-sync-upgrade-and-check-fixes-01map37xzprrvr9w7vx39pv3ym
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs
scope_specs: delivery-wiki
next_action: "Awaiting Decision Card C finish authority (issue, PR, rebase onto 81608b9d, CI, merge, archive, ship)"
worktree_head: d4c2fd7deb5afebe976f06202293bac28cefe71f
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: fd36a1ca6b83ac085ce0676392f1c48d8ee75aa5
receipt_sha256: none
summary: Add cross-OS per-platform bindings (win32/linux/darwin) support in _meta/local.md (wiki-delivery-sync 1.33.4)
---

# Change Brief: Add cross-OS per-platform bindings support in `_meta/local.md`

## Goal

Allow a single gitignored `_meta/local.md` in a shared vault (for example on Windows + WSL2 or synced across Windows/Linux/macOS) to declare per-platform `repository_root` (and optional `openspec_store_root`) bindings so switching runtimes works automatically without rewriting `_meta/local.md` or maintaining untracked backup files inside the vault.

## Observed Obstacle

In `wiki-delivery-sync` `1.33.2`:
- `readBindings()` in `scripts/scaffold-paths.mjs` accepts only `project_key`, `project_path`, `repository`, `repository_root`, and six optional keys (`openspec_store`, `openspec_store_root`, `repository_host`, `trusted_lifecycle_sha256`, `lifecycle_policy`, `hermes_profile`), rejecting any unknown key with `Invalid private bindings`.
- Duplicate `project_key` entries are forbidden.
- When a vault on a dual-boot or WSL2-mounted checkout binds `repository_root: C:\Users\...\repo` for Windows, running `node scripts/wiki.mjs reconcile`, `doctor`, `env-probe`, or `overlap-check` from Linux fails with `invalid binding` / `checkout-unverified` (and vice versa when switching back to Windows).
- `.gitignore` ignores only `_meta/local.md`, so keeping `_meta/local.win32.md` / `_meta/local.linux.md` inside `_meta/` dirties the vault and breaks clean-checkout checks.

## Scope

1. **Extend `readBindings()` (`scripts/scaffold-paths.mjs`) to support optional per-platform bindings:**
   - Keep existing single-string `repository_root` and `openspec_store_root` 100% backwards-compatible.
   - Add an optional strict per-platform override map (for example, `repository_roots` in canonical JSON form or flat keys `repository_root_win32` / `repository_root_linux` / `repository_root_darwin` — choose the smallest unambiguous syntax compatible with the strict zero-dependency YAML subset in `readBindings()`, and likewise consider `openspec_store_root_{win32,linux,darwin}` when applicable).
   - Resolve the effective `repository_root` (and `openspec_store_root`) for `process.platform` (injectable `platform` parameter for offline cross-OS tests): prefer the matching platform key when present, otherwise fall back to the default `repository_root` (or fail closed with a clear diagnostic if neither exists for the current platform).
   - Reject unknown platform keys, non-string values, duplicate keys, symlinks, and invalid paths for the active platform without failing when a *different* OS's path uses that other OS's path syntax (e.g., Windows `C:\...` path stored under `win32` while running on `linux`).
2. **Audit and wire all `readBindings()` / `repository_root` callers:**
   - Verify `scaffold-paths.mjs`, `scaffold.mjs`, `wiki-briefs.mjs`, `wiki-env-probe.mjs`, and `wiki.mjs` use the resolved effective `repository_root` (and `openspec_store_root`) consistently, including `findLocalBinding`, `reconcile`, `doctor`, `env-probe`, `wave-plan`, and `overlap-check`.
3. **Documentation & tests:**
   - Update `skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md` (and any relevant current guide/companion docs) with an example dual Windows/WSL2 `_meta/local.md` configuration and clear validation rules.
   - Add offline cross-OS regression tests in `tests/delivery-operations.test.mjs` and `tests/delivery-operations-briefs.test.mjs` verifying:
     - Single-string `repository_root` remains backwards compatible.
     - Dual `win32` + `linux` (and `darwin`) bindings resolve to the active platform's path without failing on the inactive platform's path syntax.
     - Unknown platform keys, duplicate entries, and invalid active-platform paths fail closed.
     - Missing platform override falls back cleanly to `repository_root` when present, or fails closed when absent.
     - `env-probe`, `findLocalBinding`, and `reconcile` observe the resolved active-platform root.

## Hard Invariants

- Never commit machine-local paths or weaken `privateSafe()` / symlink refusal / `assertUnlinkedPath()` checks on the resolved active-platform root.
- Never silently auto-rewrite `_meta/local.md` or auto-guess WSL drive-mount translations from Windows paths without an explicit binding declared by the operator.
- Keep all touched `wiki-delivery-sync` scripts within the `46,000`-byte warning / `50,000`-byte hard cap (`scaffold-paths.mjs` is currently ~`39,167` bytes) and `wiki-delivery-sync` within `<= 42` packaged files.
- Bump `wiki-delivery-sync` and `delivery-operations` plugin versions with all required `openspec-mechanical-companions`.

## Non-Goals

- Changing existing single-OS `_meta/local.md` layouts.
- Automatic runtime mounting or WSL drive-mount path-translation guessing.
- Supporting arbitrary user-defined hostnames beyond standard Node `process.platform` values (`win32`, `linux`, `darwin`) unless strictly needed.

## Done Looks Like

- One single `_meta/local.md` containing both `win32` and `linux` repository roots passes `wiki.mjs doctor`, `reconcile`, `env-probe`, `wave-plan`, and `overlap-check` natively on both Windows and Linux/WSL2 with zero manual editing when switching runtimes.
- Offline cross-OS tests cover both platforms, fallback, and fail-closed rejection cases.
- `npm test`, `npm run build`, `openspec validate --all --strict`, and `npm run validate:openspec` pass.
