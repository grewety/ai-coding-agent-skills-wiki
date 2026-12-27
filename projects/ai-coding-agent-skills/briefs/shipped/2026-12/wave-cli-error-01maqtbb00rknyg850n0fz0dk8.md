---
title: Wave 18 friction — stale closeout --no-link-node-modules guidance, XDG 0775 preflight, and openspec_metadata timeout
type: brief
project: ai-coding-agent-skills
slug: wave-cli-error
change_id: wave-cli-error-01maqtbb00rknyg850n0fz0dk8
github_issue: "1072"
lane: shipped
status: shipped
stage: implementing
gate: full-delivery
track: loop-improvement
priority: 7
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/references/closeout.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, scripts/check-candidate.mjs, scripts/validate-openspec-metadata.mjs, scripts/AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/check-candidate.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: delivery-wiki, release-train-supervision
worktree_head: a3b73e5d
next_action: "Codex Driver running Phase 2 implementation and local gates (#1072)"
updated: 2026-12-27
shipped_date: 2026-12-27
shipped_commit: cc105953143a4d8dda8402d3ec635d4255e3a812
review_gates_required: none
receipt_sha256: none
prs: "1073, 1074"
summary: "Removed stale archive --no-link-node-modules workaround, added POSIX XDG 0700 readiness check, and set 60s candidate metadata default"
---

# Wave 18 friction — stale closeout guidance, XDG 0775 preflight, and openspec_metadata timeout

Address three concrete operational issues observed during Wave 18 (`wave-18`):

1. **Stale `--no-link-node-modules` archive guidance:** Commit `#1061` updated `.gitignore` (`node_modules/` -> `node_modules`) so `scripts/archive-change.mjs` passes with `--link-node-modules` on archive worktrees. However, `skills/delivery-operations/wiki-delivery-sync/references/closeout.md`, `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md`, and `tests/documentation.test.mjs` still require `--no-link-node-modules` as a mandatory workaround.
2. **XDG state/cache `0775` ancestor preflight gap:** Under common WSL2 `umask 0002`, XDG state and cache base directories default to `0775`, causing `tests/protected-finish.test.mjs` to fail mid-wave until manually tightened to `0700`. Check `wiki-env-probe-host.mjs` (`doctor`) so `env-probe` surfaces insecure/non-`0700` XDG ancestor permissions cleanly before Driver dispatch.
3. **`openspec_metadata` 20s timeout under concurrent WSL2 load:** `scripts/check-candidate.mjs` hit `node timed out after 20000 ms` on `openspec_metadata` when run against `/mnt/c` under background load. Profile and tighten or bound `openspec_metadata` execution cleanly without relaxing validation guarantees.

Verification record: `waves/wave-18/wave-record.json` (SHA-256 `ae3804ad7a2fc640bb7cbd046069852f797fc525d5d0de086e604bf33aad5da7`)
Friction log: `waves/wave-18/friction.json` (SHA-256 `ec1fdf9f87832760128c723b576b796ae789dc431c429b3711fd59f05eaaf343`)

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/references/closeout.md`, `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md`, and `tests/documentation.test.mjs` to remove the superseded `--no-link-node-modules` workaround while retaining accurate archive worktree setup rules.
- Add explicit `0700` XDG state/cache ancestor diagnostics (when configured/active) in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs` with targeted tests.
- Diagnose and stabilize `openspec_metadata` runtime / timeout handling in `scripts/check-candidate.mjs`.

## Hard Invariants

Preserve all applicable approvals, independent review, CI, `AGENTS.md` byte-cap headroom, and security gates. Keep `delivery-operations/AGENTS.md` chain below the warning threshold.

## Pre-Approved Mechanical Companions

Because this brief modifies files under both `skills/delivery-operations/wiki-delivery-sync/` and `skills/delivery-operations/release-train-supervisor/`, the following `openspec-mechanical-companions` and version-pin files are pre-approved in scope for Phase 1 freeze and Phase 2 implementation:

- `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`
- `skills/delivery-operations/release-train-supervisor/SKILL.md`
- `skills/delivery-operations/AGENTS.md`, `scripts/AGENTS.md` (only if durable responsibility lines change without breaching `delivery-operations/AGENTS.md` byte-cap headroom)
- `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`
- `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`
- `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-env-probe.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/check-candidate.test.mjs`, `tests/openspec-metadata.test.mjs`
