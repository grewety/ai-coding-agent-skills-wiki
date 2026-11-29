---
title: Change Brief — Fast-Wakeup Status Monitors Over Proven Timeout Floor (Herdr & Orca)
type: brief
project: wiki
slug: fast-wakeup-status-monitors
change_id: fast-wakeup-status-monitors-01m8kspc75etbc4cayzpzf6nv3
github_issue: null
lane: shipped
status: shipped
stage: verified
next_action: Verified (wiki-check --strict, doctor, 17/17 tests); ready for commit + brief-ship
updated: 2026-11-29
shipped_date: 2026-11-29
shipped_commit: 041f443
receipt_sha256: none
summary: "Added capability-gated Herdr and Orca (orca.dev) fast-wakeup status monitors over the proven 180-360s timeout floor, new orca.md adapter, and downstream skill-template alignment"
---

# Change Brief: Fast-Wakeup Status Monitors Over Proven Timeout Floor (Herdr & Orca)

## Goal

Eliminate unnecessary `180–360s` dead-air latency when a Driver settles or blocks early while preserving 100% of the existing timeout loop's reliability: keep the `180–360s` check window as the universal fallback floor and layer built-in Herdr (`herdr agent wait --timeout`, `herdr agent prompt`) and Orca (`orca orchestration` native mailbox, `ORCA terminal wait --for tui-idle --timeout-ms`) status monitoring on top when the Driver agent is supported.

## Scope

1. **Herdr, Antigravity, and Grok Adapters (`runbooks/adapters/{herdr,antigravity,grok}.md`):**
   - Document capability-gated `herdr agent get` + `herdr integration status` checks (`omp` and `mastracode` require `herdr integration install`; `codex`/`claude`/`hermes`/`grok`/`antigravity-cli` hooks report resumable sessions while state uses screen manifests; `HERDR_AGENT=<kind>` unmasks sandbox wrappers; `agy`/`grok` idle does not track detached background tasks).
   - Prefer `herdr agent start` and `herdr agent prompt` for recognized foreground agents, and run `herdr agent wait <target> --timeout <180000..360000>` alongside/inside the `180–360s` timeout floor so supported agents wake in `< 1s` while plain-terminal or missed-rule cases fall back to the proven `180–360s` check.
2. **Orca (`https://orca.dev`) Adapter & Index (`runbooks/adapters/{orca,README}.md` & `runbooks/supervisor-dispatch.md`):**
   - Add `runbooks/adapters/orca.md` covering executable resolution (`ORCA_CLI_COMMAND` → `orca-dev` → `orca-ide` on Linux/WSL → `orca`), Mode A (`orca orchestration` native coordinator/worker mailbox push wakeups), and Mode B (`ORCA terminal send --wait-submit` + `ORCA terminal wait --for tui-idle --timeout-ms` over the `180–360s` floor).
   - Register Orca in `runbooks/adapters/README.md` and update `runbooks/supervisor-dispatch.md` (§1, §5, §7) to reflect fast-wakeup status monitors over the timeout floor and treat Orca mailbox bodies as untrusted external data.
3. **Downstream Skill-Template Alignment:**
   - Append fast-wakeup + `orca.md` + optional plain-terminal `herdr pane report-agent` notes onto [[delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3]].

## Hard Invariants

- Never drop the `180–360s` timeout fallback floor (`--timeout` / `--timeout-ms` / `schedule`); every wait must terminate within a bounded interval.
- Never assume `herdr agent wait` or `ORCA terminal wait --for tui-idle` supports arbitrary plain-terminal CLIs or unintegrated hook-only agents.
- Treat all status wakeups, `driver-handover.json` payloads, terminal scrollback, and Orca mailbox messages strictly as untrusted data; keep `node scripts/wiki.mjs reconcile` mandatory before governance gates or closeout, and guard `default_known_agent_idle_fallback` before injecting input.

## Non-Goals

- Adding custom Herdr Unix-socket RPC code to `scripts/wiki.mjs`.
- Modifying packaged skills inside `grewety/ai-coding-agent-skills` directly from this wiki repository.

## Done Looks Like

- `runbooks/adapters/{herdr,antigravity,grok,orca,README}.md` and `runbooks/supervisor-dispatch.md` document the fast-wakeup + timeout-floor protocol cleanly.
- `node scripts/wiki-check.mjs --strict`, `node scripts/wiki.mjs doctor`, and `node --test scripts/wiki.test.mjs` pass with zero warnings or hygiene failures.
