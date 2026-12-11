---
title: Change Brief — Managed CI Runners A/B Benchmark (Avrea vs. Blacksmith vs. GitHub-Hosted)
type: brief
project: ai-coding-agent-skills
slug: managed-ci-runners-avrea-vs-blacksmith-benchmark
change_id: managed-ci-runners-avrea-vs-blacksmith-benchmark-01m9hcs0ymkk3bapqb7wbtbcz9
github_issue: 542
lane: now
status: active
stage: implementing
prs: none
next_action: "Codex Driver implementing workflow_dispatch benchmark, spec delta, and tests in linked worktree"
worktree_head: 49cc9fd274c6026b51c96a540636a5cc5cffbf02
track: loop-improvement
priority: 90
depends_on: none
scope_paths: .github/workflows/ci-runner-benchmark.yml, tests/workflow-hardening.test.mjs, tests/ci-supply-chain.test.mjs
scope_specs: ci-supply-chain
updated: 2026-12-11
---

# Change Brief: Managed CI Runners A/B Benchmark (Avrea vs. Blacksmith vs. GitHub-Hosted)

## Goal

Run a controlled, reversible `workflow_dispatch` A/B benchmark comparing managed third-party GitHub Actions runners (**Avrea** and **Blacksmith**) against our current 10-job free GitHub-hosted baseline (`1 ubuntu-latest + 1 macos-latest + 8 windows-latest`) before making any changes to required `verify` checks (operator confirmed C1: both GitHub Apps installed, billing/spend caps configured):

1. **Isolated `workflow_dispatch` benchmark workflow (`.github/workflows/ci-runner-benchmark.yml`):**
   - Triggered ONLY via manual `workflow_dispatch` with explicit provider selection (`provider: github | avrea | blacksmith`, plus optional OS/shard inputs) — never runs on external fork `pull_request` events and never blocks required `verify` checks.
   - Operator-approved runner labels:
     - **Avrea:** `avrea-ubuntu-latest-4-vcpu`, `avrea-macos-latest`, `avrea-windows-latest`
     - **Blacksmith:** `blacksmith-4vcpu-ubuntu-2404`, `blacksmith-6vcpu-macos-latest`, `blacksmith-4vcpu-windows-2025`
     - **GitHub-hosted baseline:** `ubuntu-latest`, `macos-latest`, `windows-latest`
   - Measures wall-clock duration, queue wait, `TEST_SHARD_TIMINGS_MS` per-file timings, and flake rate across Linux, macOS (Apple Silicon), and Windows Server.
2. **Windows fixture & supply-chain parity audit:**
   - Verify whether Avrea and Blacksmith Windows Server images provide the exact tools required by our test suite (`git` `usr/bin`, Python 3 x64 in `RUNNER_TOOL_CACHE` or PATH, `.NET` `csc.exe` for `review-direct-fixture.mjs`, `icacls`, Defender exclusion handling) without weakening SHA-pinned Actions or `persist-credentials: false`.
3. **Public-repo billing & fork-PR safety design:**
   - Record concrete cost per full PR run, monthly spend-cap configuration, and a fork-safe routing design (e.g., routing trusted repo PRs / `main` pushes to the winning managed runner while automatically falling back to free GitHub-hosted runners on external forks or repos without the GitHub App installed).
   - Note: Blacksmith GitHub App (`installation_model_id=457292`) is already visible on `grewety/ai-coding-agent-skills`; confirm exact Avrea and Blacksmith runner labels and hard monthly spend caps with the operator before promoting this brief from `later/` to `next/`.

## Scope

1. Add manual-only `.github/workflows/ci-runner-benchmark.yml` with SHA-pinned Actions, `permissions: contents: read`, and `persist-credentials: false`.
2. Update `tests/workflow-hardening.test.mjs` and `tests/ci-supply-chain.test.mjs` so supply-chain guards cover the new workflow cleanly.
3. Capture A/B benchmark measurements and recommendation in an ADR or design note before any follow-up change touches `.github/workflows/ci.yml`.

## Hard Invariants

- Do NOT modify `.github/workflows/ci.yml` or required `verify` branch-protection checks in this benchmark brief.
- Zero external fork PR execution on paid runners (`workflow_dispatch` only).
- All GitHub Actions remain full-SHA pinned with `persist-credentials: false` and minimal `permissions: contents: read`.
- Do NOT couple Phase 1 runner benchmarking to WSL2 `blacksmith-cli` or `blacksmith-mcp` installation; evaluate optional Phase 2 agent tooling separately only if Blacksmith wins the runner benchmark (keeping Independent Reviewers and autonomous Drivers MCP-free per `runbooks/adapters/README.md`).

## Non-Goals

- Replacing `.github/workflows/ci.yml` in this change.
- Installing WSL2 `irigate`, `blacksmith-cli`, or `blacksmith-mcp` before runner benchmark results are collected.

## Done Looks Like

- Operator confirms installed GitHub Apps, hard monthly spend caps, and exact runner labels for Avrea and/or Blacksmith.
- Manual `workflow_dispatch` benchmark completes across Linux, macOS, and Windows for each tested provider with recorded wall-clock timings, pass/flake counts, Windows tool-parity findings, and estimated cost per PR.
- Clear Go / No-Go recommendation recorded on whether to adopt Avrea, Blacksmith, or keep the free 10-job GitHub-hosted matrix.
