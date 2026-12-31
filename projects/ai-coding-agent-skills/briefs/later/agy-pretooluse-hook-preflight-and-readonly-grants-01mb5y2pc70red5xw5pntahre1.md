---
title: "Change Brief — AgY PreToolUse hook preflight, Herdr/Orca stall prevention, and readonly-review grant cleanup"
type: brief
project: ai-coding-agent-skills
slug: agy-pretooluse-hook-preflight-and-readonly-grants
change_id: agy-pretooluse-hook-preflight-and-readonly-grants-01mb5y2pc70red5xw5pntahre1
github_issue: null
track: loop-improvement
priority: 100
urgent: true
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, scripts/AGENTS.md, scripts/readonly-review-env.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-fixture.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-fleet-status.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/run-readonly-review.test.mjs, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/worktree-readonly-review/spec.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-wiki-readiness, delivery-wiki-onboarding, worktree-readonly-review
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review R5 before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: AgY PreToolUse Hook Preflight, Herdr/Orca Stall Prevention & Readonly-Review Grant Cleanup

> Cross-wiki operational incident contribution (2026-12-31). Prioritized urgent / `loop-improvement` (`priority: 100`) because unattended `agy >= 1.6.7` Wave-Train Supervisors and headless `agy --print` reviews stall when global `~/.gemini/config/hooks.json` `PreToolUse` hooks or `settings.json`/`config.json` blockers are active.

## Observed Problem & Reproduction

1. **AgY `v1.6.7` blocks auto-approval on scopeless tool confirmations even under YOLO mode:**
   - Starting with Antigravity CLI (`agy`) `v1.6.7` (2026-12-31), tool-approval prompts whose scope filter permits no supported persistent scope are no longer auto-approved—even when `toolPermission: "always-proceed"` is set in `~/.gemini/antigravity-cli/settings.json` and `--dangerously-skip-permissions` is passed.
   - Because `~/.gemini/config/hooks.json` is global to every `agy` process on a host/WSL2 distro, any enabled `PreToolUse` hook returning `{"decision":"ask"}` or `{"decision":"force_ask"}` (e.g., stale WSL2 Orca `antigravity-hook.sh` when switching to Windows Herdr App) forces interactive confirmation prompts on scopeless tools (`ManageTask`, `UpdateSteps`, `Schedule`), wedging unattended Wave-Train loops (`hc get` keeps reporting `status.state: "working"` while blocked on `Grant requested permission?`).
2. **Invalid grant action names & Windows/POSIX hook exposure in `prepareHostAgy()` (`scripts/readonly-review-env.mjs`):**
   - `prepareHostAgy()` writes `allow: ["read_file(*)", "grep_search(*)", "find_by_name(*)", "list_dir(*)"]` and `deny: ["command(*)", "write_file(*)", "edit_file(*)", "read_url(*)", "mcp(*)"]`, triggering `agy` `permission_grant_store.go` unknown-action warnings (`edit_file`, `grep_search`, `find_by_name`, `list_dir` are invalid; valid grant actions are strictly `read_file`, `write_file`, `command`, `read_url`, and `mcp`).
   - `prepareHostAgy()` inherits `profile.canonical` (`USERPROFILE` on Windows, `HOME` on POSIX) and `home.requested`/`home.canonical` (`HOME` on Windows when distinct), so active host `hooks.json` `PreToolUse` hooks run during headless `agy --print` reviews.

## Goal

