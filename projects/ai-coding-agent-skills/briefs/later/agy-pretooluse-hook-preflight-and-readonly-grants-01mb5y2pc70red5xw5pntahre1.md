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
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, scripts/AGENTS.md, scripts/readonly-review-env.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/run-readonly-review.test.mjs, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/worktree-readonly-review/spec.md, openspec/specs/release-train-supervision/spec.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki-readiness, delivery-wiki-onboarding, worktree-readonly-review, release-train-supervision
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review R2 before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: AgY PreToolUse Hook Preflight, Herdr/Orca Stall Prevention & Readonly-Review Grant Cleanup

> Cross-wiki operational incident contribution (2026-12-31). Prioritized urgent / `loop-improvement` (`priority: 100`) because unattended `agy >= 1.6.7` Wave-Train Supervisors and headless `agy --print` reviews stall across Herdr, Orca, and plain-terminal sessions when blocking `PreToolUse` hooks or `settings.json`/`config.json` blockers are active.

## Observed Problem & Reproduction

1. **AgY `v1.6.7` blocks auto-approval on scopeless tool confirmations even under YOLO mode:**
   - Starting with Antigravity CLI (`agy`) `v1.6.7` (2026-12-31), tool-approval prompts whose scope filter permits no supported persistent scope are no longer auto-approved—even when `toolPermission: "always-proceed"` is set in `~/.gemini/antigravity-cli/settings.json` and `--dangerously-skip-permissions` is passed.
   - Because `~/.gemini/config/hooks.json` is global to every `agy` process on a host/WSL2 distro, any enabled `PreToolUse` hook returning `{"decision":"ask"}` or `{"decision":"force_ask"}` (for example, a stale WSL2 Orca `antigravity-hook.sh` when switching to Windows Herdr App spawning WSL2 terminals) forces interactive confirmation prompts on scopeless tools (`ManageTask`, `UpdateSteps`, `Schedule`), wedging unattended Wave-Train loops (`hc get` still reports `status.state: "working"` while blocked on `Grant requested permission?`).
2. **Invalid grant action names & hook interaction in `prepareHostAgy()` (`scripts/readonly-review-env.mjs`):**
   - `prepareHostAgy()` writes `allow: ["read_file(*)", "grep_search(*)", "find_by_name(*)", "list_dir(*)"]` and `deny: ["command(*)", "write_file(*)", "edit_file(*)", "read_url(*)", "mcp(*)"]`, causing `agy` `permission_grant_store.go` warnings for four unknown actions (`edit_file`, `grep_search`, `find_by_name`, `list_dir`; valid AgY actions are strictly `read_file`, `write_file`, `command`, `read_url`, and `mcp`).
   - `prepareHostAgy()` inherits host `HOME`, so an active blocking host `~/.gemini/config/hooks.json` `PreToolUse` hook executes during headless `agy --print` read-only reviews.

## Goal

1. **Read-only, shell-free AgY auto-approve & `PreToolUse` hook preflight guardrail (multiplexer-agnostic — Herdr, Herdr Core, Orca, plain terminals):**
   - Implement core inspection in `wiki-env-probe-host.mjs` and `wiki-env-probe.mjs`, surface sanitized `agyReadiness` status in `env-probe --json` / `--report` and `wiki-check.mjs` (`doctor`), and enforce fail-fast pre-launch checks in `session-rotation.mjs` (passing authoritative launch context—effective `agent`, `zeroTouch`, target/wiki roots, `--add-dir`—programmatically from `session-rotation.mjs` without widening `wiki.mjs` beyond `46,464/50,000 B`; standalone `env-probe` evaluates static configs and reports interactive vs `zeroTouch` readiness conditionally).
   - Inspect `~/.gemini/config/hooks.json`, `~/.gemini/antigravity-cli/settings.json`, and `~/.gemini/config/config.json`:
     - **`PreToolUse` hooks (`hooks.json`):** Inspect enabled `PreToolUse` entries and any single referenced local hook script (resolving strictly within canonical `$HOME`/`$USERPROFILE`, e.g. `~/.gemini/*` or `~/.orca/agent-hooks/*`, regular files only, `<= 64 KiB`, `O_NOFOLLOW`/unlinked-ancestor guards, zero shell execution, static parser supporting direct path, `bash`/`sh`/`node`/`pwsh` invocations, `~/` & `$HOME`) for `"decision":"ask"` or `"decision":"force_ask"`. Disabled hooks are non-blocking; dynamic/unparseable/external/symlinked/oversized/unreadable targets classify as **`indeterminate`**.
     - **Settings & Permissions (`settings.json` & `config.json`):** Check `toolPermission === "strict"` (always blocking) or `!== "always-proceed"` (blocking non-`zeroTouch` automation), explicit `permissions.ask`/`deny` rules matching Supervisor actions (`command`, `write_file`, `read_file`, `mcp` — **Deny > Ask > Allow**, overriding `always-proceed`), uncovered workspace/sibling roots in `trustedWorkspaces`, and `allowNonWorkspaceAccess !== true` for sibling-repo wikis unless covered by `--dangerously-skip-permissions` or `--add-dir`.
