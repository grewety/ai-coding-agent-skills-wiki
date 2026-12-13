---
title: Change Brief — External-Store Parity in supervisorReadiness Env Probe
type: brief
project: ai-coding-agent-skills
slug: external-store-env-probe-parity
change_id: external-store-env-probe-parity-01m9r623c4ns708h4q282fwhqq
github_issue: null
lane: next
status: brief
gate: full-delivery
track: loop-improvement
priority: 86
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-integration, release-train-supervision
updated: 2026-12-13
---

# Change Brief: External-Store Parity in supervisorReadiness Env Probe

Resolves the two confirmed `spec-ahead` drift findings from Wave 132 (`logs/wave-recaps/ai-coding-agent-skills/wave-2026-12-13-w132.json`): `store-minimum-pin-ignored` (`openspec/specs/openspec-integration/spec.md:511,533`) and `freshness-preview-ignores-external-store` (`openspec/specs/release-train-supervision/spec.md:520,523`), ensuring external-store readiness verification is fixed before foreign-upstream fork supervision (`[[contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07]]`).

## Goal

Update `supervisorReadiness(root, hooks = {}, storeRoot = root)` in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs:237-279` so zero-footprint external OpenSpec stores (`storeRoot !== root`) enforce project policy and check OpenSpec skill freshness against the resolved `storeRoot` rather than silently ignoring `storeRoot/AGENTS.md` or running `openspec update --dry-run --json` in an uninitialized product checkout.

## Scope

1. **External-store `openspec-minimum` & policy resolution (`wiki-env-probe.mjs:240-259`):**
   - When reading `AGENTS.md` for `openspec-minimum` pins and OpenSpec delivery adoption markers, check `root` first and fall back to `storeRoot` when `storeRoot !== root` and `root/AGENTS.md` is absent (`ENOENT`), while continuing to fail closed on unreadable/symlinked/oversized `AGENTS.md` or duplicate/invalid pins in either root (preserve clear error messages).
   - Ensure a higher `openspec-minimum` pinned in `storeRoot/AGENTS.md` is enforced over the `2.4.1` floor when `root` has no `AGENTS.md`.
2. **External-store `openspec update --dry-run --json` freshness target (`wiki-env-probe.mjs:268`):**
   - Run `openspec update --dry-run --json` in `{ cwd: storeRoot, runtime: true }` when `storeRoot !== root` and `root` has no local `openspec/` project (or consistently target the OpenSpec store root that owns `openspec/`), while keeping single-repo (`storeRoot === root`) behavior 100% unchanged.
3. **Packaged companions & regression tests:**
   - Update `openspec-mechanical-companions` (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `README.md`, `skills/delivery-operations/AGENTS.md`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `docs/delivery-operations.md` as needed if package version bumps).
   - Add offline deterministic tests in `tests/delivery-operations-supervisor.test.mjs` covering:
     - zero-footprint `root` (`no AGENTS.md`, `no openspec/`) + `storeRoot` pinning `openspec-minimum: 2.5.0` failing when OpenSpec CLI is `2.4.1`;
     - `openspec update --dry-run --json` executing with `cwd: storeRoot` when `storeRoot !== root`;
     - unchanged single-repo parity when `storeRoot === root`.

## Hard Invariants

- Preserve exact fail-closed behavior for unreadable, symlinked, or `> 1 MiB` `AGENTS.md`, invalid/duplicate `openspec-minimum` pins, and `update --dry-run` prompts/failures/global edits.
- Keep zero changes to `openspec/specs/delivery-wiki/spec.md` (`35,995 / 36,000 B`) and stay within `wiki-delivery-sync` file/byte caps (`<= 42` files, `SKILL.md <= 24,000 B`, scripts `< 46,000 B` warning).
- Keep all fixtures 100% offline with zero network calls or machine-local paths.

## Non-Goals

- Adding the `contributed` lane, `merge_authority: external`, or foreign-upstream fork custody (owned by `[[contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07]]` and `[[openspec-delivery-foreign-upstream-contribution-custody-01m9qx5s2sd9zjtj9r0a2egkpq]]`).
- Relaxing `openspec update --dry-run --json` `asks: true` (`legacy-artifacts`) handling in `ai-coding-agent-skills` itself.

## Done Looks Like

- `supervisorReadiness` enforces `storeRoot/AGENTS.md` `openspec-minimum` pins and inspects `openspec update --dry-run --json` against `storeRoot` for external-store projects.
- All affected `node --test` suites (including `tests/delivery-operations-supervisor.test.mjs`), `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass with zero `headroomAlerts`.
