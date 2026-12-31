---
title: Change Brief — Recognize benign orca-status PreToolUse wrapper in inspectAgyHook
type: brief
project: ai-coding-agent-skills
slug: agy-orca-status-pretooluse-hook-recognition
change_id: agy-orca-status-pretooluse-hook-recognition-01mb72b6119d9t92p6m7rhmswe
github_issue: null
scope_paths: skills/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, tests/delivery-operations-env-probe.test.mjs
scope_specs: none
lane: later
status: brief
stage: brief
priority: 4
depends_on: none
prs: []
next_action: "Complete dual-model brief review and promote to next/ (authorized under Wave-64 R1)"
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Recognize benign orca-status PreToolUse wrapper in inspectAgyHook

## Goal

Teach `inspectAgyHook` in `skills/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs` to safely recognize Orca's installed `orca-status` `PreToolUse` wrapper (`/bin/sh -c '... ~/.orca/agent-hooks/antigravity-hook.sh ...'` with `{"decision":"allow"}` fallback) so unattended `agy` Supervisor rotations (`session-rotation.mjs` + `env-probe`) do not fail closed with `unverified_pretooluse_hook` on hosts where Orca's status hook is present.

## Scope

- `skills/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs` (plus packaged/synced `wiki-delivery-sync` copies if mirrored by build/sync tests)
- `tests/delivery-operations-env-probe.test.mjs`

## Hard Invariants

- **Never loosen `-c` generally:** Arbitrary `sh -c` / `bash -c` / dynamic shell commands MUST continue failing closed (`unverified_pretooluse_hook`), and any `"decision":"ask"` / `"force_ask"` literal or return arm MUST continue returning `blocking_pretooluse_hook`.
- Match strictly the exact Orca `orca-status` wrapper shape (`ORCA_ANTIGRAVITY_EVENT='PreToolUse' /bin/sh '<home>/.orca/agent-hooks/antigravity-hook.sh'` + fallback `printf '%s\n' '{"decision":"allow"}'`), read the target `antigravity-hook.sh` safely via `agyBytes` (`O_RDONLY | O_NOFOLLOW` + unlinked regular-file boundary), and verify statically that the `PreToolUse)` case arm unconditionally outputs `{"decision":"allow"}` and exits/breaks cleanly before any interactive prompt risk (rejecting any modified/unexpected `antigravity-hook.sh` or `"ask"` / `"force_ask"` occurrence).
- Never commit machine-local usernames or absolute paths in fixtures or tracked files.

## Non-Goals

- Weakening `harmlessScript` into an arbitrary multi-statement shell parser, executing hook scripts at probe time, or disabling `agyReadiness` checks.

## Done Looks Like

- `agyReadiness()` reports `status: "ready"` (`zeroTouchReady: true`) on hosts carrying Orca's unmodified `orca-status` `hooks.json` + `antigravity-hook.sh`, while tampered wrappers, tampered hook scripts, arbitrary `-c` commands, and `"ask"` / `"force_ask"` hooks remain blocked/indeterminate in `tests/delivery-operations-env-probe.test.mjs`.
- `npm test`, `npm run build`, and candidate checks pass cleanly.
