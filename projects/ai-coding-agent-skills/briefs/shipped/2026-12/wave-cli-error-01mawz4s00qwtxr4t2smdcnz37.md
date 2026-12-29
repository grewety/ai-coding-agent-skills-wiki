---
title: Wave feedback — cli error
type: brief
project: ai-coding-agent-skills
slug: wave-cli-error
change_id: wave-cli-error-01mawz4s00qwtxr4t2smdcnz37
github_issue: 1189
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-29
priority: 6
scope_paths: scripts/install-local-skills.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-vault-lock.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/references/runtime-provenance.md, skills/delivery-operations/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/local-profile-installation.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/wiki-oss-pr-lifecycle.mjs
gate: full-delivery
track: loop-improvement
next_action: none
updated: 2026-12-29
scope_specs: none
depends_on: none
prs: "1190, 1192"
shipped_commit: 8aedaa68
review_gates_required: none
receipt_sha256: none
worktree_head: 3db1f6c5
summary: Added actionable fail-closed Hermes default-update conflict diagnostics (including --purge), routed wave-recap writes through withVaultLock, and shipped wiki-delivery-sync 1.42.1 and delivery-operations 1.55.1 in PR 1190 and archived in PR 1192.
---

# Wave feedback — cli error

Reproduce and correct the CLI error with a local fixture.

Wave wave-43 recorded 1 event(s).
Verification record: waves/wave-43/verification.json (SHA-256 3f71323084047e4c663becf8f91b3f2447852e4eb5da54b64fefa62cac78d505)
Friction log: waves/wave-43/friction.json (SHA-256 e545996fd805486bc4e5323af31d4805946fa897d48939c14a087ce6418e916a)

## Scope

Verify the evidence and establish concrete scope before promotion:
1. `install-local-skills.mjs --update` (all default clients) fails when Hermes profile `default` has a conflicting `.hub` registration (`autonomous-implementation-review`); investigate `--client` auto-fallback vs clearer remediation guidance/flag.
2. `wiki-vault-lock.mjs` blocks WSL2 mutations against DrvFs-mounted Windows vaults (`Use the native Windows vault writer`), forcing manual `git mv` + `edit_file` + `wiki-check --strict` fallback during `brief-move` / `brief-ship` (reproduced in Wave-46).

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.
