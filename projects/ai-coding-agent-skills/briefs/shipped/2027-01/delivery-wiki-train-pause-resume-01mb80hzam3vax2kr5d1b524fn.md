---
title: "Change Brief — Add delivery-wiki train-pause and train-resume CLI commands"
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-train-pause-resume
change_id: delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn
github_issue: "1318"
priority: 15
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, packages/delivery-wiki-cli/bin/delivery-wiki.mjs, packages/delivery-wiki-cli/README.md, packages/delivery-wiki-cli/package.json, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, docs/delivery-operations.md
scope_specs: delivery-wiki-fleet-status
lane: shipped
status: shipped
stage: pr-open
prs: "1319, 1320"
next_action: "Watch PR #1319 CI checks and merge once green"
worktree_head: ee2eaba0924660723c4b67ebd62b75cd363a7953
updated: 2027-01-02
shipped_date: 2027-01-02
shipped_commit: 094b16c7ae5216ed649723fba85b571a5fd7c170
review_gates_required: none
receipt_sha256: none
summary: "Shipped train-pause and train-resume CLI commands (#1319) and archive (#1320)"
---

# Change Brief: Add delivery-wiki train-pause and train-resume CLI commands

## Goal

Add deterministic, fail-closed `train-pause` and `train-resume` subcommands to `delivery-wiki` (`wiki-delivery-sync` + `packages/delivery-wiki-cli`) so operators and Cockpit UIs such as `herdr-openspec-delivery-radar` can pause and resume Wave-Train processing across local and remote hosts without exposing private `$RECORDS_ROOT` paths in UI diagnostics:

1. **CLI interface (`train-pause` / `train-resume`):**
   - Accept `--vault <dir> --project <name> [--records-root <dir>] [--json]` (also registered in `wikiSubcommands`, `wiki-help.mjs`, and `packages/delivery-wiki-cli/bin/delivery-wiki.mjs`).
   - Resolve the project's canonical `$RECORDS_ROOT` via the same binding rules as `fleet-status` (`_meta/local.md` / `fleetRecordsBinding` or explicit validated `--records-root`), using `assertUnlinkedPath` / owner-only (`0700` dir / `0600` file on POSIX) confinement checks. If the project's records root is uninitialized (`ENOENT` on default layout), `train-pause` may create it with `0700` permissions after validating the parent path; `train-resume` reports cleanly if already unpaused without creating an empty records tree.
2. **Pause and resume semantics (aligned with `fleet-status`, `heartbeat`, `runner-tick`, and `wave-train-watchdog`):**
   - `train-pause`: atomically create `$RECORDS_ROOT/wave-train.pause` (0600 on POSIX, exclusive/regular-file safe, idempotent if already present) and return redacted JSON `{ schema_version: 1, project, paused: true, action: "paused" | "already-paused" }`.
   - `train-resume`: remove `$RECORDS_ROOT/wave-train.pause` and, if `grant.json` specifies a distinct valid `grant.pause_file` (`pause-<id>`), remove that file as well (rejecting symlinks/non-regular entries fail-closed), returning `{ schema_version: 1, project, paused: false, action: "resumed" | "already-resumed" }`.
   - Never expose raw `$RECORDS_ROOT` paths, hostnames, or `grant.json` contents in stdout or error payloads.

## Scope

- Extend `wiki-fleet-status.mjs` (or a small sibling helper if headroom requires), `wiki.mjs`, `wiki-help.mjs`, `lib.mjs`, `wiki-delivery-sync/SKILL.md`, `packages/delivery-wiki-cli/{bin/delivery-wiki.mjs,README.md,package.json}`, `openspec/specs/delivery-wiki-fleet-status/spec.md`, tests (`tests/wiki-fleet-status.mjs`, `tests/delivery-operations.test.mjs`), and version/packaging/doc companions.

## Hard Invariants

- Fail closed on symlinked/redirected `$RECORDS_ROOT`, unexpected file types at the pause path, unsafe permissions (`0700`/`0600` on POSIX), invalid `--vault`/`--project`, or conflicting bindings.
- Never leak absolute `$RECORDS_ROOT` paths or private record contents in JSON output or error messages; keep `fleet-status --json` strictly read-only.
- Keep `train-resume` strictly scoped to removing pause marker files (`wave-train.pause` / `grant.pause_file`); never override `budget.paused`, `runner.lock`, `pending-governance` cards, or expired grants, and never auto-launch Supervisors or Drivers.
- Keep all `wiki-delivery-sync` scripts within repository size limits and preserve existing `fleet-status` tests.

## Non-Goals

- Adding an OS daemon/cron installer to `delivery-wiki`, modifying `fleet-status` schema version 1 output shape, or bypassing `budget.paused` / governance gates.

## Done Looks Like

- `delivery-wiki train-pause --vault <vault> --project <project> --json` and `delivery-wiki train-resume --vault <vault> --project <project> --json` work idempotently across POSIX and Windows, redact private paths, pass unit/packaging/doc tests, and immediately reflect `train.paused` in subsequent `delivery-wiki fleet-status --json` checks.