1. **Read-only, shell-free AgY auto-approve & `PreToolUse` hook preflight with positive-safe classification:**
   - Implement bounded static inspection in `wiki-env-probe-host.mjs` and `wiki-env-probe.mjs`, surface sanitized `agyReadiness` status in `env-probe --json` / `--report` and `wiki-check.mjs` (`doctor`), and enforce fail-fast preflight in `session-rotation.mjs` across `executeRotation` (`herdr`, `herdr-core`, `orca`) and `buildAgentLaunchCommand()` (plain-terminal AgY launches), keeping `session-rotation-adapters.mjs` and `wiki.mjs` (`46,464/50,000 B`) untouched.
   - Derive launch exemptions strictly from **actual emitted arguments** of `launchCommand()` (`--dangerously-skip-permissions` when `zeroTouch: true`; no synthetic `--add-dir` waivers because `launchCommand()` emits no `--add-dir`). Standalone `env-probe` evaluates static configs and reports `zeroTouch` vs `interactive` conditions cleanly.
   - **`PreToolUse` hooks (`~/.gemini/config/hooks.json`) positive-safe grammar (absence of `"ask"` NEVER proves safety):**
     - Inspect `~/.gemini/config/hooks.json` and any single referenced local hook script strictly within canonical `$HOME`/`$USERPROFILE` (covering `~/.gemini/*` and `~/.orca/agent-hooks/*`), regular files `<= 64 KiB`, `O_NOFOLLOW`/no-ancestor-symlinks, zero shell execution:
     - Classify a `PreToolUse` hook entry as **`ready`** ONLY when (a) `enabled === false`, OR (b) static non-shell parsing confirms an explicit positive-safe construct with zero blocking decisions (e.g., an inline no-op/`exit 0`/static `{"decision":"allow"}` or `{"continue":true}` script containing zero `"ask"`/`"force_ask"` branches, zero command substitution `$()`/backticks, zero `eval`/`exec`/dot-sourcing/delegated sub-scripts/pipes/network commands/encoded payloads/variable-indirected decisions).
     - Classify any enabled entry emitting `"decision":"ask"` or `"decision":"force_ask"` as **`blocked`**.
     - Classify every remaining case—computed decisions, delegated sub-scripts, ambiguous CLI flags, encoded strings, variable-indirected outputs, missing/unreadable targets, external/symlinked/FIFO/oversized files, or malformed JSON—fail-closed as **`indeterminate`**.
   - **Settings & Permissions (`~/.gemini/antigravity-cli/settings.json` & `~/.gemini/config/config.json`):**
     - Absent `~/.gemini/` or absent config files default cleanly to **`ready`** (`no user-configured blockers`).
     - Inspect existing files for: `toolPermission === "strict"` (`tool_permission_strict`), `toolPermission` explicitly set to non-`"always-proceed"` (e.g. `"request-review"`, `tool_permission_not_always_proceed`), explicit `permissions.ask`/`permissions.deny` matching Supervisor actions (`command`, `write_file`, `read_file`, `mcp` — **Deny > Ask > Allow**, overriding `always-proceed`), `trustedWorkspaces` omitting the wiki root when explicitly configured, and `allowNonWorkspaceAccess === false` on sibling-repo wikis; malformed settings/config classify as **`indeterminate`**.
2. **Deterministic Exhaustive Decision Table, Precedence & Severity Matrix:**
   - **Composition & Precedence:** Absent files and disabled hooks never mask findings elsewhere. Both `interactive` (`zeroTouch: false`) and `zeroTouch` (`zeroTouch: true`) evaluations resolve independently under `blocked` > `indeterminate` > `ready`, and passive `agyReadiness` computes the overall status as **`worst(interactiveStatus, zeroTouchStatus)`** (`blocked` > `indeterminate` > `ready`, or **`skipped`** ONLY in passive `env-probe`/`doctor` when `tools.agy.status === "missing"`). Reason codes are partitioned deterministically into sorted `shared`, `interactive`, and `zeroTouch` arrays alongside an overall sorted `reasons` list so identical state yields identical output across `env-probe`, `doctor`, `executeRotation`, and `buildAgentLaunchCommand()`.
   - **Exhaustive Enforcement Table:**
     - `env-probe`: emits `agyReadiness.status` (`skipped` when `agy` binary missing, else `blocked` | `indeterminate` | `ready`) with `interactive` & `zeroTouch` readiness fields and sanitized partitioned codes/counts.
     - `wiki-check.mjs` (`doctor`, strict `'ok' | 'warn' | 'fail' | 'skip'` vocabulary): emits `skip` when `agy` binary missing, **`warn`** whenever aggregate `agyReadiness.status` is `blocked` or `indeterminate` (including interactive-only blockers like `toolPermission: "request-review"` with clean `zeroTouch`, where `zeroTouchReady: true`, `interactiveReady: false`, aggregate `status: "blocked"`), and `'ok'` when aggregate is `ready` (never `'fail'`/`ok: false`).
     - `executeRotation` & `buildAgentLaunchCommand()` when `agent === "agy"` (evaluated against target home(s) regardless of passive binary skip):
       - Both `zeroTouch: true` and `zeroTouch: false`: **fail fast** before pane creation, submission, or predecessor retirement on **`blocked`** (`blocking_pretooluse_hook`, `tool_permission_strict`, `permissions_deny_supervisor_tool`, `permissions_ask_supervisor_tool`) AND on **`indeterminate`** (malformed JSON, unverifiable/computed/delegated/symlinked/external/oversized hook or config). Additionally for `zeroTouch: false` (since no `--dangerously-skip-permissions` arg is emitted), explicit `toolPermission` != `"always-proceed"` (when `settings.json` sets it, e.g. `"request-review"`), explicit `trustedWorkspaces` excluding the wiki root, or explicit `allowNonWorkspaceAccess === false` on sibling-repo wikis also **fail fast** (`blocked`); absent files/keys remain `ready`.
       - `agent !== "agy"`: NEVER blocked by `agyReadiness`.
