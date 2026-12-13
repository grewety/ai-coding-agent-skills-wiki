---
title: Change Brief — Enforce Supervisor OpenSpec Prerequisite & Evaluate v2.4.1 Upstream Changes for Dedicated Support
type: brief
project: ai-coding-agent-skills
slug: openspec-supervisor-prerequisite-and-2-4-1-delta-evaluation
change_id: openspec-supervisor-prerequisite-and-2-4-1-delta-evaluation-01m9qp79zyf9q2xefpbdrb0pnh
github_issue: 928
lane: shipped
status: shipped
stage: shipped
prs: "929, 930"
next_action: "none"
worktree_head: b3c23d17d3b058aaf31f5d66d63ac6f5f60159fa
priority: 89
depends_on: novice-quickstart-wiki-cli-and-environment-prompts-01m9qp23jwgjmzgpjcxp72m75d
scope_paths: AGENTS.md, README.md, CHANGELOG.md, plugin.json, .claude-plugin/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/marketplace.json, .cursor-plugin/plugin.json, .agents/plugins/marketplace.json, packages/delivery-wiki-cli/package.json, scripts/build-release-notes.mjs, skills/delivery-operations/AGENTS.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, docs-lab/guides/release-train-supervision.md, docs-lab/start/environment-preparation.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/openspec-integration/spec.md, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-runtime-setup.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-supervision, openspec-integration
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: b3c23d17
receipt_sha256: none
summary: "Enforced OpenSpec >=2.4.1 and project minimum pins in Supervisor preflight (env-probe, doctor, wave-plan --readiness-lint, bound brief-claim), added workset/worksetRoots custody checks, documented the v2.4.1 command/config matrix, and bumped release-train-supervisor 1.20.0, wiki-delivery-sync 1.25.0, delivery-operations 1.32.0, and @grewety/delivery-wiki 1.25.0 (#928, PR #929, Archive #930)."
---

# Change Brief: Enforce Supervisor OpenSpec Prerequisite & Evaluate v2.4.1 Upstream Changes for Dedicated Support

## Goal

