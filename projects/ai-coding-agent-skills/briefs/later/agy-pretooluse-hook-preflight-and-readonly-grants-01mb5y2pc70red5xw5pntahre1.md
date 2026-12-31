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

1. **Read-only AgY auto-approve & `PreToolUse` hook preflight guardrail (multiplexer-agnostic — Herdr, Orca, and plain terminals):**
   - Add a read-only inspection in `wiki-env-probe-host.mjs` / `wiki-env-probe.mjs` and expose a structured, sanitized `agyReadiness` object in `env-probe --json`, actionable warnings in `env-probe --report` and `wiki-check.mjs` (`doctor`), and pre-launch checks in `session-rotation.mjs` whenever `agy` is installed or targeted across **Herdr Core (`hc`)**, standalone **Herdr (`herdr`)**, **Orca (`orca`)**, and **plain terminals**.
   - Safely read `~/.gemini/config/hooks.json`, `~/.gemini/antigravity-cli/settings.json`, and shared `~/.gemini/config/config.json` (bounded reads, symlink/containment guards, treating contents strictly as untrusted data and never executing hooks or leaking private paths/raw rule targets):
     - **`PreToolUse` hooks (`hooks.json`):** Inspect enabled `PreToolUse` command entries (plus any single referenced local hook script, bounded read) for `"decision": "ask"` or `"decision": "force_ask"` outputs that block scopeless tools (`ManageTask`, `UpdateSteps`, `Schedule`) on `agy >= 1.6.7` even under `--dangerously-skip-permissions`.
     - **`toolPermission` blocker (`settings.json`):** Warn if `toolPermission === "strict"`, or if `toolPermission !== "always-proceed"` for non-`--dangerously-skip-permissions` automated runs.
     - **Explicit `permissions.ask` / `permissions.deny` rules (`settings.json` & `config.json`):** Warn when `ask` or `deny` rules override `always-proceed` (**Deny > Ask > Allow**) and could block Supervisor tools (`command`, `write_file`, `read_file`, `mcp`), reporting sanitized rule counts and action types only.
     - **Untrusted workspace root (`trustedWorkspaces` in `settings.json`):** Warn when the resolved wiki root or bound target repo root is uncovered by `trustedWorkspaces`, causing a startup trust modal.
     - **Cross-repo non-workspace access (`allowNonWorkspaceAccess` in `settings.json`):** Warn when `allowNonWorkspaceAccess !== true` for a wiki supervising sibling product repositories (unless `--dangerously-skip-permissions` or explicit `--add-dir` covers them).
   - Emit actionable non-secret remediation guidance (refreshing the host/WSL2 hook via its owning multiplexer, updating pass-through hooks, or fixing `settings.json` / `config.json` readiness settings).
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

- `wiki.mjs env-probe --json` (exposing sanitized `agyReadiness`), `wiki.mjs env-probe --report`, `wiki.mjs doctor`, and `session-rotation.mjs` preflight detect and report blocking `PreToolUse` (`"decision":"ask"` / `"force_ask"`) hooks in `~/.gemini/config/hooks.json` as well as `settings.json` / `config.json` auto-approve blockers (`toolPermission`, `permissions.ask`/`deny`, `trustedWorkspaces`, `allowNonWorkspaceAccess`) across Herdr, Orca, and plain terminals (with deterministic unit tests in `tests/delivery-operations-env-probe.test.mjs` covering each blocker, inline/script `hooks.json` cases, and clean ready states).
- `scripts/readonly-review-env.mjs` emits only valid AgY grant actions with zero `permission_grant_store.go` unknown-action warnings and passing `tests/run-readonly-review.test.mjs`.
- Synchronized specs (`delivery-wiki-readiness`, `delivery-wiki-onboarding`, `worktree-readonly-review`), docs, and full 3-OS verification pass.