3. **Fix `prepareHostAgy()` grant list & dual-home Windows hook inspection (`scripts/readonly-review-env.mjs`):**
   - Emit only valid AgY grant actions (`allow: ["read_file(*)"]`, `deny: ["command(*)", "write_file(*)", "read_url(*)", "mcp(*)"]`), eliminating all `permission_grant_store.go` warnings while preserving `--mode plan`, `--sandbox`, `--disable-slash-commands`, and `--add-dir`.
   - Keeping `scripts/run-readonly-review.mjs` untouched, inspect `hooks.json` statically across **both** `profile.canonical` (`USERPROFILE` on `win32`, `HOME` on POSIX) AND `home.canonical` (`HOME` on `win32` when resolved and distinct from `profile.canonical`) using the exact same positive-safe grammar and bounds (`<= 64 KiB`, `O_NOFOLLOW`/canonical home), failing fast with sanitized reason codes before spawning `agy --print` on `blocked` or `indeterminate`.

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/{wiki-env-probe-host,wiki-env-probe,wiki-check,session-rotation}.mjs`, `wiki-delivery-sync/references/local-environment-onboarding.md`, `skills/delivery-operations/AGENTS.md`, `scripts/AGENTS.md`, and `scripts/readonly-review-env.mjs`.
  - Keep inspection logic in probe modules and `session-rotation.mjs` thin (`865/900` lines); keep `scaffold.mjs` (`883 lines`, `45,991 B`) `<= 45,999 B` (size-neutral/version constant only); keep `wiki-delivery-sync <= 60` files (`57/60`), `SKILL.md <= 20,400 B` (`18,415 B`), and scripts `< 46,000 B` warn / `900` lines without modifying `scripts/limits.json`.
- Isolate ALL existing passive probe/doctor and AgY launch tests from live operator `~/.gemini/` dotfiles via a shared synthetic `HOME`/`USERPROFILE`/`fs` isolation fixture:
  - Passive callers: `tests/delivery-operations-fixture.mjs` (`doctor` and `envProbe`, lines `590–702`) and `tests/delivery-operations-briefs.test.mjs` (`doctor`, lines `1031`, `1362–1385`);
  - Launch callers: `tests/delivery-operations-wave-train.mjs` (in-process `executeRotation` + CLI subprocess at line `608`), `tests/wiki-fleet-status.mjs` (`executeRotation` at lines `386–446`), and `tests/delivery-operations.test.mjs` (`executeRotation` line `583`, `buildAgentLaunchCommand` lines `2095`, `2158`, `2170`, and `session-rotation.mjs rotate` CLI subprocesses at lines `605`, `2150`).
  - Prove with a synthetic blocking home and access sentinel that unrelated passive/launch tests cannot inspect operator dotfiles.
- Add deterministic negative/positive offline tests (verifying unchanged host files, zero hook execution, zero operator-dotfile reads, and zero raw path/rule leakage):
  - `tests/delivery-operations-env-probe.test.mjs`: `ready`/`skipped`/absent files, disabled hooks, harmless static hooks vs literal `ask`/`force_ask`, computed decisions/delegated sub-scripts/ambiguous flags/encoded payloads/external/symlinked/oversized/malformed `indeterminate`, `request-review` interactive-only blocker (`zeroTouchReady: true`, `interactiveReady: false`, aggregate `blocked`, `doctor` `warn`), mixed `interactive-blocked` + `zeroTouch-indeterminate`, `ask`/`deny`/`trustedWorkspaces`/`allowNonWorkspaceAccess`, distinct Windows `HOME` vs `USERPROFILE`, `doctor` `warn`/`skip`, and parity across report/`doctor`/launch prep.
  - `tests/delivery-operations-wave-train.mjs`, `tests/wiki-fleet-status.mjs`, & `tests/delivery-operations.test.mjs`: `executeRotation` fail-fast (`herdr`, `herdr-core`, `orca`) + `buildAgentLaunchCommand()` parity + non-AgY unaffected + synthetic blocking host isolated from unrelated fixtures.
  - `tests/run-readonly-review.test.mjs`: valid grant arrays, preserved sandbox/plan-mode args, blocked/indeterminate/clean `hooks.json` fixtures (including Windows distinct `HOME` vs `USERPROFILE`), and sanitized error output.
- Synchronize `openspec/specs/{delivery-wiki,delivery-wiki-readiness,delivery-wiki-onboarding,worktree-readonly-review}/spec.md` (placing portable rotation preflight rules cleanly in `delivery-wiki/spec.md`, `31,044 B < 38,250 B`; leaving `release-train-supervision/spec.md` untouched!) plus all `wiki-delivery-sync` companions (`docs/*`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, packaging/installer/doc/release-notes tests).

## Hard Invariants

- **Strict non-mutation & zero shell execution:** Preflight and `prepareHostAgy()` NEVER execute hooks or modify/delete/create `~/.gemini/**`, `~/.orca/agent-hooks/**`, or any referenced script.
- **Positive-safe, bounded, sanitized inspection:** Never return `ready` merely because `"ask"` is absent; classify non-conforming/computed/delegated/external/symlinked/FIFO/oversized/malformed inputs fail-closed as `indeterminate`; confine reads to regular files `<= 64 KiB` inside canonical `$HOME`/`$USERPROFILE` with `O_NOFOLLOW`/ancestor-symlink checks; emit ONLY sanitized booleans, enums, deterministic reason codes, counts, valid action names, and project keys.
- **Deterministic cross-platform & test isolation:** Inspect distinct `HOME` and `USERPROFILE` on Windows; isolate every existing `executeRotation`/`buildAgentLaunchCommand`/CLI rotation fixture in `tests/delivery-operations*.{mjs,test.mjs}` and `tests/wiki-fleet-status.mjs` from live dotfiles; keep `agent !== "agy"` unaffected and `doctor` non-blocking (`warn`/`skip`).
- **Preserve all repository caps:** Do not edit `scripts/limits.json`; keep all modified specs below `38,250 B`, `scaffold.mjs <= 45,999 B`, and scripts `< 46,000 B` warn / `< 900` lines.

## Non-Goals

- Modifying host/vendor hooks on disk, `wiki.mjs`, `session-rotation-adapters.mjs`, `scripts/run-readonly-review.mjs`, or `openspec/specs/release-train-supervision/spec.md`.
- Replacing A1 Stall Guard (`supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2`).

## Done Looks Like

- `wiki.mjs env-probe`, `wiki.mjs doctor`, `session-rotation.mjs` (`executeRotation` + `buildAgentLaunchCommand()`), and `prepareHostAgy()` enforce the exact positive-safe decision matrix cleanly with valid grant actions and zero leakage/mutation; all specs stay `< 38,250 B`; and all isolated test suites, companions, and 3-OS checks pass.
