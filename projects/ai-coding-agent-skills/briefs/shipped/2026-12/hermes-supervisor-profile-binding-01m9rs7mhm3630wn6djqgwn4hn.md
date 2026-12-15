---
title: Change Brief — Hermes Supervisor profile binding, env-probe check, and CLI alignment
type: brief
project: ai-coding-agent-skills
slug: hermes-supervisor-profile-binding
change_id: hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn
github_issue: 950
lane: shipped
status: shipped
stage: pr-open
track: security
priority: 101
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/release-train-supervisor/references/hermes-orchestrator.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: hermes-supervisor-dispatch
prs: "952, 953"
next_action: "Waiting for PR #952 CI and Aikido checks to settle"
worktree_head: b34ee60f7060f0711fbb41c55efa111850490239
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 8baf70ec5a27811a074d0479e26e62fa9e6e011e
receipt_sha256: none
summary: "Shipped Hermes Supervisor profile binding, (vault_root, project_key) resolution, verify-hermes CLI & env-probe check, and hermes-orchestrator.md alignment; wiki-delivery-sync 1.29.0 / release-train-supervisor 1.21.1 / delivery-operations 1.36.0 (Issue #950, PR #952 at 2d1e669f, Archive PR #953 at 8baf70ec)."
---

# Change Brief — Hermes Supervisor profile binding, env-probe check, and CLI alignment

## Goal

Split the upstream `wiki-delivery-sync` and `release-train-supervisor` changes for Hermes director-to-supervisor profile binding out of B2.3 and prioritize them ahead of B2.1 (`priority: 101`), so Wave 1 ships this foundation cleanly and Wave 2 can run B2.1 (`ai-coding-agent-skills`) and `hermes-profile-dispatch-binding-01m9rrffawtn8ta0wpb10km0n8` (`wiki`) in parallel across projects after `delivery-wiki upgrade --replace-runtime`.

## Scope

1. **Private-vault schema & template (`scaffold-paths.mjs`, `templates/vault-local.md`, `references/local-environment-onboarding.md`):**
   - Add `hermes_profile` to `readBindings()`'s `optional` allowlist in `scaffold-paths.mjs`, and document the optional `hermes_profile` field in `templates/vault-local.md` `projects:` frontmatter plus the `wiki-supervisor` convention in `## Async Decision Gate & Orchestrator`.
   - Resolve the supervising profile deterministically by `(vault_root / cwd, project_key)`—never `cwd` alone, since one vault hosts multiple projects under `--in "$WIKI_ROOT"`. Default to `<project-github-repo-slug>-supervisor` for repo-backed projects and `wiki-supervisor` for `project: wiki` (which has no `repository` entry).
2. **`env-probe` fail-closed Hermes profile validation (`scaffold-paths.mjs` + thin call in `wiki-env-probe.mjs`):**
   - Host the Hermes profile parser/validator helper in `scaffold-paths.mjs` (`32,201 B`) and invoke it via a thin call from `wiki-env-probe.mjs` (`45,991 B`), adding **0** new files to `wiki-delivery-sync` (`39/42`) and keeping `wiki-env-probe.mjs` `< 46,000 B`.
   - Run fail-closed profile validation **only when Hermes supervisor dispatch is configured** (`hermes_profile` declared in `_meta/local.md` or Hermes orchestrator mode selected); non-Hermes hosts (`agy`, `codex`) remain green without Hermes profiles provisioned.
   - Parse plain-text output from `hermes profile describe <profile>` (Hermes 1.0.3 has no `--json` flag) and fail closed on a missing profile, a description missing the vault path, project key, or repo slug tokens, or a binding resolving to the `default` director profile.
3. **Align `release-train-supervisor/references/hermes-orchestrator.md` with Hermes 1.0.3 & per-project profiles:**
   - Replace the hardcoded `hermes-supervisor` name and invalid `hermes -p hermes-supervisor --query-file <path> --oneshot` invocation with `<repo-slug>-supervisor` / `wiki-supervisor` and valid `hermes -p <profile> chat --in <vault> --query-file <path> --oneshot` argument vector.
4. **Tests, capability spec & companions:**
   - Record normative requirements in a new dedicated spec (`openspec/specs/hermes-supervisor-dispatch/spec.md`) so `delivery-wiki` (`35,995/36,000 B`) and `release-train-supervision` (`33,979/34,000 B`) stay untouched.
   - Add offline deterministic tests in existing suites (`tests/delivery-operations.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`)—no new `.test.mjs` file needing shard recalibration.

## Pre-Approved Mechanical Companions

`README.md`, `AGENTS.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`, `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Hard Invariants

- Profile resolution is deterministic trusted code keyed by `(vault_root, project_key)`, never model prose.
- Never run the B2.2 analyst inside `default` or `<repo-slug>-supervisor`.
- Keep `wiki-delivery-sync` at `39/42` packaged files, `wiki-env-probe.mjs < 46,000 B`, and `delivery-wiki` / `release-train-supervision` specs untouched.
- Zero machine-local paths or host-specific profile state in tracked templates/tests.

## Non-Goals

- Provisioning local `~/.hermes/profiles/` directories on the operator host.
- Implementing B2.1–B2.3 external contribution intake, analysis, or admission gates.

## Done Looks Like

- `_meta/local.md` accepts `hermes_profile`, `env-probe --json` validates `(cwd, project_key)` against `hermes profile describe` when Hermes dispatch is configured, non-Hermes hosts stay green, and `hermes-orchestrator.md` uses valid `hermes -p <profile> chat --in <vault> --query-file <path> --oneshot` syntax.
- Affected `node --test` suites, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass with zero headroom alerts.
