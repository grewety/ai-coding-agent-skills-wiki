---
title: "Change Brief — Add POSIX Linux/macOS Herdr Core (hc) session inspection and implementer transport"
type: brief
project: ai-coding-agent-skills
slug: posix-herdr-core-session-support
change_id: posix-herdr-core-session-support-01map3nrprjes7vycr18jc0jvq
github_issue: "999"
lane: shipped
status: shipped
stage: pr-checks
prs: "1000, 1002"
track: capability
priority: 80
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/herdr-pane-state.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/herdr_lifecycle_watch.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-supervisor.py, skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md, tests/herdr-pane-state.test.mjs, tests/herdr-lifecycle-watch.test.mjs, tests/implementer-runtime.test.mjs
scope_specs: openspec-integration
next_action: "Waiting for PR #1001 merge, then rebase PR #1000 onto origin/main, verify CI, and squash-merge"
worktree_head: 77b7717b
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: d1530d212fdb15ec9b2a2d02cb5bc2f55df93e63
receipt_sha256: none
summary: "Add POSIX Linux/macOS Herdr Core (hc >=0.1.23) inspection and qualified Linux Codex transport (0.38.27)"
---

# Change Brief: Add POSIX Linux/macOS Herdr Core (`hc`) session inspection and implementer transport

## Goal

Enable `autonomous-implementation-review` and `openspec-delivery` on POSIX hosts (Linux/WSL2 and macOS) running **Herdr Core (`hc >=0.1.23`, Unix domain socket `HC_TERMINAL_SOCKET`)** to inspect, supervise, and optionally launch isolated worker sessions inside `herdr-core` without requiring the legacy standalone `herdr` daemon or weakening session-identity and non-multiplexer invariants.

## Observed Obstacles (`autonomous-implementation-review` `0.38.26` on Linux `hc 0.1.23`)

When running on a Linux/WSL2 host attached to `herdr-core` (`HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET=<run-dir>/herdr-core/default.sock`, `hc 0.1.23`) with the legacy standalone `herdr` `0.9.5` server stopped:

- Running `node scripts/herdr_lifecycle_watch.mjs --inspect --adapter core --pane <addr> --workspace "$PWD"` exits `1` with `Select an explicitly supported Herdr adapter for this host`.
- Root causes verified in the packaged scripts:
  1. **`herdr-pane-state.mjs` (`inspectPane`):** explicitly rejects `adapter === "core" && platform !== "win32"`.
  2. **`herdr-pane-state.mjs` (`coreInspection` & `verifyExclusiveCoreTerminal`):** hardcode `qualifiedWindowsPath(...)` for both `options.workspace` and `row.cwd`, rejecting POSIX paths.
  3. **`herdr-pane-state.mjs` (`inspectPane` / `resolveWindowsHerdr`):** hardcodes `"herdr"` for non-Windows hosts; there is no POSIX `resolveHerdr(adapter, env)` handling `hc` on `PATH` and Unix domain `HC_TERMINAL_SOCKET` (only `.exe` / `PATHEXT` / Windows named pipes).
  4. **`herdr-pane-state.mjs` (`coreInspection`):** enforces exact equality against `qualifiedCoreVersion = "0.1.23"` instead of validating a qualified version range (unlike `bindWindowsCore`).
  5. **`herdr_lifecycle_watch.mjs` (`watch` & `parseWatch`):** unconditionally throws for `adapter === "core"` on every OS (`Windows/Core agent lifecycle watching is unqualified`).
  6. **`implementer-supervisor.mjs` (`coreEnvironment` & `bindWindowsCore`):** strictly requires `platform === "win32"`, `SystemRoot`, `LOCALAPPDATA`, `powershell.exe`, `hc.exe`, `python.exe`, `sandboxBackend === "elevated"`, and `client === "codex"`.

*(Note: Direct-CLI workers bypassing Herdr remain unaffected since `herdr-pane-dispatch` is retired; this obstacle blocks Herdr Core inspection, fallback interaction views, and optional outer `hc` implementer hosting on POSIX hosts.)*

## Scope

Extend existing scripts (current package counts: `autonomous-implementation-review` at `44/50` files, `openspec-delivery` at `45/50` files—avoid adding unnecessary files):

1. **POSIX Herdr Core resolver and inspection (`scripts/herdr-pane-state.mjs`):**
   - Generalize path validation to platform-appropriate absolute paths (`qualifiedWindowsPath` on `win32`, `path.posix.isAbsolute` with no NUL/relative segments on POSIX).
   - Add POSIX `resolveHerdr(adapter, env)` discovering `hc` (for `core`) or `herdr` (for `standalone`) on `PATH`, validating Unix domain `HC_TERMINAL_SOCKET` when present, and failing closed on ambiguous attachments (`HERDR_ENV=1` combined with `HC_*` hints).
   - Lift the `adapter === "core" && platform !== "win32"` rejection for qualified POSIX hosts and validate Core client/server versions against the explicit qualified range (`>=0.1.23`) rather than a single hardcoded equality pin.
   - Preserve exact before/after readback checks (`coreId`, `version`, `address`, `created_ms`, `pid`, `holder.instance`, and `dev:ino` directory identity).
2. **POSIX Core inspection & lifecycle watch path (`scripts/herdr_lifecycle_watch.mjs`):**
   - Enable read-only `--inspect --adapter core` on POSIX and define a bounded, separately qualified lifecycle-watch seam for Core (continuing to fail closed with explicit `unqualified` status for unqualified OS/agent combinations).
3. **POSIX Core exclusive implementer binding (`scripts/implementer-supervisor.mjs` & `scripts/implementer-supervisor.py`):**
   - Add a POSIX Core binding/launch path (`hc` + `python3` + POSIX `dev:ino` + Unix socket custody, without `powershell.exe`, `SystemRoot`, or `LOCALAPPDATA` assumptions) for independently qualified workers.
   - Keep `bindWindowsCore` and existing Windows invariants intact without regression.
4. **Docs & tests:**
   - Update `references/terminal-adapters.md` with POSIX Core prerequisites, socket-ambiguity rules, and qualification status.
   - Add offline cross-OS tests covering POSIX `hc` resolution, ambiguous `HERDR_ENV` + `HC_*` refusal, POSIX `cwd` acceptance, Windows-vs-POSIX path separation, version-range checks, and identity-drift rejection, plus a bounded live Linux `hc 0.1.23` qualification pilot.

## Hard Invariants

- Never auto-fallback between `core`, standalone `herdr`, and bare shells.
- Never invoke `hc server stop` or `hc server restart`.
- Preserve `privatePath()` / symlink refusal, non-argv prompt custody, zero nested worker multiplexers (`prohibitMultiplexers: true`), and read-only independent review separation.
- Keep `autonomous-implementation-review` and `openspec-delivery` at `<= 50` files each, with shared scripts byte-identical if touched.

## Non-Goals

- Changing default direct-CLI (`native-cli`) worker execution when the operator does not explicitly select `herdr-core`.
- Patching upstream `herdr-core` binaries or changing Windows ConPTY behavior.
- Re-introducing retired `herdr-pane-dispatch` role routing.

## Done Looks Like

- On a POSIX host running `herdr-core` (`hc >=0.1.23`), `herdr_lifecycle_watch.mjs --inspect --adapter core` succeeds with full identity binding, and a qualified POSIX Core worker can be launched/supervised cleanly without requiring the legacy standalone `herdr` daemon.
- Windows Core and standalone Herdr behavior remain intact.
- `npm test`, `npm run build`, `openspec validate --all --strict`, and `npm run validate:openspec -- --require-issue` pass with full regression coverage.
