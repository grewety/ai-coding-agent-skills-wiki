---
title: Wave feedback — cli error
type: brief
project: ai-coding-agent-skills
slug: wave-cli-error
change_id: wave-cli-error-01mawz4s00qwtxr4t2smdcnz37
github_issue: null
lane: next
status: brief
stage: brief
priority: 6
scope_paths: scripts/install-local-skills.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-vault-lock.mjs, tests/local-profile-installation.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations.test.mjs
gate: full-delivery
track: loop-improvement
next_action: "Ready for Wave-47 planning (Hermes .hub install fallback & WSL2 vault-lock ergonomics)"
updated: 2026-12-29
scope_specs: none
depends_on: none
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