2. **Deterministic Outcome & Severity Matrix (must be enforced identically across surfaces):**
   - **`agy` missing (`tools.agy.status === "missing"`):** `env-probe` emits `agyReadiness.status: "skipped"`; `doctor` reports non-failing info/skip; `session-rotation.mjs` proceeds when `agent !== "agy"`.
   - **Absent `~/.gemini/` or absent individual files:** Treated as clean (`ready`), zero false failures.
   - **Confirmed blockers (`blocking_pretooluse_hook`, `tool_permission_strict`, `zeroTouch`-ineligible `ask`/`deny` or non-bypassed `trustedWorkspaces`/`allowNonWorkspaceAccess`):**
     - `env-probe --json` / `--report`: `agyReadiness.status: "blocked"` with sanitized blocker codes/counts and non-secret remediation hints.
     - `wiki-check.mjs` (`doctor`): reports **`warn`** (never `fail` / `ok: false`, keeping non-AgY hosts & CI green).
     - `session-rotation.mjs` (`executeRotation` across `herdr`, `herdr-core`, `orca`, and plain-terminal launch prep): **fail fast before pane creation, command submission, or predecessor retirement** whenever effective `agent === "agy"` hits a confirmed blocker (`PreToolUse` and `toolPermission === "strict"` block even when `zeroTouch` / `--dangerously-skip-permissions` is active). Unrelated `agent !== "agy"` launches remain completely unaffected.
   - **`indeterminate` (malformed JSON, symlinked/external/oversized/dynamic/unreadable hook or config):** Surfaces `agyReadiness.status: "indeterminate"` + `doctor` `warn`, and fails closed (blocks unattended `agy` `zeroTouch` rotation with sanitized `indeterminate` reason code rather than failing open).
