---
title: Change Brief — Windows Herdr Core Multiplexer Support for Implementer Runtime
type: brief
project: ai-coding-agent-skills
slug: windows-herdr-implementer-runtime-multiplexing
change_id: windows-herdr-implementer-runtime-multiplexing-01m939hvt215m4r9vv7nvxkceq
github_issue: 229
prs: none
lane: shipped
status: shipped
stage: proposing
worktree_head: e3fbe52
next_action: Wave 5A dispatched in parallel with Wave 5B (#230) on Orca; Phase 1 proposal, frozen plan, and claude-opus-5-5 charter review in flight
priority: 8
depends_on: legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9, windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0, pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/software-development/openspec-delivery, skills/autonomous-ai-agents/AGENTS.md, skills/software-development/AGENTS.md, docs/worker-runtime.md, docs/delivery-operations.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/herdr-pane-state.test.mjs, tests/herdr-lifecycle-watch.test.mjs, tests/implementer-runtime.test.mjs, tests/documentation.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: openspec-integration
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: bc1ffcc
receipt_sha256: none
summary: "Shipped Windows Herdr Core Multiplexer Support for Implementer Runtime (#229) via PR #234 (a4259e9) and Archive PR #235 (bc1ffcc); passed full 3-OS CI + Aikido."
---

# Change Brief: Windows Herdr Core Multiplexer Support for Implementer Runtime

## Goal

Extend `autonomous-implementation-review` and `openspec-delivery` on native Windows (`win32` + PowerShell `pwsh`) so **Herdr Core (`hc.exe 0.1.23+`)** can be selected as a first-class regular terminal multiplexer for exclusive **implementer** execution (not only as an interactive fallback or Supervisor-level test harness), while preserving fail-closed session identity, non-argv prompt custody, zero nested worker multiplexers, and Hermes 50-file package limits.

## Context & Relationship to Wave 3 Changes

- **Builds on** [[windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0]] (`#217`), which defines the dual-profile (`regular` Driver/implementer multiplexer + `test` strict-isolation) Windows Herdr Core (`hc.exe`) contract and live multi-agent qualification inside `release-train-supervisor` and `openspec/specs/release-train-supervision`.
- **Builds on** [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]] (`#216`), which completes native Windows portability across `openspec-delivery` and `autonomous-implementation-review`.
- **Why separate from `#217`:** Keeping `autonomous-implementation-review` and `openspec-delivery` untouched in `#217` allowed Wave 3 to execute `#216` and `#217` in parallel with zero file overlap.

## Scope

1. **Qualify Windows Herdr Core (`hc.exe 0.1.23+`) agent lifecycle inspection (`herdr-pane-state.mjs` & `herdr_lifecycle_watch.mjs`):**
   - Graduate `coreInspection()` beyond `reason: "core-agent-lifecycle-unqualified"` for live-qualified Windows Herdr Core agents (`codex --no-daemon`, `claude`, `agy`, `hermes`) while keeping fail-closed identity verification (`coreId`, `coreVersion`, `address`, `created_ms`, `pid`, `dev:ino` directory identity).
2. **Optional regular Windows Herdr Core multiplexer transport for implementer workers (`terminal-adapters.mjs`, `implementer-runtime.mjs`, `implementer-supervisor.mjs`, `run-implementer.mjs`):**
   - Distinguish between **prohibited nested worker-created multiplexers** (`prohibitMultiplexers: true` — an implementer must never spawn its own `tmux`/`screen`/`zellij`/`orca`) and an **operator-selected outer Windows Herdr Core (`hc.exe`) multiplexer** hosting the implementer terminal cleanly in a dedicated non-focus-hijacking `hc` terminal (`hc run --bg --name ... --cwd <worktree> --no-notify`).
   - Preserve non-argv prompt delivery (stdin or owner-private request file — never interpolating prompt payloads into `argv`), worktree allowlist verification, exact-head artifact handoff, bounded timeout + guaranteed owned-terminal cleanup (`hc kill` + `hc rm`), and zero auto-fallback to bare shells or Orca.
3. **Byte-identical packaging & tests:**
   - Keep shared scripts between `openspec-delivery` and `autonomous-implementation-review` byte-identical, keep `autonomous-implementation-review <= 50` files (currently `50/50`, so extend existing scripts rather than adding files), and add offline unit tests + bounded native Windows live implementer pilot evidence.

## Hard Invariants

- **Fail-closed custody & identity:** Retain `coreId`, `coreVersion`, `address`, `created_ms`, `pid`, and `dev:ino` checks before/after every read or prompt delivery; never weaken `privatePath()` or symlink/junction refusal; never call `hc server stop`/`restart`.
- **No nested multiplexers or reviewer writes:** Implementers hosted inside an operator-selected Herdr Core terminal remain prohibited from spawning nested multiplexers or subagents; independent Direct-CLI reviewers remain strictly read-only and separate from the implementer's session.
- **50-file Hermes cap & `openspec-integration/spec.md` <= 45,000 bytes:** Keep `autonomous-implementation-review` at `<= 50` files and `openspec-delivery <= 50` files with `addedFindings: 0` under Hermes `skills-guard`.

## Non-Goals

- Replacing the default native direct-process (`terminal-first`) implementer runtime on Linux/macOS or forcing Herdr when the operator did not explicitly select it.
- Patching upstream Herdr Core binaries or Windows ConPTY internals.

## Done Looks Like

- Operators on native Windows can explicitly select Herdr Core (`hc.exe 0.1.23+`) as a regular multiplexer for exclusive implementer runs in `autonomous-implementation-review` / `openspec-delivery`, verified by offline cross-OS tests and a bounded live Windows implementer pilot.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass with zero new security findings and package file counts intact.
