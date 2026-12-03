---
title: Observation — Set worker.identity.workspace to Detached Clone in Candidate Review Requests
type: brief
project: wiki
slug: direct-cli-review-workspace-separation
change_id: direct-cli-review-workspace-separation-01m8m2gavdp5g8bqa9hn5m5zwx
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 0762c5924e4934d46412e623e69274905ef0dd64
receipt_sha256: none
summary: "Promoted detached worker.identity.workspace rule into runbooks/pitfalls.md (#15) and runbooks/adapters/codex.md"
---

# Observation: Set `worker.identity.workspace` to Detached Clone in Candidate Review Requests

## Goal

Prevent candidate review requests from setting `worker.identity.workspace` to the implementation worktree when preparing `review-candidate.mjs` inputs for `verifyGovernedReview` (`protected-finish.mjs` line 332 requires `separate(identity.workspace, reviewed.identity.workspace)` even though Direct-CLI reads only the sealed `export/` directory).

## Scope

- Document in Driver launch templates / `pitfalls.md` (if promoted) that `review-candidate.mjs` candidate review requests must point `worker.identity.workspace` at a separate detached verification checkout (outside `$REPO_ROOT` and the implementation worktree) before `--prepare` runs.

## Hard Invariants

- Never re-run a paid multi-packet review on identical commit bytes without explicit operator choice when `schemaVersion: 1` bootstrap receipt custody already validates exact candidate, review, and integrated gate hashes.

## Non-Goals

- Weakening `separate(identity.repo, ...)` checks in `protected-finish.mjs`.

## Done Looks Like

- Candidate review requests always bind a separate detached checkout path on the first pass so `verifyGovernedReview` succeeds with zero metadata mismatch.