3. **Fix `prepareHostAgy()` grant list & pre-launch host hook check in `scripts/readonly-review-env.mjs`:**
   - Emit only valid AgY grant actions (`allow: ["read_file(*)"]`, `deny: ["command(*)", "write_file(*)", "read_url(*)", "mcp(*)"]`), eliminating all `permission_grant_store.go` unknown-action warnings while preserving `--mode plan`, `--sandbox`, `--disable-slash-commands`, and `--add-dir`.
   - In `prepareHostAgy()` (keeping `scripts/run-readonly-review.mjs` untouched), perform bounded read-only static inspection of host `HOME/.gemini/config/hooks.json` (`<= 64 KiB`, `O_NOFOLLOW`/canonical `$HOME` regular-file containment) and fail fast cleanly before spawning `agy --print` if a blocking or `indeterminate` `PreToolUse` hook would stall or hang headless review (emitting only sanitized reason codes/counts).

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/{wiki-env-probe-host,wiki-env-probe,wiki-check,session-rotation}.mjs` (keeping inspection logic in probe modules and `session-rotation.mjs` thin — currently `865/900` lines; minimal updates to `scaffold.mjs` `883/900` lines; `wiki-delivery-sync` stays `<= 60` files from `57/60`, `SKILL.md` <= `20,400 B`, scripts `< 46,000 B` warn / `< 50,000 B` hard without altering `scripts/limits.json`), `wiki-delivery-sync/references/local-environment-onboarding.md`, `skills/delivery-operations/AGENTS.md`, `scripts/AGENTS.md`, and `scripts/readonly-review-env.mjs`.
- Add deterministic tests with injectable `home`/`env`/`fs` (proving live host `~/.gemini/` is never read, files are never mutated, no hook is executed, and no secret/absolute path/raw rule leaks):
  - `tests/delivery-operations-env-probe.test.mjs`: `ready`/`skipped`/absent `~/.gemini/`, inline & script `PreToolUse` `ask`/`force_ask`, disabled hooks, dynamic/external/symlinked/oversized/malformed `indeterminate`, `toolPermission`, `permissions.ask`/`deny`, `trustedWorkspaces`, `allowNonWorkspaceAccess`, and `doctor` `warn` semantics.
  - `tests/delivery-operations-wave-train.mjs`: `executeRotation` fail-fast across `herdr`, `herdr-core`, `orca`, and plain terminals on blocked/`indeterminate` AgY launches, `--add-dir`/`--dangerously-skip-permissions` interactions, injectable FS non-mutation, and unaffected non-AgY launches.
  - `tests/run-readonly-review.test.mjs`: updated valid grant arrays, preserved `--mode plan`/`--sandbox`/`--disable-slash-commands`, blocked-hook/clean-profile host `hooks.json` fixtures, and sanitized error assertions.
- Synchronize `openspec/specs/{delivery-wiki-readiness,delivery-wiki-onboarding,worktree-readonly-review,release-train-supervision}/spec.md` (keeping `release-train-supervision/spec.md`, currently `40,479 B`, below `45,000 B` hard ceiling) and managed `wiki-delivery-sync` mechanical companions (`docs/*`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, and packaging/installer/doc/release-notes tests).

## Hard Invariants

- **Strict non-mutation & zero shell execution:** Preflight and `prepareHostAgy()` MUST NEVER execute hooks or modify/delete/create `~/.gemini/config/hooks.json`, `~/.gemini/antigravity-cli/settings.json`, `~/.gemini/config/config.json`, `~/.orca/agent-hooks/*`, or any referenced hook script.
- **Bounded, sanitized, symlink-safe static inspection:** Confine all reads to regular files `<= 64 KiB` inside canonical `$HOME`/`$USERPROFILE` with `O_NOFOLLOW`/ancestor-symlink checks; reject arbitrary paths/FIFOs/symlinks/dynamic commands as `indeterminate`; emit only sanitized booleans, enums, counts, valid action names, and project keys (zero raw paths, commands, script contents, `trustedWorkspaces` values, or rule targets) across all CLI JSON, human reports, `doctor`, rotation errors, and headless diagnostics.
- **Deterministic multiplexer-agnostic protection:** Enforce fail-fast equally across `herdr`, `herdr-core`, `orca`, plain terminals, and headless `prepareHostAgy()`, while keeping `agent !== "agy"` unaffected and keeping `doctor` at `warn` (non-blocking for non-AgY CI/hosts).
- **Preserve repository limits & caps:** Do not alter `scripts/limits.json`; stay within all line, byte, file-count, and OpenSpec byte ceilings.

## Non-Goals

- Automatically editing or disabling user/vendor hooks on disk, changing `wiki.mjs` CLI options, or modifying `scripts/run-readonly-review.mjs`.
- Replacing A1 Stall Guard (`supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2`).

## Done Looks Like

- `wiki.mjs env-probe --json`/`--report`, `wiki.mjs doctor`, `session-rotation.mjs`, and `prepareHostAgy()` enforce the exact `ready`/`skipped`/`blocked`/`indeterminate` contract cleanly with zero file mutation, shell execution, or path/rule leakage; `prepareHostAgy()` emits only valid AgY grant actions (`read_file(*)` allow; `command(*)`, `write_file(*)`, `read_url(*)`, `mcp(*)` deny); and all tests, specs, companions, and 3-OS checks pass.
