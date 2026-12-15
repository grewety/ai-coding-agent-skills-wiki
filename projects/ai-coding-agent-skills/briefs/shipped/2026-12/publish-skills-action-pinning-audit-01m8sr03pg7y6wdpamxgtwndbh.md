---
title: Change Brief — Publish-Skills Workflow Action SHA-Pin Audit (#140)
type: brief
project: ai-coding-agent-skills
slug: publish-skills-action-pinning-audit
change_id: publish-skills-action-pinning-audit-01m8sr03pg7y6wdpamxgtwndbh
github_issue: 140
lane: shipped
status: shipped
stage: pr-checks
prs: "#150, #151"
worktree_head: 0eecf38
next_action: "Wait for PR #150 checks + Aikido Deep Review to settle, then squash-merge and archive"
scope_paths: .github/workflows/publish-skills.yml, tests/ci-supply-chain.test.mjs
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: 0da2b00
receipt_sha256: none
summary: "Audited publish-skills.yml 40-char SHA pinning/permissions/isolation and hardened ci-supply-chain.test.mjs across all workflows (refs #140)"
---

# Change Brief: Publish-Skills Workflow Action SHA-Pin Audit (#140)

## Goal
Audit `.github/workflows/publish-skills.yml` and `tests/ci-supply-chain.test.mjs` to close Aikido finding `1151615154` (Issue `#140`: *"Mutable third-party GitHub Actions can alter the published Pages artifact"*).

## Scope
- `.github/workflows/publish-skills.yml`: verify every `uses:` action reference is pinned to an immutable 40-character commit SHA (replace any mutable version tag/branch ref), verify least-privilege `permissions` and `persist-credentials: false`, and ensure untrusted PR inputs cannot reach the Pages publish job.
- `tests/ci-supply-chain.test.mjs`: strengthen workflow supply-chain assertions to verify every workflow file under `.github/workflows/` (including `publish-skills.yml`) pins all third-party actions by full 40-char SHA and forbids unpinned tags.

## Hard Invariants
- Preserve `Publish skills` workflow functionality and GitHub Pages deployment parity.
- Keep all repository verification gates (`npm test`, `npm run build`, strict OpenSpec) green.

## Non-Goals
- No changes to `skills/**` scripts or docs outside CI workflow supply-chain coverage.

## Done Looks Like
- Every action in `.github/workflows/publish-skills.yml` is verified 40-char SHA-pinned with automated regression coverage in `tests/ci-supply-chain.test.mjs`, closing the workflow portion of Issue `#140`.
