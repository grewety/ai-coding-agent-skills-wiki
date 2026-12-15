---
title: Change Brief — Harden CI/CD supply chain and trusted publishing
type: brief
project: ai-coding-agent-skills
slug: harden-ci-supply-chain-and-trusted-publishing
change_id: harden-ci-supply-chain-and-trusted-publishing-01m9vek1g2jhga4gavg1hymget
github_issue: 977
lane: now
status: active
stage: archiving
prs: "#979, #981"
summary: "Hardened all 4 CI/CD workflows with npm ci --ignore-scripts, retired NPM_TOKEN in favor of OIDC Trusted Publishing + fail-fast npm-token-retired job, updated docs/tests/specs, and closed #977"
worktree_head: d9ab9a3b5eb7e9c7ccaaced13e204b3a0adbce02
next_action: PR #979 merged at d9ab9a3b; awaiting archive closure PR
gate: full-delivery
track: security
priority: 20
depends_on: none
updated: 2026-12-15
scope_paths: .github/workflows/ci.yml, .github/workflows/ci-runner-benchmark.yml, .github/workflows/publish-skills.yml, .github/workflows/release.yml, .github/AGENTS.md, docs/delivery-operations.md, tests/ci-supply-chain.test.mjs, tests/publishing.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: ci-supply-chain
---

# Change Brief: Harden CI/CD supply chain and trusted publishing

Triage and fix open `high` Aikido issue `Insecure CI/CD Pipeline - ai-coding-agent-skills` (`#977`, `https://github.com/grewety/ai-coding-agent-skills/issues/977`) and the live `opengrep-cli` (`AIK_yaml_use_trusted_publishing`) finding on `.github/workflows/release.yml:172`:

- All four workflows (`ci.yml`, `ci-runner-benchmark.yml`, `publish-skills.yml`, `release.yml`) currently invoke `npm ci` without `--ignore-scripts`, allowing lockfile/dependency install scripts to execute during CI, Pages build, or release verification.
- `.github/workflows/release.yml` retains the `npm-token` job (`NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}`), triggering `AIK_yaml_use_trusted_publishing` instead of enforcing passwordless OIDC Trusted Publishing (`npm-oidc`) exclusively.

## Goal

Harden all GitHub Actions workflows in `.github/workflows/` by enforcing `npm ci --ignore-scripts` everywhere dependencies are installed, removing the long-lived `secrets.NPM_TOKEN` `npm-token` publishing path in `.github/workflows/release.yml` in favor of OIDC Trusted Publishing (`npm-oidc`) only, verifying artifact integrity across build-to-deploy/release handoffs, updating `.github/AGENTS.md`, `docs/delivery-operations.md`, `openspec/specs/ci-supply-chain/spec.md`, and regression tests, and closing `#977` after clean `opengrep-cli` + CI verification.

## Scope

- Update `.github/workflows/ci.yml`, `.github/workflows/ci-runner-benchmark.yml`, `.github/workflows/publish-skills.yml`, and `.github/workflows/release.yml` to pass `npm ci --ignore-scripts` on every install step (matching `package.json`, which has zero native install scripts).
- Retire the `npm-token` job (`secrets.NPM_TOKEN` / `NODE_AUTH_TOKEN`) from `.github/workflows/release.yml`, keeping OIDC Trusted Publishing (`npm-oidc`, `id-token: write`, `contents: read`) as the sole npm publish path (and checking whether `DELIVERY_WIKI_NPM_MODE` needs only `oidc` / unset, or updating `docs/delivery-operations.md`, `.github/AGENTS.md`, `openspec/specs/ci-supply-chain/spec.md`, and `tests/publishing.test.mjs`).
- Audit `ci.yml`, `publish-skills.yml`, and `release.yml` against all `#977` checklist controls (untrusted PRs isolated from privileged secrets/deploy/signing jobs, tag & commit ancestry checks, digest-pinned actions, lockfile/artifact verification) and add assertions in `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, and `tests/workflow-hardening.test.mjs` prohibiting `npm ci` without `--ignore-scripts` and prohibiting `secrets.NPM_TOKEN` / `NODE_AUTH_TOKEN` in workflows.

## Hard Invariants

- Never weaken action full-SHA pinning, `persist-credentials: false`, `package-manager-cache: false`, `contents: read` workflow defaults, `publish-skills.yml` `main`-only deployment guards, or `release.yml` `ref_protected` / tag-target verification.
- Keep `opengrep-cli scan --experimental --no-git-ignore --config "$HOME/.cache/aikido-mcp/opengrep_rules/rules" .github/workflows/` at `0` findings and `check:candidate` at `0` errors / `0` warnings / `0` `headroomAlerts`.
- **Disjoint from `onlyroutes-and-token-qualification-alignment-01m9ttgeh13pwa526d8e1jz7wx`:** Do NOT touch root `AGENTS.md`, `skills/**`, `docs/openspec-*.md`, `docs/claude-*.md`, `tests/documentation.test.mjs`, or `tests/openspec-delivery.test.mjs`.

## Non-Goals

- Changing skill package source (`skills/**`), root `AGENTS.md`, or OpenSpec delivery runtime scripts.

## Done Looks Like

- `opengrep-cli` reports `0` workflow findings on `.github/workflows/`, all CI supply-chain / publishing / workflow-hardening suites + `check:candidate` pass with `0` warnings/`0` `headroomAlerts`, the change ships + archives cleanly, and `#977` is closed after Aikido verification.
