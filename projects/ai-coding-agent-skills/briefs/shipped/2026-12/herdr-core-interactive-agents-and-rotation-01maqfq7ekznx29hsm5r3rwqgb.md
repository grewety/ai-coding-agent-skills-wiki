---
title: Change Brief — Support interactive Herdr Core (hc) agent launches and session rotation
type: brief
project: ai-coding-agent-skills
slug: herdr-core-interactive-agents-and-rotation
change_id: herdr-core-interactive-agents-and-rotation-01maqfq7ekznx29hsm5r3rwqgb
github_issue: "1039"
lane: shipped
status: shipped
stage: finish-ready
priority: 15
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/scripts/herdr-windows-run.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations.test.mjs
prs: "1040, 1041"
next_action: "Awaiting Decision Card A finish publication authority for issue 1039 (93f5cac0 verified with 0 Opus 5.6 R2 findings and 0 SAST findings)"
worktree_head: 93f5cac0fae05db1f77ac5fbf7760f6cda388af8
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 2ae81f77b61ddc20307a81f7fdec822061119aeb
review_gates_required: none
receipt_sha256: none
summary: "Support interactive Herdr Core (hc) agent launches, space routing, successor proof, and 60s/project rotation readiness budgets (wiki-delivery-sync 1.38.0, release-train-supervisor 1.29.0)"
---

# Change Brief: Support interactive Herdr Core (hc) agent launches and session rotation

## Goal

Ensure both **Driver launches** and **wave-boundary / context-limit Supervisor session rotation** on **Herdr Core (`hc 0.1.23+`)** open live, watchable, steerable interactive agent terminals that render their TUI directly in the Herdr PTY, register under the Herdr/Ovis **`agents`** sidebar, and **join the caller's current Herdr/Ovis space** via `herdr.space` labels (never blank or ungrouped `Other terminals` / `hc-other` tabs, and never failing against a non-running standalone `herdr` socket).

## Verified Findings

Observed live on Linux/WSL with Herdr Core (`hc 0.1.23`, `$HC_TERMINAL_SOCKET` active) and standalone `herdr 0.9.5` installed without a standalone daemon:

1. **Blank `Other terminals` tabs and missing `agents` sidebar entries for Drivers:**
   - Launching a Driver via `hc run --bg --no-parent --no-notify -- bash <script>` where `<script>` runs non-interactive `codex exec ... > driver.log 2>&1` causes two simultaneous UX failures:
     - Redirecting stdout/stderr to a log file writes **zero bytes to the Herdr PTY**, so opening the tab shows a completely blank screen.
     - Wrapping a one-shot `codex exec` inside `bash` makes `hc ls --json` report `"agent": "bash"` with `"status": null` (and `○` instead of `●`), so Herdr/Ovis classifies the terminal under `Other terminals` instead of the `agents` list and cannot display agent liveness (`working`/`done`).
   - `hc --skill` explicitly specifies:
     - Run agents **interactively** (never one-shot print/exec mode) so they remain watchable, steerable, and available for another turn.
     - Launch the agent binary directly as the foreground program (with `--no-daemon` for Codex) and pass the initial task/short pointer directly in `hc run`, checking `first_message.sent` via `hc get <t> --json`.
2. **`session-rotation.mjs` fails on Herdr Core (`hc`) hosts:**
   - `skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs` accepts `--adapter orca|herdr`, and its `herdr` branch hardcodes legacy standalone `herdr` subcommands (`herdr pane split`, `herdr pane send-text`, `herdr pane send-keys`, `herdr pane read`, `herdr pane list`, `herdr pane close`).
   - On Herdr Core hosts where standalone `herdr` is not running (`server_not_running` on `herdr.sock`), `--adapter herdr` fails outright rather than using `hc`.
   - Furthermore, Herdr Core child terminals terminate when their parent ends unless started with `--outlive-parent` (`hc run --bg --outlive-parent`), which is essential for Supervisor rotation so retiring the predecessor does not kill the successor.
3. **Newly spawned `hc` agents drop out of the caller's current space into `Other terminals` (`hc-other`):**
   - `hc run` does not automatically inherit terminal labels from the caller (`$HC_TERMINAL_ID`). Launching a Driver or rotated Supervisor with `hc run --bg ...` without space labels creates a terminal with `labels: {}`.
   - Both Herdr Desktop (`herdr-app`) and Ovis group terminals into spaces/workspaces using the terminal's `herdr.space` label (with `herdr.tab` identifying individual tabs and optional `ovis.workspace` carrying renamed workspace names). Any terminal missing `herdr.space` lands outside the active space in `Other terminals` (`hc-other`), forcing the operator to hunt across spaces to inspect Drivers or rotated Supervisors.