1. Make matching OpenSpec CLI installation (`>=` adopting project's pinned version, e.g. `2.4.1`) an explicit, enforced **Supervisor preflight prerequisite** whenever a managed repository adopts a new OpenSpec version — verified before wave claim/dispatch instead of discovered mid-phase.
2. Systematically evaluate all upstream `@fission-ai/openspec` changes accumulated up to `2.4.1` since prior baseline adoptions (just as was done earlier for `openspec store`), incorporating straightforward high-value support directly (standalone `openspec install`, `openspec version --json`, workset safety/probe checks) and capturing structured evaluation criteria & any larger dedicated follow-on work.

## Scope

1. **Enforce OpenSpec Installation as a Supervisor Prerequisite:**
   - Update `skills/delivery-operations/release-train-supervisor` (`SKILL.md`, `references/cli-efficiency.md`, `references/driver-safeguards.md`) and `wiki-delivery-sync` (`SKILL.md`, `scripts/wiki-env-probe.mjs`, `scripts/wiki-health.mjs`, `scripts/wiki-wave.mjs`, `references/local-environment-onboarding.md`) so Supervisor startup / `doctor` / `wave-plan --readiness-lint` verify that `openspec` is installed on the Supervisor host at the repository's pinned/minimum OpenSpec version (and surface missing/outdated OpenSpec plus global skill drift clearly as a Supervisor readiness prerequisite rather than waiting for Driver proposal execution).
   - Detect both npm-installed `@fission-ai/openspec` and standalone `openspec install` binaries cleanly in `wiki-env-probe.mjs`, preferring offline `openspec version --json` / `--version` (never issuing network `--check` unless `--online`).
   - Document the Supervisor OpenSpec prerequisite in `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs-lab/guides/release-train-supervision.md`, and `docs-lab/start/environment-preparation.md`.
2. **Evaluate Upstream `@fission-ai/openspec` Features Through `v2.4.1` for Dedicated Framework Support:**
   - Audit every OpenSpec `2.4.1` CLI command, option, and config key added since the prior adoption baseline — specifically evaluating:
     - **`openspec workset` (`create`, `list`, `open`, `remove`)**: evaluate interaction with this framework's existing `worksetRoots`, linked Git worktrees, and `--store` external stores; add probe/conflict awareness or explicit boundaries across specs, design docs, and references so personal worksets cannot bypass change worktree custody or leak private bindings.
     - **Standalone binary (`openspec install [version]`) & `openspec version --json --check`**: evaluate version discovery, Windows/POSIX path resolution alongside npm global `@fission-ai/openspec`, and `--online` update visibility.
     - **`openspec schemas`, `openspec templates`, `openspec instructions`, `openspec status --json`, `openspec show --json`, `openspec completion`, `openspec change`, `openspec spec`, and `openspec config` global keys**: record a concrete capability matrix inside `design.md` (and `docs/openspec-workflow.md` / `openspec/specs/openspec-integration/spec.md` where normative) classifying each feature as: **already integrated** (e.g. `store`, `doctor`, `context`, `preset`, `lifecycle`, `skillsScope`, `operations`), **integrated in this change**, or **deferred/out-of-scope (with rationale or follow-on brief recommendation)**.
3. **Mechanical Companions, Specs, and Regression Tests:**
   - Update `openspec/specs/release-train-supervision/spec.md` and `openspec/specs/openspec-integration/spec.md` (do **not** inflate `openspec/specs/delivery-wiki/spec.md`, which sits within 9 bytes of its 36,000 B ceiling).
   - Bump `release-train-supervisor`, `wiki-delivery-sync`, `delivery-operations` bundle, `packages/delivery-wiki-cli/package.json`, manifests, `CHANGELOG.md`, and `scripts/build-release-notes.mjs` per root `AGENTS.md` `openspec-mechanical-companions`.
   - Add offline deterministic tests in `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/delivery-operations-wave-train.mjs` covering Supervisor preflight failure on missing/outdated OpenSpec, standalone vs npm binary probe classification, and `openspec version --json` / `workset` boundary checks.

## Hard Invariants

- Never auto-run `openspec update --force`, `openspec init --force`, or network `--check` during offline Supervisor preflight (`wave-plan`, `doctor`, `env-probe`) without explicit authorization / `--online`.
- Respect all root `AGENTS.md` byte/file caps: `wiki-delivery-sync` `<= 42` files and `<= 24,000` B `SKILL.md`, `release-train-supervisor` `<= 24,000` B `SKILL.md`, `openspec-integration/spec.md` `<= 34,500` B, `release-train-supervision/spec.md` `<= 34,000` B, and keep `delivery-wiki/spec.md` `<= 36,000` B.
- Keep `depends_on: novice-quickstart-wiki-cli-and-environment-prompts-01m9qp23jwgjmzgpjcxp72m75d` so Wave 131 docs/Mermaid PRs land cleanly before modifying `docs/delivery-operations.md` and `tests/documentation.test.mjs`.

## Non-Goals

- Do not add interactive TUI dependencies or auto-install global npm packages silently without Operator approval.
- Do not duplicate `openspec workset` into a separate wiki runtime subsystem unless the evaluation matrix justifies a dedicated follow-on brief.

## Done Looks Like

- Supervisor startup / `doctor` / `wave-plan --readiness-lint` enforce OpenSpec installation & pinned version readiness before Driver dispatch and detect both npm and standalone OpenSpec binaries cleanly.
- OpenSpec `<= 2.4.1` deltas (`workset`, `install`, `version --json`, `schemas`, `templates`, `instructions`, `completion`, etc.) are explicitly evaluated in `design.md`, reflected in specs/docs/probes where warranted, and covered by passing `node --test` suites, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate`.
