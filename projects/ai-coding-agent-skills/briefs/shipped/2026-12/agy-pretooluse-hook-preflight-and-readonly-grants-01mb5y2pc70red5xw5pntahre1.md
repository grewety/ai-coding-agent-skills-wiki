---
title: "Change Brief — AgY PreToolUse hook preflight, Herdr/Orca stall prevention, and readonly-review grant cleanup"
type: brief
project: ai-coding-agent-skills
slug: agy-pretooluse-hook-preflight-and-readonly-grants
change_id: agy-pretooluse-hook-preflight-and-readonly-grants-01mb5y2pc70red5xw5pntahre1
github_issue: "1280"
track: loop-improvement
priority: 100
urgent: true
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, scripts/AGENTS.md, scripts/readonly-review-env.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-fixture.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations-supervisor-helpers.mjs, tests/delivery-operations-supervisor-runner-recovery.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-fleet-status.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/run-readonly-review.test.mjs, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/delivery-wiki-onboarding/spec.md, openspec/specs/worktree-readonly-review/spec.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-wiki-readiness, delivery-wiki-onboarding, worktree-readonly-review
lane: shipped
status: shipped
stage: pr-open
prs: "1283, 1285"
next_action: "Watch PR #1283 CI and squash-merge on green"
worktree_head: 35153fa67affa860e44c75a27867233810b9c8e8
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 8e13360dc4d3e9e3427f07c88ce0255c4417d5641bc421529a3172e466abaaa4
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 8e13360dc4d3e9e3427f07c88ce0255c4417d5641bc421529a3172e466abaaa4
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 304950dfa4e9bdf0a0f3fbcf2a288d436754ce71
review_gates_required: none
receipt_sha256: none
summary: "Added static AgY PreToolUse/settings readiness preflight, launch enforcement, and fixed readonly-review grants (#1280, PR #1283)"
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
   - **`PreToolUse` hooks (`~/.gemini/config/hooks.json`) closed executable allowlist grammar (absence of `"ask"` NEVER proves safety):**
     - Inspect `~/.gemini/config/hooks.json` (JSON object with `PreToolUse` array/entries) and any referenced local hook script strictly within canonical `$HOME`/`$USERPROFILE` (e.g. `~/.gemini/*`, `~/.orca/agent-hooks/*`), regular files `<= 64 KiB`, `O_NOFOLLOW`/no-ancestor-symlinks, zero shell execution:
     - Classify an entry as **`ready`** ONLY when (a) `enabled === false`, OR (b) BOTH the full `hooks.json` command string AND the full referenced script body match this **closed positive-safe allowlist**:
       - *Whole command invocation:* single executable/interpreter (`sh`, `bash`, `node`, `pwsh`) with a single local canonical-home script path (only optional `~/` or `$HOME` prefix on known non-inline args like `-NoProfile` / `-File`) — **zero** chained operators (`&&`, `||`, `;`, `|`, `&`, `>`, `<`, `$()`, `` ` ``), **zero** inline eval/code flags (`-c`, `-e`, `--eval`, `-Command`, `-EncodedCommand`), and **zero** unknown wrapper/prefix commands.
       - *Whole referenced script body:* strictly whitespace/comment lines plus optional simple `exit 0` / unconditional stdout literal `{"decision":"allow"}` or `{"continue":true}` — **zero** conditional branches, variables, functions, `ask`/`force_ask` tokens, `eval`/`exec`/`source`/dot-sourcing, delegated sub-scripts, encoded payloads, pipes, or network commands anywhere in the script (so an `exit 0` suffix cannot mask unsafe preceding lines).
     - Classify any enabled entry/script returning `"decision":"ask"` or `"decision":"force_ask"` as **`blocked`**.
     - Classify EVERYTHING outside this closed allowlist (compound commands, interpreter inline args, nontrivial prefixes, computed/variable decisions, delegated sub-scripts, unsupported flags, external/symlinked/FIFO/oversized/missing scripts, malformed JSON/hook schemas) fail-closed as **`indeterminate`**.
   - **Settings & Permissions (`~/.gemini/antigravity-cli/settings.json` & `~/.gemini/config/config.json`) — validation BEFORE exemptions:**
     - Absent `~/.gemini/` or absent files default cleanly to **`ready`**.
     - **Validate types/syntax BEFORE mode exemptions:** When present, malformed JSON, wrong types (`toolPermission === null` or non-string), non-array/non-string `permissions.{allow,ask,deny}` entries, or uninterpretable/unsupported permission rules classify fail-closed as **`indeterminate`** (never bypassed by `zeroTouch: true`!).
     - Match permission rules deterministically across exact (`tool(*)`), scoped (`tool(scope)`), and bare wildcard (`*`) forms for Supervisor tools (`command`, `write_file`, `read_file`, `mcp`) under **Deny > Ask > Allow** (overriding `always-proceed`). Unrelated rules (e.g., non-Supervisor custom scopes that do not match) resolve cleanly; supported rules match identically in interactive and `zeroTouch` checks.
     - Valid setting checks: `toolPermission === "strict"` (`tool_permission_strict`), valid non-`"always-proceed"` `toolPermission` (e.g. `"request-review"`, `tool_permission_not_always_proceed`), matching `permissions.ask`/`deny`, explicit `trustedWorkspaces` omitting the wiki root, and `allowNonWorkspaceAccess === false` on sibling-repo wikis.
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
- Isolate ALL existing passive probe/doctor and AgY launch tests from live operator `~/.gemini/` dotfiles via a centralized synthetic `HOME`/`USERPROFILE`/`fs` isolation helper (`loadWiki()` / `run()` in `tests/delivery-operations-fixture.mjs`) AND explicit synthetic `HOME`/`USERPROFILE` isolation in independent subprocess fixtures:
  - Passive callers: `tests/delivery-operations-fixture.mjs` (`doctor` and `envProbe`, lines `590–702`), `tests/delivery-operations-briefs.test.mjs` (`doctor`, lines `1031`, `1362–1385`), `tests/delivery-operations-briefs-intake.test.mjs` (lines `379`, `838`), `tests/delivery-operations-supervisor-runner-recovery.test.mjs` (line `256` via `tests/delivery-operations-supervisor-helpers.mjs` line `84`), `tests/wiki-bootstrap-installers.test.mjs` (`fixture(t)` lines `176–187` invoking `env-probe`/`doctor` at `313`, `321`, `339`), and `tests/documentation.test.mjs` (wiki CLI subprocess `doctor` at lines `1222`, `1274`);
  - Launch callers: `tests/delivery-operations-wave-train.mjs` (in-process `executeRotation` + CLI subprocess at line `608`), `tests/wiki-fleet-status.mjs` (`executeRotation` at lines `386–446`), and `tests/delivery-operations.test.mjs` (`executeRotation` line `583`, `buildAgentLaunchCommand` lines `2095`, `2158`, `2170`, and `session-rotation.mjs rotate` CLI subprocesses at lines `605`, `2150`).
  - Prove explicitly with a synthetic blocking home and access sentinel across ALL passive callers (including `wiki-bootstrap-installers`, `documentation`, `briefs-intake`, and `supervisor-runner-recovery`) and launch callers that unrelated tests cannot inspect live operator dotfiles.
- Add deterministic negative/positive offline tests (verifying unchanged host files, zero hook execution, zero operator-dotfile reads, and zero raw path/rule leakage):
  - **Shared hook allowlist & dual-home fixtures** (covered separately in `tests/delivery-operations-env-probe.test.mjs` AND `tests/run-readonly-review.test.mjs`): `ready`/`absent`/disabled hooks, closed-allowlist harmless static hooks vs literal `ask`/`force_ask`, compound commands, interpreter inline/encoded args, nontrivial prefixes, computed decisions, delegated sub-scripts, malformed `hooks.json`, distinct Windows `HOME` vs `USERPROFILE` with combined findings across both homes, plus valid grant arrays / preserved sandbox & plan-mode args / sanitized errors in `tests/run-readonly-review.test.mjs`.
  - **Wiki-only settings, readiness & rotation matrix** (in `tests/delivery-operations-env-probe.test.mjs` and rotation suites, NOT required on `run-readonly-review.test.mjs` whose `prepareHostAgy()` only checks `hooks.json` and emits scratch `request-review` settings): `skipped` when `agy` missing, malformed `settings.json`/`config.json`, invalid types (`toolPermission: null`, malformed `permissions.ask`), conflicting/scoped/wildcard permission rules, `request-review` interactive-only blocker (`zeroTouchReady: true`, `interactiveReady: false`, aggregate `blocked`, `doctor` `warn`), mixed `interactive-blocked` + `zeroTouch-indeterminate`, `trustedWorkspaces`/`allowNonWorkspaceAccess`, `doctor` `warn`/`skip`, and parity across report/`doctor`/launch prep.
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
