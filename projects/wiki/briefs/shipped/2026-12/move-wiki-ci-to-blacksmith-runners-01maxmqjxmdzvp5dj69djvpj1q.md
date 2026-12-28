---
title: "Change Brief — Move delivery-wiki GitHub Actions (wiki-check) to Blacksmith runners"
type: brief
project: wiki
slug: move-wiki-ci-to-blacksmith-runners
change_id: move-wiki-ci-to-blacksmith-runners-01maxmqjxmdzvp5dj69djvpj1q
github_issue: null
scope_paths: .github/workflows/wiki-check.yml
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 10
depends_on: none
prs: ""
next_action: none
worktree_head: null
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 5c5e4c58f1d312e34d1d39e3d15470fc3b8b86a8
review_gates_required: none
receipt_sha256: none
summary: Moved .github/workflows/wiki-check.yml to Blacksmith Linux, macOS, and Windows runners with a fork-safe GitHub-hosted fallback matrix
---

# Change Brief: Move delivery-wiki GitHub Actions (`wiki-check`) to Blacksmith runners

## Goal

Move `.github/workflows/wiki-check.yml` in `grewety/ai-coding-agent-skills-wiki` onto Blacksmith runners (`blacksmith-4vcpu-ubuntu-2404`, `blacksmith-6vcpu-macos-latest`, `blacksmith-4vcpu-windows-2025`) with a fork-safe GitHub-hosted runner fallback (`ubuntu-latest`, `macos-latest`, `windows-latest`), eliminating recurring 15m+ GitHub-hosted `macos-latest` queue stalls (such as Wave 35 closeout run `52235232626`, where `ubuntu-latest` finished in `20s` and `windows-latest` in `2m44s`, while `macos-latest` timed out at `15m01s` with `steps: []`).

## Scope

1. Update `.github/workflows/wiki-check.yml` to select Blacksmith runners (`blacksmith-4vcpu-ubuntu-2404`, `blacksmith-6vcpu-macos-latest`, `blacksmith-4vcpu-windows-2025`) for trusted repository `push` and same-repo `pull_request` runs on `grewety/ai-coding-agent-skills-wiki`, while falling back to GitHub-hosted runners (`ubuntu-latest`, `macos-latest`, `windows-latest`) on external fork PRs (matching the proven fixed-table `classify` / `use_blacksmith` pattern in `grewety/ai-coding-agent-skills/.github/workflows/ci.yml`).
2. Keep all existing verification steps (`Configure portable Git defaults`, `Checkout` with SHA-pinned `actions/checkout` and `persist-credentials: false`, `Setup Node` 22, `npm ci --ignore-scripts`, `npm run lint:frontmatter`, `node scripts/wiki-check.mjs`, and `node --test scripts/wiki.test.mjs scripts/session-rotation.test.mjs scripts/frontmatter-lint.test.mjs`) intact across Linux, macOS, and Windows.
3. Verify the updated workflow passes on Linux, macOS, and Windows in live GitHub Actions within `< 3m` total turnaround.

## Hard Invariants

- Never weaken `wiki-check`, frontmatter lint, or wiki unit test coverage across Linux, macOS, and Windows.
- Preserve SHA-pinned GitHub Actions, `permissions: contents: read`, `persist-credentials: false`, and fixed-table matrix selection (no untrusted event data interpolated into runner labels).
- Keep fork PRs functional via the GitHub-hosted fallback matrix.

## Non-Goals

- Changing managed `@grewety/delivery-wiki` runtime scripts or `wiki-delivery-sync` templates in `grewety/ai-coding-agent-skills` (file a separate upstream brief if starter scaffolds should adopt opt-in Blacksmith templates).

## Done Looks Like

- `.github/workflows/wiki-check.yml` runs on Blacksmith Linux/macOS/Windows runners for `grewety/ai-coding-agent-skills-wiki` pushes and same-repo PRs (with GitHub-hosted fallback for forks) and completes cleanly across all 3 OSes without `macos-latest` queue stalls.
