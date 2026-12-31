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
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, scripts/readonly-review-env.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/run-readonly-review.test.mjs, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/worktree-readonly-review/spec.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki-readiness, delivery-wiki-onboarding, worktree-readonly-review
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/ ahead of other backlog work
worktree_head: null
updated: 2026-12-31
---

# Change Brief: AgY PreToolUse Hook Preflight, Herdr/Orca Stall Prevention & Readonly-Review Grant Cleanup

> Cross-wiki operational incident contribution (2026-12-31). Prioritized urgent / `loop-improvement` (`priority: 100`) because unattended `agy >= 1.6.7` Wave-Train Supervisors and headless `agy --print` reviews are stalling across Herdr, Orca, and plain-terminal sessions on affected hosts.

## Observed Problem & Reproduction

1. **AgY `v1.6.7` blocks auto-approval on scopeless tool confirmations even under YOLO mode:**
   - Starting with Antigravity CLI (`agy`) `v1.6.7` (2026-12-31), tool-approval prompts whose scope filter permits no supported persistent scope are no longer auto-approved—even when `toolPermission: "always-proceed"` is set in `~/.gemini/antigravity-cli/settings.json` and `--dangerously-skip-permissions` is passed.
   - Because `~/.gemini/config/hooks.json` is global to every `agy` process on a host/WSL2 distro, **any enabled `PreToolUse` hook returning `{"decision":"ask"}` or `{"decision":"force_ask"}`** (for example, a stale WSL2 Orca `antigravity-hook.sh` when the operator switches to Windows Herdr App spawning WSL2 terminals, since Windows Orca only refreshes WSL2 hooks when Orca itself spawns a WSL2 pane) forces interactive confirmation prompts on every generic/scopeless tool call (`ManageTask`, `UpdateSteps`, `Schedule`).
   - **Live Herdr Core (`hc`) impact:** When an `agy` Supervisor running inside Herdr Core (`hc`) blocks on `Grant requested permission?` (`tool:manage_task` / `tool:schedule` / `tool:update_steps`, footer `⚑ 1 needs you`), `hc get <id> --json` still reports `status.state: "working"` (not `"blocked"`), silently wedging zero-touch Wave-Train loops until manual intervention.
2. **Invalid grant action names in `prepareHostAgy()` (`scripts/readonly-review-env.mjs`):**
   - `prepareHostAgy()` writes `allow: ["read_file(*)", "grep_search(*)", "find_by_name(*)", "list_dir(*)"]` and `deny: ["command(*)", "write_file(*)", "edit_file(*)", "read_url(*)", "mcp(*)"]`.
   - `agy` logs `permission_grant_store.go` warnings ignoring four invalid actions (`edit_file`, `grep_search`, `find_by_name`, `list_dir`) because only `read_file`, `write_file`, `command`, `read_url`, and `mcp` are valid grant actions.
   - Furthermore, `prepareHostAgy()` inherits host `HOME`, so a blocking global `~/.gemini/config/hooks.json` `PreToolUse` hook also executes during headless `agy --print` read-only reviews.

## Goal

1. **Read-only AgY `PreToolUse` hook preflight guardrail (multiplexer-agnostic — Herdr, Orca, and plain terminals):**
   - Add a read-only inspection in `wiki-env-probe-host.mjs` / `wiki-env-probe.mjs` and surface it in `wiki-check.mjs` (`doctor`) and `session-rotation.mjs` (pre-launch readiness diagnostic for zero-touch `agy` rotations) whenever `agy` is installed or targeted.
   - Safely read `~/.gemini/config/hooks.json` (respecting symlink/size/containment guards and treating file contents strictly as untrusted data, never executing hooks) and inspect enabled `PreToolUse` command entries (plus any single local hook script referenced on disk, bounded read) for static `"decision": "ask"` or `"decision": "force_ask"` outputs.
   - Emit a clear, actionable non-secret diagnostic naming the hook key/event (no private absolute paths in tracked output, sanitized summary in reports) warning that `agy >= 1.6.7` will block unattended `--dangerously-skip-permissions` sessions (including inside Herdr Core `hc`, standalone `herdr`, Orca, and plain terminals) on scopeless tools (`ManageTask`, `Schedule`, `UpdateSteps`) and advising the operator to refresh the host/WSL2 hook via its owning multiplexer (e.g. launching a WSL2 pane in updated Orca, or updating the hook to pass-through `{"decision":"allow"}` / empty stdout, or disabling the unused hook).
