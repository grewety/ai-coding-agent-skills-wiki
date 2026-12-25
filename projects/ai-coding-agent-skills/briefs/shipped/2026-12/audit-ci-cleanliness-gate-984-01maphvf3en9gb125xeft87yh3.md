---
title: "Change Brief — Audit and close already-mitigated CI/CD cleanliness issue (#984)"
type: brief
project: ai-coding-agent-skills
slug: audit-ci-cleanliness-gate-984
change_id: audit-ci-cleanliness-gate-984-01maphvf3en9gb125xeft87yh3
github_issue: "984"
lane: shipped
status: shipped
stage: audit
prs: []
track: security
priority: 60
depends_on: none
scope_paths: none
scope_specs: none
next_action: "Awaiting operator security disposition (Decision Card E) to close #984 / ignore stale Aikido findings 1151615154 and 1151615165"
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 07ab7f414435881d306d6cb2074f9a8298d18392
receipt_sha256: none
summary: "Audit confirmed both Aikido findings (1151615154, 1151615165) already mitigated on main; closed #984 and ignored findings under E1"
---

# Change Brief: Audit and close already-mitigated CI/CD cleanliness issue (#984)

## Live Audit Findings (on `main` `07ab7f41`, Aikido group `61650124`)

Both underlying Aikido findings are **already mitigated** on current `main`:

1. **Aikido `1151615154` (medium, `publish-skills.yml`):** *Mutable third-party GitHub Actions can alter the published Pages artifact.*
   - **Evidence:** Every `uses:` reference across all 4 workflows (`ci.yml`, `ci-runner-benchmark.yml`, `publish-skills.yml`, `release.yml`) is pinned to a full 40-char commit SHA with `persist-credentials: false`, `npm ci --ignore-scripts`, `digest-mismatch: error`, and `verify_remote_tag`. Enforced in CI by `tests/ci-supply-chain.test.mjs`.
2. **Aikido `1151615165` (high, `change-guard.mjs`):** *Ignored dependency files can bypass the cleanliness gate and execute in shared verification.*
   - **Evidence:** `change-guard.mjs:100-103` calls `checkoutObservation()` in `change-workspace.mjs:17`, which runs `git status --porcelain=v1 -z --no-renames --untracked-files=all --ignored=matching --ignore-submodules=none` and fails closed on every `!! ` entry not listed in `generated`.

## Governance Gate

Closing GitHub issue #984 and ignoring/resolving Aikido findings `1151615154` / `1151615165` requires explicit operator security-disposition authority (Decision Card E). Do NOT auto-close without approval.
