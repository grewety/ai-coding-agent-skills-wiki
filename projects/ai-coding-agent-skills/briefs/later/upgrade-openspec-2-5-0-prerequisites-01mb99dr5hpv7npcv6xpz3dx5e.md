---
title: "Change Brief — Upgrade OpenSpec baseline, CI, docs, skills, and compatibility probe to v2.5.0"
type: brief
project: ai-coding-agent-skills
slug: upgrade-openspec-2-5-0-prerequisites
change_id: upgrade-openspec-2-5-0-prerequisites-01mb99dr5hpv7npcv6xpz3dx5e
github_issue: null
friction_id: upgrade-openspec-2-5-0-prerequisites-20270101
scope_paths: tests/openspec-cli-compatibility.mjs, tests/openspec-cli-lifecycle.mjs, .github/workflows/ci.yml, scripts/build-release-notes.mjs, tests/ci-supply-chain.test.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/delivery-operations-supervisor-helpers.mjs, tests/delivery-operations-supervisor-runner-preclaim.test.mjs, tests/agent-setup.test.mjs, tests/delivery-runtime-setup.mjs, skills/software-development/openspec-delivery/, skills/software-development/openspec-next/, skills/software-development/AGENTS.md, openspec/specs/ci-supply-chain/spec.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/openspec-integration/spec.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/local-skill-installation/spec.md, AGENTS.md, README.md, CHANGELOG.md, docs/, docs-lab/, .claude-plugin/marketplace.json, .agents/plugins/marketplace.json, .cursor-plugin/marketplace.json, plugin.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, packages/delivery-wiki-cli/package.json, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: ci-supply-chain, delivery-wiki, openspec-integration, release-train-supervision, local-skill-installation
lane: later
status: brief
stage: brief
priority: 22
depends_on: none
prs: []
next_action: "Pending operator approval to upgrade host @fission-ai/openspec CLI from 2.4.2 to 2.5.0 and confirm exact scope_paths before promotion to next/"
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Upgrade OpenSpec Baseline, CI, Docs, Skills & Probe to `v2.5.0`

> Intaken from `$RECORDS_ROOT/inbox/upgrade-openspec-2-5-0-prerequisites.md` (`friction_id: upgrade-openspec-2-5-0-prerequisites-20270101`).

## Goal

Upgrade the repository's pinned OpenSpec CLI baseline, CI verification workflow, current documentation, skill prerequisites, `wiki-env-probe` readiness rules, and live compatibility/lifecycle probe from OpenSpec `2.4.2` to **`v2.5.0`** (`https://github.com/Fission-AI/OpenSpec/releases/tag/v2.5.0`, `@fission-ai/openspec@2.5.0`), and migrate task-reading checks from the deprecated `tasks` array to `trackingFiles` + `progress`.

### Upstream Release `v2.5.0` Summary (Released 2026-12-29)

- **`#2485` (`33d82e1`) — `trackingFiles` & Apply skill split:**
  - `openspec instructions apply --json` now names the files holding a change's tasks in a new `trackingFiles` field. The Apply skill ticks each task in its task file, and Verify reads tasks there and takes counts from `progress`.
  - The parsed `tasks` list in the `instructions apply --json` reply is **deprecated** (kept temporarily for backward compatibility and scheduled for removal in the next major version, `#2487`); callers/scripts reading `tasks` should migrate to `trackingFiles` and `progress`.
  - `openspec-apply-change/SKILL.md` is less than half its previous length (~850 words vs ~1,900), moving uninitialized-project and context/guidance steps into reference files and confirming ticks with the CLI once when finishing or pausing.
- **`#2475` (`53d37f2`) — Config layout:** New settings written to `openspec/config.yaml` (`skillsScope`, `githubCopilot`, default `schema`) now insert above the example comments while preserving the rest of the file.
- **`#2478` (`cbd4edd`) — Explore safeguards restored:** Stops instead of continuing into an existing change when creation fails (e.g. name taken), stops assuming custom schemas keep specs in `specs/`, and applies context/rules from linked presets when writing planning files.
- **`#2507` (`c8eaba2`) — Preset edge cases:** Malformed flow-style or JSON-style `.openspec.yaml` metadata naming a preset now reports `preset_unreadable` instead of silently ignoring the preset; `preset add` stops if `config.yaml` changes during download; relative folder links through a symlinked `openspec/` resolve back to the preset collection.
- **`#2499` (`515693f`) — Standalone installer (`install.sh`):** No longer treats a 404 with `curl --retry` exit 0 as a finished download; falls back to the newest complete release.
- **`#2484`, `#2502`, `#2503`, `#2504`, `#2506`, `#2511` — Built-in skill refactoring:** `openspec-propose`, `openspec-update-change`, `openspec-sync-specs`, `openspec-archive-change`, `openspec-verify-change`, and `openspec-bulk-archive-change` were shortened (~40–50%+) with conditional `references/` files; `openspec-propose` reads existing specs before drafting and asks/waits when unclear items would materially change the plan; `openspec-bulk-archive-change` waits for confirmation before modifying a main spec or moving a change.
- **Upgrade & runtime notes:** Run `openspec update` after upgrading to refresh built-in skill folders (`openspec update` upgrades from any release since `v0.12` without `--force` prompts, cleans up unused legacy OpenSpec files, and preserves user-modified files); npm installs require Node `>= 22.20.0`.

