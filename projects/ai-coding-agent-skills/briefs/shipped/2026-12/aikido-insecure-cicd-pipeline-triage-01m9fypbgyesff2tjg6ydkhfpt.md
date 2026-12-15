---
title: "Change Brief — Aikido High Triage: Insecure CI/CD Pipeline (#354)"
type: brief
project: ai-coding-agent-skills
slug: aikido-insecure-cicd-pipeline-triage
change_id: aikido-insecure-cicd-pipeline-triage-01m9fypbgyesff2tjg6ydkhfpt
github_issue: 354
lane: shipped
status: shipped
stage: shipped
prs: "#557, #559"
next_action: none
worktree_head: 6108b5b7ae4a892752d08bbecd5f1e89a934a6ee
track: security
priority: 80
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/workflows/ci-runner-benchmark.yml, .github/workflows/publish-skills.yml, .github/workflows/release.yml, tests/ci-supply-chain.test.mjs
scope_specs: ci-supply-chain
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 6108b5b7ae4a892752d08bbecd5f1e89a934a6ee
receipt_sha256: none
summary: "Audited all four GitHub Actions workflows for Aikido High #354 and hardened trust boundaries in publish-skills.yml, release.yml, and ci-runner-benchmark.yml with tests and ci-supply-chain spec updates (Issue #354, PR #557 at 6108b5b7, Archive PR #559 at 8c07dcfb)."
---

# Change Brief: Aikido High Triage — Insecure CI/CD Pipeline (#354)

## Goal

Run an operator-authorized scoped full-workflow security audit across `.github/workflows/{ci,ci-runner-benchmark,publish-skills,release}.yml` to triage and remediate open Aikido **high** AI Code Analysis issue [#354](https://github.com/grewety/ai-coding-agent-skills/issues/354) (*Insecure CI/CD Pipeline*, Aikido sidebar issue `61650124`) after Blacksmith managed CI adoption (`adopt-blacksmith-managed-ci-runners-01m9hh86wpzf2sypgbchc1zk41`) lands:

1. Audit every workflow trigger, `permissions` block (workflow-level and job-level), `actions/*` SHA pin, `persist-credentials`, `package-manager-cache`, `${{ ... }}` script-injection surface, fork-PR privilege/runner isolation, and secret/token exposure across all four `.github/workflows/*.yml` files.
2. Remediate any genuine CI/CD hardening gap in workflow YAML and lock it down with regression tests in `tests/ci-supply-chain.test.mjs` (plus `specs/ci-supply-chain/spec.md` delta if normative behavior changes).
3. Record exact audit findings and disposition comment on [#354](https://github.com/grewety/ai-coding-agent-skills/issues/354) so the issue can be cleanly closed or resolved.

## Hard Invariants

- Preserve required `verify` check name, fork-safe runner routing, and full 40-char SHA pinning across all workflows.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Sequenced after `adopt-blacksmith-managed-ci-runners-01m9hh86wpzf2sypgbchc1zk41` to avoid concurrent `.github/workflows/ci.yml` collisions.
