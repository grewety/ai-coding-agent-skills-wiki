---
title: Fix gh 2.45.0 --slurp incompatibility in wiki-overlap requestGitHub
type: brief
project: ai-coding-agent-skills
slug: wave-cli-error
change_id: wave-cli-error-01mazhhg00jpfqjxbqgeadtfg5
github_issue: "1200"
lane: shipped
status: shipped
stage: finishing
gate: full-delivery
track: loop-improvement
priority: 8
depends_on: none
prs: "1203, 1204"
next_action: "Shipped PR #1203 (309f65be) and archived in PR #1204 (35cfe574) (#1200)"
worktree_head: 5b30b29325522df020afbd9d51f35241f6de796d
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 35cfe574
review_gates_required: none
receipt_sha256: none
summary: "Replaced unsupported gh api --paginate --slurp in wiki-overlap requestGitHub with portable JSON page decoding, added cross-page verifyRemoteClaims regressions, and shipped wiki-delivery-sync 1.42.2 / delivery-operations 1.56.1 in PR #1203 (archived in PR #1204)."
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, CHANGELOG.md, README.md, AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: none
---

# Fix gh 2.45.0 --slurp incompatibility in wiki-overlap requestGitHub

Reproduce and correct the CLI error with a local fixture.

Wave wave-49 recorded 1 event(s).
Verification record: waves/wave-49/verification.json (SHA-256 8d0c737b73a1bd03fc0c341b912427f8f3ecc8b525dad6af707753c54e282280)
Friction log: waves/wave-49/friction.json (SHA-256 8540543069fdc03ae885f183606fc121a19ba1ec8ee84eee54d205bafb0d3f9a)

## Scope

Reproduced live on Ubuntu 24.04 (`gh version 2.45.0`): `scripts/wiki-overlap.mjs:154` invokes `gh api --hostname <host> --method GET --paginate --slurp <endpoint>`, which fails with `unknown flag: --slurp` because `--slurp` is unsupported in `gh 2.45.0`, causing `node scripts/wiki.mjs reconcile --online` to report `github verification pending` and exit `1`.
1. Replace `--slurp` dependency in `wiki-overlap.mjs` `requestGitHub` with portable pagination/JSON parsing (e.g., `gh api --paginate` concatenated JSON array/page parsing) that works identically on `gh 2.45.0+` and newer `gh` releases, and propagate `wiki-delivery-sync` updates cleanly.
2. Add unit/regression tests covering concatenated paginated JSON responses without `--slurp`, and update `wiki-delivery-sync` mechanical companions.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates, and fail-closed remote reconciliation semantics when `gh` genuinely fails.
