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
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, scripts/AGENTS.md, scripts/readonly-review-env.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-fleet-status.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/run-readonly-review.test.mjs, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/worktree-readonly-review/spec.md, openspec/specs/release-train-supervision/spec.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-wiki-readiness, delivery-wiki-onboarding, worktree-readonly-review, release-train-supervision
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review R3 before promotion to next/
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

1. **Read-only, shell-free AgY auto-approve & `PreToolUse` hook preflight (covering Herdr, Herdr Core, Orca, and plain-terminal launch prep):**
   - Put bounded static inspection in `wiki-env-probe-host.mjs` and `wiki-env-probe.mjs`, surface sanitized `agyReadiness` status in `env-probe --json` / `--report` and `wiki-check.mjs` (`doctor`), and enforce fail-fast preflight in `session-rotation.mjs`:
     - `executeRotation` enforces AgY readiness preflight for its supported adapters (`herdr`, `herdr-core`, and `orca`), while plain-terminal AgY launches are covered directly via `buildAgentLaunchCommand()` (and the exported programmatic preflight helper accepting `{ home, env, fs, agent, zeroTouch, wikiRoot, addDirs }`), keeping `session-rotation-adapters.mjs` and `wiki.mjs` (`46,464/50,000 B`) untouched.
     - Derive `--dangerously-skip-permissions` and `--add-dir` exemptions strictly from **actual emitted launch arguments** (`launchCommand()` currently emits no `--add-dir`, so only actual `--dangerously-skip-permissions` or programmatically supplied/emitted `addDirs` apply). Standalone `env-probe` evaluates static configs and reports interactive vs `zeroTouch` readiness conditionally.
   - Inspect `~/.gemini/config/hooks.json`, `~/.gemini/antigravity-cli/settings.json`, and `~/.gemini/config/config.json`:
     - **`PreToolUse` hooks (`hooks.json`):** Inspect enabled `PreToolUse` entries and any single referenced local hook script strictly within canonical `$HOME`/`$USERPROFILE` (covering `~/.gemini/*` and `~/.orca/agent-hooks/*`), regular files only (`<= 64 KiB`), `O_NOFOLLOW`/no-ancestor-symlinks, zero shell execution, static parser covering direct paths, `bash`/`sh`/`node`/`pwsh` invocations, `~/` & `$HOME`) for `"decision":"ask"` or `"decision":"force_ask"`. Disabled hooks and absent files are individually clean; malformed/external/symlinked/oversized/dynamic/unreadable configs or targets classify as **`indeterminate`**.
     - **Settings & Permissions (`settings.json` & `config.json`):** Check `toolPermission === "strict"` (always blocking), `toolPermission !== "always-proceed"` (blocking non-`zeroTouch` automation), explicit `permissions.ask`/`deny` matching Supervisor actions (`command`, `write_file`, `read_file`, `mcp` — **Deny > Ask > Allow**, overriding `always-proceed`), uncovered workspace/sibling roots in `trustedWorkspaces`, and `allowNonWorkspaceAccess !== true` for sibling-repo wikis unless exempted by actual `--dangerously-skip-permissions` or `--add-dir` arguments.
2. **Deterministic Outcome, Precedence & Severity Matrix:**
   - **Precedence & Composition:** Disabled hooks and absent `~/.gemini/` files never mask issues elsewhere. When multiple checks run, aggregate status precedence is **`blocked` > `indeterminate` > `ready`** (or **`skipped`** in passive `env-probe`/`doctor` ONLY when `tools.agy.status === "missing"`), emitting all detected `blocked` and `indeterminate` sanitized reason codes in deterministic sorted order.
   - **`env-probe` & `wiki-check.mjs` (`doctor` using strict `'ok' | 'warn' | 'fail' | 'skip'` vocabulary):**
     - `tools.agy.status === "missing"`: `env-probe` sets `agyReadiness.status: "skipped"`; `doctor` sets status **`skip`** (non-failing).
     - `blocked` or `indeterminate`: `env-probe` sets `agyReadiness.status: "blocked"` or `"indeterminate"` with sanitized reason codes/counts; `doctor` reports **`warn`** (never `'fail'`/`ok: false`, keeping non-AgY/CI hosts green).
   - **Launch Enforcement (`executeRotation` + `buildAgentLaunchCommand()` for `agent === "agy"`):**
     - Directly inspect target user home(s) regardless of passive `env-probe` binary skip.
     - **`zeroTouch === true`:** Fail fast before pane creation, command submission, or predecessor retirement on **`blocked`** (`blocking_pretooluse_hook`, `tool_permission_strict`, `permissions_ask_or_deny`, or non-bypassed blockers) OR **`indeterminate`** (never failing open).
     - **`zeroTouch === false` (interactive):** Fail fast on **`blocked`** (`blocking_pretooluse_hook`, `tool_permission_strict`, `permissions.deny` on Supervisor tools, uncovered `trustedWorkspaces`, or `missing_non_workspace_access` not covered by actual `--add-dir` args) OR **`indeterminate`** (e.g. malformed `hooks.json`/`settings.json`/`config.json` or unverifiable target); identical status & sorted reasons across `env-probe`, `doctor`, and launch prep for mixed combinations (e.g., `zeroTouch: false` + `strict` + malformed `hooks.json`).
     - **`agent !== "agy"`:** Completely unaffected by `agyReadiness`.