## Scope

1. **Upstream Compatibility & Lifecycle Probes (`tests/openspec-cli-compatibility.mjs`, `tests/openspec-cli-lifecycle.mjs`):**
   - Update `version` (`2.4.2 -> 2.5.0`), `commit`, tarball URL, and `@fission-ai/openspec@2.5.0` SRI integrity hash.
   - Update `workflowSkills` SHA-256 hashes and expected `SKILL.md` + `references/*` file inventories across `explore`, `propose`, `update`, `apply`, `sync`, `archive`, and `verify`, plus any `routerFiles` hashes or text assertions affected by the `v2.5.0` skill refactors.
   - Update `tests/openspec-cli-lifecycle.mjs` (`task discovery and progress`) to verify `trackingFiles` and `progress` in `openspec instructions apply --json` (moving off reliance on deprecated `tasks` before `#2487`), and add/update preset `preset_unreadable` (`#2507`) or `config.yaml` ordering (`#2475`) coverage as appropriate.
   - Run `npm run test:openspec` live against `@fission-ai/openspec@2.5.0`.
2. **CI & Release Notes Pin Update (`.github/workflows/ci.yml`, `scripts/build-release-notes.mjs`, `tests/ci-supply-chain.test.mjs`):**
   - Update `.github/workflows/ci.yml` to install `@fission-ai/openspec@2.5.0` and assert `openspec --version = 2.5.0`.
   - Update `scripts/build-release-notes.mjs` and `tests/ci-supply-chain.test.mjs` to match `2.5.0`.
3. **Wiki Env Probe, Safeguards & Test Fixtures (`skills/delivery-operations/wiki-delivery-sync/`, `tests/`):**
   - Update minimum version pins (`2.4.2 -> 2.5.0`) in `wiki-env-probe-host.mjs`, `wiki-env-probe.mjs`, `tests/delivery-operations-env-probe.test.mjs`, `tests/delivery-operations-supervisor-evaluation.test.mjs`, `tests/delivery-operations-supervisor-helpers.mjs`, `tests/delivery-operations-supervisor-runner-preclaim.test.mjs`, `tests/agent-setup.test.mjs`, and `tests/delivery-runtime-setup.mjs`.
   - Verify whether `openspec update --dry-run --json` on `v2.5.0` still triggers `legacy-artifacts` on tracked `.windsurf/workflows/openspec-*.md` routes (or cleans up legacy artifacts differently) and keep `onlyRoutes` / `legacy-artifacts` handling in `wiki-env-probe-host.mjs` accurate for `2.5.0`.
4. **Synchronized Current Documentation, Skills, Specs & Companion Manifests:**
   - Update active OpenSpec `2.4.2` baseline references, install commands (`@fission-ai/openspec@2.5.0`), `instructions apply --json` (`trackingFiles` + `progress`) guidance, and release/tarball links across root `AGENTS.md`, `README.md`, `docs/*.md`, `docs-lab/**/*.md`, `skills/software-development/`, `skills/delivery-operations/`, and affected `openspec/specs/` (`ci-supply-chain`, `delivery-wiki`, `openspec-integration`, `release-train-supervision`, `local-skill-installation`).
   - Bump affected skill and bundle versions across `openspec-mechanical-companions` and harness manifests (`.claude-plugin/marketplace.json`, `plugin.json`, `.agents/plugins/marketplace.json`, `.codex-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`), and update matching `tests/*.{mjs,js}` assertions.

## Hard Invariants

- Prerequisite host readiness: before dispatching live `npm run test:openspec` or Driver work under a `2.5.0` pin, upgrade global `@fission-ai/openspec` on the Supervisor host to `2.5.0` (never run `openspec init --force` or `openspec update --force` inside Driver or Supervisor turns without explicit approval).
- Preserve all byte ratchets (`openspec-delivery/SKILL.md`, root `AGENTS.md`, `openspec/specs/*.md`) with `0` `headroomAlerts` on `node scripts/check-candidate.mjs --json`.
- Leave `openspec/changes/archive/**` and prior `CHANGELOG.md` entries untouched; update only active prerequisites and add a new changelog entry.

## Non-Goals

- Altering upstream `openspec` CLI behavior or modifying unrelated skill prose.

## Done Looks Like

- CI, docs, skills, `wiki-env-probe`, specs, manifests, tests, and `npm run test:openspec` all pin and pass on OpenSpec `v2.5.0` (`@fission-ai/openspec@2.5.0`), `trackingFiles` + `progress` are verified in lifecycle checks, and `openspec validate --all --strict` passes with `0` `headroomAlerts`.
