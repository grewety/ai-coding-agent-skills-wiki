---
title: Change Brief — Clarify Offline GitHub Check Warning in wiki.mjs doctor
type: brief
project: ai-coding-agent-skills
slug: wiki-doctor-offline-gh-warning
change_id: wiki-doctor-offline-gh-warning-01m8y8hy5brj3whfvc83bgc70x
github_issue: null
lane: parked
status: superseded
superseded_by: "[[wiki-delivery-sync-windows-and-doctor-reliability-01m92hfvyddzkjtesx1hrhjrhw]]"
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli, openspec/specs/delivery-wiki, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-05
---

# Change Brief: Clarify Offline GitHub Check Warning in `wiki.mjs doctor`

## Superseded Notice

Folded into [[wiki-delivery-sync-windows-and-doctor-reliability-01m92hfvyddzkjtesx1hrhjrhw]] so both `wiki-delivery-sync` reliability fixes (`scaffold.mjs` Windows 8.3 `realpathSync.native` canonicalization and offline `doctor` `gh` reporting + `--help` parity) ship together in one parallel Wave 2 brief without duplicating skill-package scope. Retained in `parked/` with `status: superseded` to preserve historical wikilinks.

## Goal

Eliminate the false-alarm `gh unavailable or unauthenticated (not requested)` warning emitted by `node scripts/wiki.mjs doctor` in its default offline mode, so operators are not misled into investigating healthy GitHub CLI authentication, and document the `--online` flag consistently in subcommand help.

## Problem Observed

When running `node scripts/wiki.mjs doctor` without `--online`, `doctor()` intentionally skips invoking `gh auth status` (`options.online` defaults to `false`, leaving `ghResult = null`), but then reuses the failure branch and message template:

```text
[WARN] gh: gh unavailable or unauthenticated (not requested)
```

Additionally, `node scripts/wiki.mjs doctor --help` (and `reconcile --help`) omits the `--online` flag, even though top-level `--help` notes `use --online to check GitHub authentication`. An operator seeing `[WARN] gh: gh unavailable or unauthenticated ...` cannot confirm the warning with `gh auth status` and has no clear hint in `doctor --help` to run `doctor --online`.

## Scope

1. **Accurate Offline `gh` Check Reporting in `wiki.mjs doctor`:**
   - Separate the offline-skipped branch (`!options.online`) from actual `gh auth status` failures in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs`.
   - In offline mode, report a clear, truthful skipped/info message instructing how to verify online (for example, `skipped in offline mode (pass --online to verify GitHub auth)` with an explicit non-alarming status or clear skipped wording) instead of claiming `gh unavailable or unauthenticated`.
   - Preserve the existing failure/warning behavior when `--online` is passed and `gh` is missing, errors, or returns non-zero.
2. **Subcommand `--help` Parity:**
   - Document `[--online]` in `subcommandHelp.doctor` (and `subcommandHelp.reconcile`) so per-subcommand `--help` matches top-level `--help` and CLI behavior.
3. **Tests & Downstream Packaging Alignment:**
   - Add or update unit tests in `tests/` proving offline `doctor` does not emit `gh unavailable or unauthenticated`, mentions `--online`, and `doctor --online` still reports `[OK]` when `gh auth status` succeeds and warns clearly when it fails.
   - Synchronize `packages/delivery-wiki-cli`, `skills/delivery-operations/wiki-delivery-sync/` version/manifest/docs, and any required `PROJECT.md` `parallel_companions` entries.
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Sync the updated `wiki-delivery-sync` runtime scripts and align `scripts/wiki.test.mjs` with the offline/online `doctor` behavior.

## Hard Invariants

- **Offline-by-default preflight:** `wiki.mjs doctor` (without `--online`) MUST NOT spawn `gh` or perform network calls.
- **No silent suppression of real online failures:** `wiki.mjs doctor --online` MUST still surface missing or unauthenticated `gh` loudly with the underlying error line.
- **Single canonical implementation:** `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs` remains the sole canonical runtime; `packages/delivery-wiki-cli/` and starter bundles stay in sync via existing build/verification checks.

## Non-Goals

- Changing `doctor` to default to `--online`.
- Altering `_meta/local.md` verification, `reconcile` drift semantics, or adding new external CLI dependencies.

## Done Looks Like

- `node scripts/wiki.mjs doctor` (offline) reports an accurate offline-skipped `gh` message pointing to `--online` and never prints `gh unavailable or unauthenticated` when `gh` was not run.
- `node scripts/wiki.mjs doctor --online` verifies `gh auth status` and reports `[OK]` on success or an actionable `[WARN]` with the real failure reason on error.
- `node scripts/wiki.mjs doctor --help` and `reconcile --help` document `[--online]`.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass.