## Scope

### 1. First-class Herdr Core (`hc`) rotation in `session-rotation.mjs`
- Add explicit `--adapter herdr-core` (and document/handle unambiguous runtime selection when `hc` is active vs standalone `herdr`, failing closed on ambiguity).
- **Align `wave-plan` subprocess timeout & safe `ETIMEDOUT` diagnostics (Wave 1 Opus R1 / Neon R1 finding `F1`):** Raise the `wave-plan` / `READINESS_LINT_TIMEOUT_MS` outer timeout across all three `wave-plan` calls in `executeRotation` from `30_000 ms` so it covers the `4 × 15s = 60s` sequential OpenSpec readiness budget per selected project plus overhead; and fix line 166 (`res.stderr ?? res.error?.message`) so an empty `stderr` string on timeout formats a safe `ETIMEDOUT` diagnostic naming the subcommand and effective `timeoutMs` without leaking raw `spawnSync` executable paths.
- Resolve the caller's current space before launch (via explicit `--space <id>` or by reading `labels["herdr.space"]` — and optional `labels["ovis.workspace"]` — from `hc get "$HC_TERMINAL_ID" --json` when `$HC_TERMINAL_ID` is set). Pass `--label "herdr.space=<space_id>"` (and `--label "ovis.workspace=<name>"` if present) on `hc run`, opening a fresh tab in that space without ever copying the caller's `herdr.tab` or `herdr.seen`. Omit space labels cleanly when no current space is resolved and no `--space` override is given.
- Launch the successor directly as an interactive agent process without any `bash` wrapper or output redirection, passing `--outlive-parent` so retiring the predecessor never terminates the successor:
  - Example (`agy`): `hc run --bg --outlive-parent --name <unique-title> --cwd <wikiRoot> [--label herdr.space=<space_id>] --json -- agy [--dangerously-skip-permissions] -i <pointer>`
  - Example (`codex`): `hc run --bg --outlive-parent --name <unique-title> --cwd <wikiRoot> [--label herdr.space=<space_id>] --json -- codex --no-daemon ... <pointer>`
  - Example (`claude`): `hc run --bg --outlive-parent --name <unique-title> --cwd <wikiRoot> [--label herdr.space=<space_id>] --json -- claude ... <pointer>`
- Verify live startup, interactive registration, and space membership before returning `safeToRetirePredecessor: true`:
  - Poll `hc get <handle> --json` and require `state === "live"`, recognized non-shell `agent` (not `bash`/`zsh`/`sh`/`pwsh`), `first_message.sent !== false`, matching `labels["herdr.space"] === <space_id>` whenever a target space was resolved, and live active-turn evidence (`status === "working"` or matching `hc read <handle>` output).
  - Never retire the predecessor if the successor terminal is blank, shell-only, missing its expected `herdr.space` label, or failed `first_message.sent`.
- Close verified stale predecessor Supervisor terminals via `hc ls --json` / `hc get <id> --json`, matching exact `wikiRoot`, Supervisor naming/labels, and (when known) the current `herdr.space`, using `hc kill <old>` / `hc rm <old>` while preserving active Driver terminals, unrelated operator shells, terminals in other spaces, and the newly verified successor.

### 2. Interactive-first, space-aware Herdr Core Driver guidance (`references/herdr.md` and `herdr-windows-run.mjs`)
- Update `skills/delivery-operations/release-train-supervisor/references/herdr.md` to explicitly distinguish **Herdr Core (`hc`)** from legacy standalone `herdr` on both POSIX and Windows:
  - Require direct interactive foreground agent launches (`codex --no-daemon -c tui.notifications=false ... "<short-brief-pointer>"`, `claude`, `agy`) instead of `bash`-wrapped `codex exec > log 2>&1`, so Drivers render live TUIs, appear in Herdr/Ovis `agents`, and remain inspectable and steerable.
  - Require joining newly spawned `hc` agents to the caller's current space: inspect `hc get "$HC_TERMINAL_ID" --json` for `labels["herdr.space"]` (and optional `labels["ovis.workspace"]`), pass `--label "herdr.space=<space_id>"` (never copying `herdr.tab` or `herdr.seen`) on `hc run`, and confirm `labels["herdr.space"]` on post-launch readback so Drivers open inside the current space rather than `Other terminals`.
  - Keep `plain` / non-interactive exec routes restricted strictly to headless read-only reviewers or bounded diagnostic probes where interactive inspection is not desired—never silently redirecting a watchable Driver PTY to a file.
  - Document `hc get <t> --json` (`agent`, `status`, `first_message.sent`, `labels["herdr.space"]`) and `hc wait` / `hc read` verification rules, plus `--outlive-parent` for Supervisor rotation.
