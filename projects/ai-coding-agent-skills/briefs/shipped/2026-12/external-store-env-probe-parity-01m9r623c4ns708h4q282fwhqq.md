---
title: Change Brief — External-Store Parity and Legacy-Pointer Handling in supervisorReadiness
type: brief
project: ai-coding-agent-skills
slug: external-store-env-probe-parity
change_id: external-store-env-probe-parity-01m9r623c4ns708h4q282fwhqq
github_issue: 938
prs: "#939, #940"
lane: shipped
status: shipped
stage: archiving
next_action: "Monitoring archive PR #940 checks before squash merge"
worktree_head: 559b448eae9e03b87f5452032803a9b1f1bfede3
gate: full-delivery
track: loop-improvement
priority: 86
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-integration, release-train-supervision
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: a457738f6057c0e87d053011989a3c97c0b777b0
receipt_sha256: none
summary: External-store openspec-minimum/cwd parity and fail-closed repo-managed Windsurf pointer handling in supervisorReadiness (wiki-delivery-sync 1.27.0)
---

# Change Brief: External-Store Parity and Legacy-Pointer Handling in supervisorReadiness

Resolves:
1. The two confirmed `spec-ahead` drift findings from Wave 132 (`logs/wave-recaps/ai-coding-agent-skills/wave-2026-12-13-w132.json`): `store-minimum-pin-ignored` (`openspec/specs/openspec-integration/spec.md:511,533`) and `freshness-preview-ignores-external-store` (`openspec/specs/release-train-supervision/spec.md:520,523`).
2. The Wave 133/134 governance stop on `legacy-artifacts` in `supervisorReadiness` when a repository intentionally tracks manifest-verified skill pointer shims (`.windsurf/workflows/openspec-*.md` referencing `skills/.../SKILL.md` per `tests/harness-manifests.mjs:14-23`), which causes OpenSpec 2.4.1 `openspec update --dry-run --json` to emit `asks: true` + `notes: [{ code: "legacy-artifacts" }]` with empty `changes`, `failures`, and `globalSkills`.

## Goal

Update `supervisorReadiness(root, hooks = {}, storeRoot = root)` in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs:237-279` so:
1. Zero-footprint external OpenSpec stores (`storeRoot !== root`) enforce project `openspec-minimum` policy and inspect OpenSpec skill freshness against the resolved `storeRoot`.
2. Repositories whose only `openspec update --dry-run --json` note is `legacy-artifacts` caused by intentional repo-managed skill pointer shims (with zero pending skill `changes`, `failures`, or `globalSkills` changes) pass readiness fail-closed without deleting tracked shims or requiring `openspec update --force`.

## Scope

1. **External-store `openspec-minimum` & policy resolution (`wiki-env-probe.mjs:240-259`):**
   - Check `root/AGENTS.md` first and fall back to `storeRoot/AGENTS.md` when `storeRoot !== root` and `root/AGENTS.md` is absent (`ENOENT`), while continuing to fail closed on unreadable/symlinked/`> 1 MiB` `AGENTS.md` or duplicate/invalid pins in either root.
   - Enforce a higher `openspec-minimum` pinned in `storeRoot/AGENTS.md` over the `2.4.1` floor when `root` lacks `AGENTS.md`.
2. **External-store `openspec update --dry-run --json` freshness target (`wiki-env-probe.mjs:268`):**
   - Run `openspec update --dry-run --json` in `{ cwd: storeRoot, runtime: true }` when `storeRoot !== root` and `root` lacks a local `openspec/` directory (targeting the resolved OpenSpec store), keeping single-repo (`storeRoot === root`) behavior unchanged.
3. **Fail-closed repo-managed pointer `legacy-artifacts` handling (`wiki-env-probe.mjs:268-278`):**
   - When `preview.asks === true` AND `preview.changes` is empty, `preview.failures` is empty, `preview.globalSkills?.changes` is empty/absent, and `preview.notes` consists strictly of `{ code: "legacy-artifacts" }`, verify fail-closed whether the target checkout only holds repo-managed skill pointer shims (e.g., `.windsurf/workflows/openspec-*.md` routes pointing to in-repo `skills/.../SKILL.md` with no other legacy artifacts). Accept only when verified (or fall through to fail closed for any genuine legacy OpenSpec artifacts, skill drift, prompts, or global edits).
   - Synchronize `openspec/specs/openspec-integration/spec.md` and `openspec/specs/release-train-supervision/spec.md` scenarios cleanly without exceeding cap budgets (`<= 34,500 B` and `<= 34,000 B`).
4. **Packaged companions & regression tests:**
   - Synchronize `openspec-mechanical-companions` (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `README.md`, `skills/delivery-operations/AGENTS.md`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `docs/delivery-operations.md`, `docs/openspec-installation.md`).
   - Add offline deterministic tests in `tests/delivery-operations-supervisor.test.mjs` covering:
     - zero-footprint `root` + `storeRoot` pinning `openspec-minimum: 2.5.0` failing on OpenSpec `2.4.1`;
     - `openspec update --dry-run --json` running with `cwd: storeRoot` when `storeRoot !== root`;
     - `asks: true` + `notes: [{ code: "legacy-artifacts" }]` passing ONLY when repo-managed `.windsurf/workflows/` skill pointers are verified cleanly and `changes`/`failures`/`globalSkills` are empty, and still failing closed on genuine `legacy-artifacts` or non-empty `changes`/`globalSkills`;
     - unchanged single-repo parity when `storeRoot === root`.

## Hard Invariants

- Preserve strict fail-closed stops for genuine `legacy-artifacts` prompts, unreadable/symlinked/`> 1 MiB` `AGENTS.md`, duplicate/invalid `openspec-minimum` pins, non-empty `update --dry-run` `changes` or `failures`, and global skill edits.
- Never run `openspec update --force` or delete repo-tracked `.windsurf/workflows/` pointer shims.
- Keep zero edits to `openspec/specs/delivery-wiki/spec.md` (`35,995 / 36,000 B`) and respect all package/spec ceilings (`wiki-delivery-sync <= 42` files, `SKILL.md <= 24,000 B`, scripts `< 46,000 B` warning, `openspec-integration <= 34,500 B`, `release-train-supervision <= 34,000 B`).
- Keep all fixtures 100% offline with zero network calls or machine-local paths.

## Non-Goals

- Adding the `contributed` lane, `merge_authority: external`, or foreign-upstream fork custody (owned by `[[contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07]]` and `[[openspec-delivery-foreign-upstream-contribution-custody-01m9qx5s2sd9zjtj9r0a2egkpq]]`).

## Done Looks Like

- `supervisorReadiness` enforces `storeRoot/AGENTS.md` pins, runs freshness previews in `storeRoot` for external-store projects, and cleanly distinguishes verified repo-managed `.windsurf/workflows/` skill pointers from blocking `legacy-artifacts`.
- `node scripts/wiki.mjs doctor --json` and `node scripts/wiki.mjs wave-plan --readiness-lint --json` pass cleanly after syncing the upgraded runtime into the wiki without needing any manual `legacy-artifacts` waiver.
- All affected `node --test` suites (including `tests/delivery-operations-supervisor.test.mjs`), `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass with zero `headroomAlerts`.