3. **Fix `prepareHostAgy()` grant list & dual-home Windows hook inspection (`scripts/readonly-review-env.mjs`):**
   - Emit only valid AgY grant actions (`allow: ["read_file(*)"]`, `deny: ["command(*)", "write_file(*)", "read_url(*)", "mcp(*)"]`), eliminating all `permission_grant_store.go` unknown-action warnings while preserving `--mode plan`, `--sandbox`, `--disable-slash-commands`, and `--add-dir`.
   - Keeping `scripts/run-readonly-review.mjs` untouched, run bounded static inspection of `hooks.json` in `prepareHostAgy()` across **`profile.canonical` (`USERPROFILE` on `win32`, `HOME` on POSIX) AND `home.canonical` (`HOME` on `win32` whenever resolved and distinct from `profile.canonical`)** (`<= 64 KiB`, regular files, `O_NOFOLLOW`/no-ancestor-symlinks) and fail fast with sanitized reason codes before spawning `agy --print` on `blocked` or `indeterminate` hooks.

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/{wiki-env-probe-host,wiki-env-probe,wiki-check,session-rotation}.mjs`, `wiki-delivery-sync/references/local-environment-onboarding.md`, `skills/delivery-operations/AGENTS.md`, `scripts/AGENTS.md`, and `scripts/readonly-review-env.mjs`.
  - Keep inspection helpers in probe modules and `session-rotation.mjs` thin (`865/900` lines); keep `scaffold.mjs` (`883 lines`, `45,991 B`) size-neutral / `<= 45,999 B` (only updating version constants if needed); keep `wiki-delivery-sync` `<= 60` files (`57/60`), `SKILL.md <= 20,400 B` (`18,415 B`), and scripts `< 46,000 B` warn / `900` lines without altering `scripts/limits.json`.
- Isolate ALL existing `executeRotation` tests (`tests/delivery-operations-wave-train.mjs` and `tests/wiki-fleet-status.mjs`, which default to `agent: "agy"`, `zeroTouch: true`) using synthetic `home`/`env`/`fs` fixtures so `npm test` never reads live `~/.gemini/`.
- Add deterministic offline tests covering non-mutation, zero hook execution, and zero raw path/rule leakage:
  - `tests/delivery-operations-env-probe.test.mjs`: `ready`/`skipped`/absent `~/.gemini/`, disabled hooks, inline & script `ask`/`force_ask`, malformed/symlink/external/oversized/dynamic `indeterminate`, precedence ordering (`strict` + malformed + `zeroTouch: false`), distinct Windows `HOME` vs `USERPROFILE`, `doctor` `warn`/`skip`, and parity across report/`doctor`/preflight.
  - `tests/delivery-operations-wave-train.mjs` & `tests/wiki-fleet-status.mjs`: `executeRotation` fail-fast across `herdr`, `herdr-core`, `orca` + `buildAgentLaunchCommand()` plain-terminal readiness + `addDirs` / `zeroTouch` / unaffected non-AgY + injectable FS non-mutation.
  - `tests/run-readonly-review.test.mjs`: updated valid grant arrays, preserved sandbox/plan-mode args, blocked/indeterminate/clean `hooks.json` fixtures including Windows distinct `HOME` vs `USERPROFILE`, and sanitized errors.
- Synchronize `openspec/specs/{delivery-wiki,delivery-wiki-readiness,delivery-wiki-onboarding,worktree-readonly-review,release-train-supervision}/spec.md` (placing portable rotation rules in `delivery-wiki/spec.md`, currently `31,044 B < 38,250 B`, and keeping `release-train-supervision/spec.md`, currently `40,479 B`, concisely below `45,000 B` hard cap without relaxing limits) plus all `wiki-delivery-sync` companions (`docs/*`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, and packaging/installer/doc/release-notes tests).

## Hard Invariants

- **Strict non-mutation & zero shell execution:** Preflight and `prepareHostAgy()` NEVER execute hooks or modify/delete/create any `~/.gemini/**` or `~/.orca/agent-hooks/**` file or referenced script.
- **Bounded, sanitized, symlink-safe static inspection:** Confine reads to regular files `<= 64 KiB` inside canonical user homes with `O_NOFOLLOW`/ancestor-symlink checks; classify external/symlinked/FIFO/oversized/malformed/dynamic targets fail-closed as `indeterminate`; emit ONLY sanitized booleans, enums, deterministic reason codes, counts, valid action names, and project keys (zero raw paths, commands, script contents, `trustedWorkspaces` values, or rule targets).
- **Deterministic isolation across platforms & tests:** Handle Windows distinct `HOME` and `USERPROFILE` on both rotation/env-probe and `prepareHostAgy()`, keep `agent !== "agy"` unaffected, keep `doctor` at `'warn'`/`'skip'`, and keep all test suites isolated from live operator dotfiles.
- **Preserve limits:** Do not modify `scripts/limits.json`; keep `scaffold.mjs <= 45,999 B`, all new/other scripts `< 46,000 B` warn / `< 900` lines, and `release-train-supervision/spec.md < 45,000 B`.

## Non-Goals

- Automatically mutating hooks on disk, changing `wiki.mjs`, modifying `session-rotation-adapters.mjs`, or modifying `scripts/run-readonly-review.mjs`.
- Replacing A1 Stall Guard (`supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2`).

## Done Looks Like

- `wiki.mjs env-probe`, `wiki.mjs doctor`, `session-rotation.mjs` (`executeRotation` + `buildAgentLaunchCommand()`), and `prepareHostAgy()` enforce the exact precedence/severity contract cleanly with zero mutation, shell execution, or path/rule leakage and valid grant actions; `tests/wiki-fleet-status.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/delivery-operations-env-probe.test.mjs`, `tests/run-readonly-review.test.mjs`, all companions, and 3-OS checks pass.
