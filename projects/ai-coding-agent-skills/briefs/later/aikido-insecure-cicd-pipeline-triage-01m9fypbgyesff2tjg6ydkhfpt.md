---
title: Change Brief — Aikido High Triage: Insecure CI/CD Pipeline (#354)
type: brief
project: ai-coding-agent-skills
slug: aikido-insecure-cicd-pipeline-triage
change_id: aikido-insecure-cicd-pipeline-triage-01m9fypbgyesff2tjg6ydkhfpt
github_issue: 354
lane: later
status: needs-details
stage: brief
track: security
priority: 85
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/workflows/publish-skills.yml, .github/workflows/release.yml, tests/ci-supply-chain.test.mjs
scope_specs: ci-supply-chain
updated: 2026-12-10
---

# Change Brief: Aikido High Triage — Insecure CI/CD Pipeline (#354)

## Goal

Triage and remediate open Aikido **high** AI Code Analysis issue [#354](https://github.com/grewety/ai-coding-agent-skills/issues/354) (*Insecure CI/CD Pipeline*, Aikido sidebar issue `61650124`).

## Why Quarantined in `later/` (`status: needs-details`)

The GitHub issue body contains only Aikido's generic category TLDR and a private `app.aikido.dev` sidebar link (`61650124`), without naming the exact workflow job, trigger, or line flagged by Aikido AI Code Analysis.

## Required Before Promoting to `briefs/next/`

1. Paste the concrete affected workflow file/line and evidence from Aikido sidebar issue `61650124` into [#354](https://github.com/grewety/ai-coding-agent-skills/issues/354) (or authorize a scoped full-workflow security audit across `.github/workflows/{ci,publish-skills,release}.yml`).
2. Confirm whether the finding is still live on current `main` (`7c8270b1`) alongside existing `tests/ci-supply-chain.test.mjs` guards.
3. Promote via `node scripts/wiki.mjs brief-move --project ai-coding-agent-skills --change-id aikido-insecure-cicd-pipeline-triage-01m9fypbgyesff2tjg6ydkhfpt --lane next` (or apply `wave:approved` once ADR 006 intake ships).