2. **Fix `prepareHostAgy()` grant list and hook-interaction diagnostics in `scripts/readonly-review-env.mjs`:**
   - Replace the invalid grant entries with valid AgY grant actions (`allow: ["read_file(*)"]`, `deny: ["command(*)", "write_file(*)", "read_url(*)", "mcp(*)"]`), eliminating all `unknown action` warnings in `agy`.
   - Verify and document (plus surface a clear diagnostic if encountered) how `prepareHostAgy()` interacts with host `~/.gemini/config/hooks.json` `PreToolUse` hooks during headless `agy --print` runs without weakening read-only isolation.

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/{wiki-env-probe-host,wiki-env-probe,wiki-check,session-rotation}.mjs` and `skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md` without adding net-new files (`wiki-delivery-sync` stays `<= 60` files, each script stays within byte/line caps), plus `scripts/readonly-review-env.mjs`.
- Add deterministic unit tests in `tests/delivery-operations-env-probe.test.mjs` and `tests/run-readonly-review.test.mjs`.
- Update `openspec/specs/{delivery-wiki-readiness,delivery-wiki-onboarding,worktree-readonly-review}/spec.md` and `wiki-delivery-sync` mechanical companions (`SKILL.md`, `skills/delivery-operations/AGENTS.md`, `docs/{delivery-operations,environment-preparation,claude-reviewer,claude-installation,openspec-workflow}.md`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `scaffold.mjs`, and packaging/documentation tests).

## Hard Invariants

- **Never mutate or patch vendor hook files** (`~/.gemini/config/hooks.json`, `~/.orca/agent-hooks/*`, etc.) automatically from scripts; preflight is strictly read-only and advisory/fail-fast before launch.
- **Multiplexer-agnostic coverage:** The preflight must protect `agy` sessions launched under **Herdr Core (`hc`)**, standalone **Herdr (`herdr`)**, **Orca (`orca`)**, and **plain terminals** equally, because `~/.gemini/config/hooks.json` is global to all `agy` invocations on that host/WSL2 distro.
- **Public-repo & privacy hygiene:** Never leak machine-local paths or raw hook script contents into tracked files or public diagnostics; bound file reads and refuse symlink traversal / oversized reads.
- **Stay within repository caps:** Preserve script line/byte caps, package file counts (`<= 60` in `wiki-delivery-sync`), and OpenSpec spec byte caps; update synchronized docs, tests, and managed `wiki-delivery-sync` runtime companions in the same change.

## Non-Goals

- Automatically editing or disabling user/vendor hooks on disk.
- Replacing the A1 Supervisor Stall Guard (`supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2`) — though A1 may separately consider `agy` screen markers (`Grant requested permission?` / `needs you`) since Herdr Core `hc get` currently reports `status.state: "working"` while an `agy` approval card is open.

## Done Looks Like

- `wiki.mjs env-probe --json`, `wiki.mjs doctor`, and `session-rotation.mjs` preflight detect and report blocking `PreToolUse` (`"decision":"ask"` / `"force_ask"`) hooks in `~/.gemini/config/hooks.json` across Herdr, Orca, and plain terminals (with unit tests covering both inline `hooks.json` fallbacks and referenced local hook scripts, plus clean pass-through hooks returning `{}` / `"allow"` / empty stdout).
- `scripts/readonly-review-env.mjs` emits only valid AgY grant actions with zero `permission_grant_store.go` unknown-action warnings and passing `tests/run-readonly-review.test.mjs`.
- Synchronized specs (`delivery-wiki-readiness`, `delivery-wiki-onboarding`, `worktree-readonly-review`), docs, and full 3-OS verification pass.
