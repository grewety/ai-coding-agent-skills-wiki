---
title: Change Brief — Upgrade GitHub Actions Workflow Pins to Node.js 24 Releases
type: brief
project: ai-coding-agent-skills
slug: upgrade-github-actions-node24-pins
change_id: upgrade-github-actions-node24-pins-01m97ge7vtyn83pak0phzd16pe
github_issue: 270
prs: "271, 273"
lane: shipped
status: shipped
stage: merged-pending-archive
next_action: "PR #271 merged (f56186a); awaiting PR #272 merge for batched Wave 12 archive PR"
worktree_head: f56186a4918e6ee89d0a8f57e8d3d82bc3059688
priority: 9
depends_on: none
scope_paths: .github/workflows/publish-skills.yml, .github/workflows/release.yml, tests/publishing.test.mjs
scope_specs: none
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 0a5720e2913e58fb457ba90b0e2346867e799e31
receipt_sha256: none
summary: "Upgraded full-SHA GitHub Actions pins in publish-skills.yml and release.yml to verified Node.js 24 releases; verified zero Node.js 20 deprecation warnings on Publish skills run 47886244457 (PR #271 f56186a, archived in PR #273 0a5720e, Issue #270 closed)."
---

# Change Brief: Upgrade GitHub Actions Workflow Pins to Node.js 24 Releases

## Goal

Eliminate the GitHub Actions Node.js 20 deprecation warnings observed on `Publish skills` (run `47755491139`) and keep `release.yml` on verified full-SHA Node.js 24-native action releases.

## Scope

1. Update full-SHA pinned GitHub Actions in `.github/workflows/publish-skills.yml` and `.github/workflows/release.yml` (verifying `action.yml` `runs.using: node24` and release tag compatibility before committing):
   - `actions/configure-pages`: `983d7736d9b0ae728b81ab479565c72886d7745b` (`v5`) → `45bfe0192ca1faeb007ade9deae92b16b8254a0d` (`v6.0.0`)
   - `actions/upload-artifact`: `ea165f8d65b6e75b540449e92b4886f43607fa02` (`v4`) → `cf430e030ddbb5b0abf93d22962f4752f3646cd9` (`v7.0.2`)
   - `actions/download-artifact`: `d3f86a106a0bac45b974a628896c90dbdf5c8093` (`v4`) → `9000827ccba6bdab643e8b6fd33ac0654aef8333` (`v8.0.2`)
   - `actions/deploy-pages`: `d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e` (`v4`) → `368f82528645a54fb793d4d04e342629a3f51346` (`v5.0.1`)
2. Verify any input/output compatibility (e.g., `github-pages` artifact upload/deploy contract in `publish-skills.yml` and artifact download/upload in `release.yml`) and update `tests/publishing.test.mjs` if needed so all workflow least-privilege, tag-guard, and Pages artifact assertions stay 100% green.

## Hard Invariants

- All GitHub Actions remain pinned to immutable 40-hex commit SHAs (never mutable version tags).
- Preserve least-privilege job permissions, Pages artifact structure (`.well-known`, Claude downloads), and release workflow security invariants.
- Do not touch `.github/workflows/ci.yml` unless verified needed (currently clean of Node 20 warnings on `checkout@v6` and `setup-node@v5`).

## Non-Goals

- Changing skill packaging, distribution layout, or CI test sharding.

## Done Looks Like

- `publish-skills.yml` and `release.yml` use verified full-SHA Node.js 24-native action releases with zero Node.js 20 deprecation warnings on `Publish skills` runs.
- `tests/publishing.test.mjs` and full 3-OS CI pass.
