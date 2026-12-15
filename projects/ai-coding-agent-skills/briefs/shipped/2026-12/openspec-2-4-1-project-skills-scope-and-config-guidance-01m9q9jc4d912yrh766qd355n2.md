---
title: Change Brief — OpenSpec 2.4.1 skillsScope, Global-Skill Edit Protection & Project Config Guidance
type: brief
project: ai-coding-agent-skills
slug: openspec-2-4-1-project-skills-scope-and-config-guidance
change_id: openspec-2-4-1-project-skills-scope-and-config-guidance-01m9q9jc4d912yrh766qd355n2
github_issue: 905
prs: "909, 911"
lane: shipped
status: shipped
stage: merged
next_action: "Include in Wave 128 batched archive & spec promotion PR after #907 merges"
worktree_head: e0473d72d1f368f265d2971a84d6a70ed0d5ecda
priority: 94
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, scripts/validate-openspec-metadata.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, AGENTS.md, skills/delivery-operations/AGENTS.md, skills/software-development/AGENTS.md, CHANGELOG.md, README.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, tests/openspec-cli-compatibility.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, openspec-integration, release-train-supervision
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: e0473d72d1f368f265d2971a84d6a70ed0d5ecda
receipt_sha256: none
summary: "Added OpenSpec 2.4.1 skillsScope, operations, and githubCopilot compatibility, pointer safeguards, and global-skill edit protection across wiki-delivery-sync 1.22.0, release-train-supervisor 1.19.0, and openspec-delivery 1.27.0 (#905, PR #909, Archive #911)"
---

# Change Brief: OpenSpec 2.4.1 `skillsScope`, Global-Skill Edit Protection & Project Config Guidance

## Goal

Add complete OpenSpec `v2.4.1` (`https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.1`) compatibility across `wiki-delivery-sync`, `release-train-supervisor`, `openspec-delivery`, and repository validators so projects using committed `skillsScope: project`, global-skill edit protection (`openspec update --dry-run`), and structured `openspec/config.yaml` (`context`, `rules`, `operations`, `githubCopilot`) work seamlessly without false-positive warnings or destructive skill overwrites.

## Scope

1. **OpenSpec `2.4.1` `openspec/config.yaml` Schema & Pointer Compatibility (`scaffold-paths.mjs`, `wiki-briefs.mjs`, `wiki-env-probe.mjs`, `validate-openspec-metadata.mjs`):**
   - Recognize OpenSpec `2.4.1` project configuration keys (`skillsScope: project | global`, `operations: { apply?: { guidance?: string[] }, archive?: { guidance?: string[] } }`, and `githubCopilot: { cloudAgent?: boolean }`) alongside `schema`, `context`, `rules`, `store`, `references`, `presets`, and `lifecycle`.
   - Ensure config-only `store:` pointer checkouts where `openspec init --scope project` writes `skillsScope: project` (or `githubCopilot`) into local `openspec/config.yaml` are NOT misflagged as `inertPointerDeclarations`, while keeping `presets`, `lifecycle`, `context`, `rules`, and `operations` flagged when misplaced in a config-only pointer file.
   - Expose detected `skillsScope` (`project` vs `global` vs `unset`) and `operations` presence in `wiki-env-probe.mjs` and `doctor` diagnostics.
2. **Global-Skill Edit Protection & Non-Destructive Update Guards (`openspec-delivery`, `release-train-supervisor`, `wiki-delivery-sync`):**
   - Respect OpenSpec `2.4.1` edited-global-skills protection: `openspec init` and `openspec update` now halt in non-interactive scripts when global skills have local edits unless `--force` is passed, and `openspec update --dry-run [--json]` lists global skill edits/unverifiable files separately alongside `asks`.
   - Forbid autonomous Drivers and Supervisors from passing `openspec init --force` or `openspec update --force` without explicit operator Decision Card approval; run `openspec update --dry-run` during environment preflight/setup checks when inspecting OpenSpec skill freshness.
3. **Structured `openspec/config.yaml` Authoring Guidance (`openspec-delivery`, `local-environment-onboarding.md`, `docs/openspec-installation.md`):**
   - Align guidance with OpenSpec `2.4.1`: keep shared project constraints in `context`, artifact-specific rules keyed by artifact ID in `rules`, and `apply` / `archive` execution guidance in `operations` (plus fast `openspec config path|list|get` reads).
4. **Specs & Offline Tests:**
   - Update `delivery-wiki`, `openspec-integration`, and `release-train-supervision` specs within byte caps and add offline regression tests in `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/openspec-cli-compatibility.mjs`.

## Hard Invariants

- Never auto-pass `--force` to `openspec init` or `openspec update` when user-edited global skills are detected.
- Preserve all package file-count and script/spec byte caps (`0` `headroomAlerts` in `check-candidate.mjs`).

## Non-Goals

- Modifying documentation site builders or multi-harness plugin manifests (tracked in separate disjoint briefs).

## Done Looks Like

- Projects on OpenSpec `2.4.1+` with `skillsScope: project`, `operations:` guidance, and edited-global-skill dry-run previews pass `doctor`, `reconcile`, `env-probe`, and `validate:openspec` cleanly with full non-destructive safeguards.