- Update `herdr-windows-run.mjs` so `hc run` launches inherit the caller's `herdr.space` (and optional `ovis.workspace`, without copying `herdr.tab`/`herdr.seen`) when resolved from `$HC_TERMINAL_ID` or an explicit space override, and align interactive `regular` profile checks/docs with `first_message.sent`, `labels["herdr.space"]`, and live non-shell `agent` verification where applicable.

### 3. Tests
- Add unit tests in `tests/delivery-operations-wave-train.mjs` and `tests/delivery-operations.test.mjs` covering:
  - `session-rotation.mjs` with `--adapter herdr-core` (argv construction with `--outlive-parent`, current-space inheritance via `--label herdr.space=<id>` and optional `ovis.workspace` without copying `herdr.tab`/`herdr.seen`, explicit `--space` override, clean omission when no space exists, direct interactive agent launch, `hc get --json` startup verification failing closed when `agent: "bash"`, `first_message.sent: false`, or `herdr.space` mismatches, and space-scoped stale predecessor cleanup via `hc ls --json` / `hc kill` / `hc rm`).
  - `session-rotation.mjs` `wave-plan` runner `timeoutMs` budget (covering `>= 60s` per project) and safe `ETIMEDOUT` fallback when `stderr` is empty (`""`) without leaking executable paths.
  - `herdr-windows-run.mjs` inheriting `herdr.space` (without copying `herdr.tab`/`herdr.seen`) on `hc run` launches and handling callers outside a space cleanly.
  - Existing `--adapter orca` and standalone `--adapter herdr` behavior preserved without regression.

## Hard Invariants

- Never wrap interactive Supervisor rotation or interactive Herdr Core Drivers in a shell command that redirects stdout/stderr away from the PTY.
- Always join newly spawned `hc` agents (Drivers and rotated Supervisors) to the caller's resolved `herdr.space` (or explicit `--space` override) via `--label herdr.space=<id>`, never copy the caller's `herdr.tab` or `herdr.seen`, and never invent a synthetic `herdr.space` when no space is active.
- Never retire the predecessor Supervisor unless `hc get <successor> --json` proves `state === "live"`, non-shell `agent`, `first_message.sent !== false`, matching `labels["herdr.space"]` (when a space was resolved), and active turn startup, and `--outlive-parent` was passed at launch.
- Never launch with `--resume`, `--continue`, `/compact`, or hidden `ConversationService` background rotation.
- Preserve existing standalone `herdr` (`0.9.5`) and `orca` adapter behavior and all Windows/Linux fail-closed guards.
- Keep zero machine-local paths, usernames, or private host configs in tracked files.

## Non-Goals

- Modifying Herdr Core (`hc`), Herdr.app, or Ovis Desktop binaries themselves (this brief fixes how our skills, `herdr-windows-run.mjs`, and `session-rotation.mjs` invoke `hc` and apply the documented `herdr.space` label contract).
- Removing standalone `herdr` or `orca` adapter support.

## Done Looks Like

- Rotating a Supervisor via `session-rotation.mjs rotate --adapter herdr-core --agent agy ...` opens a fresh 0%-context interactive `agy` TUI directly in Herdr Core with `--outlive-parent`, joined to the caller's current Herdr/Ovis space (`labels["herdr.space"]`), visibly streaming its active turn, listed under `agents` (not an empty or ungrouped `Other terminals` tab), and cleanly retiring stale predecessor panes only after startup verification succeeds.
- Launching a `codex` Driver on Herdr Core via the updated `herdr.md` playbook or `herdr-windows-run.mjs` runs interactive `codex --no-daemon -c tui.notifications=false` directly in the PTY inside the caller's current Herdr/Ovis space (no blank screen, not stranded in `Other terminals` / `hc-other`, listed under `agents` with live status).
- All targeted unit tests, `npm run check:candidate`, and `npm run build` pass cleanly.
