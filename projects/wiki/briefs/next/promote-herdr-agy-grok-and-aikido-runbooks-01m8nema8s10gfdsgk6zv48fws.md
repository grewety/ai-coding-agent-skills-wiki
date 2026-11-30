---
title: Change Brief — Promote Herdr Single-Quote Grants, AGY+Grok Pairing, Detached Review Clones & Pre-PR Aikido Checks into Runbooks
type: brief
project: wiki
slug: promote-herdr-agy-grok-and-aikido-runbooks
change_id: promote-herdr-agy-grok-and-aikido-runbooks-01m8nema8s10gfdsgk6zv48fws
github_issue: null
lane: next
status: brief
scope_paths: runbooks/pitfalls.md, runbooks/adapters, runbooks/supervisor-dispatch.md
updated: 2026-11-30
---

# Change Brief: Promote Herdr Single-Quote Grants, AGY+Grok Pairing, Detached Review Clones & Pre-PR Aikido Checks into Runbooks

## Goal

Fold four empirically proven supervision lessons from [[delivery-preflight-codex-qualification-and-closeout-hardening-01m8khys05r8g50b0zxz31zqbd]] (`#104`) and [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]] (`#107`) into `runbooks/pitfalls.md`, `runbooks/supervisor-dispatch.md`, and `runbooks/adapters/` so fresh Supervisor sessions avoid shell `$10` parameter-expansion pauses, configure cross-family `agy` Driver + `grok` Reviewer pairings cleanly, enforce detached `/tmp` reviewer workspaces up front, and run local `aikido` SAST scans against real `.git` directories rather than linked worktree `.git` files.

## Origin

Consolidates and promotes:
- [[single-quote-herdr-prompt-grants-01m8nd8p2ty9wer7kngq1hdqtb]] (`$10` in double-quoted `herdr agent prompt` expanded `$1` -> `""`, displaying `<=0/4 pkts` to Codex Auto-review).
- [[direct-cli-review-workspace-separation-01m8m2gavdp5g8bqa9hn5m5zwx]] (`worker.identity.workspace` must point to a detached verification clone separate from `$WT` before `--prepare`).
- Live `#107` findings on `aikido_scan_paths` (`opengrep` `git ls-files` fails inside linked Git worktrees whose `.git` file points outside `root`) and `grok` `receipt-only` ledger sizing (`costControl: "external-bound-required"` retains `maxBudgetUsd × packets`, so `$1.00`/pkt host configs fit 3× more packets under `$30.00` caps than `$2.50`/pkt configs).

## Scope

1. **Promote Two Observations into `runbooks/pitfalls.md` & Archive Observations:**
   - Single-quote all `herdr agent prompt` / `herdr pane send-text` 1-line triggers (`'...'`) and write currency caps as `10 USD` / `75 USD` (never `$10` inside double quotes).
   - Always bind `worker.identity.workspace` in `review-candidate.mjs` requests to a detached verification clone outside `$REPO_ROOT` and `$WT` before `--prepare`.
2. **Add `agy` Driver CLI Guidance to `runbooks/adapters/antigravity.md` & Grok Reviewer Sizing (`runbooks/adapters/README.md`, `herdr.md`):**
   - Extend `runbooks/adapters/antigravity.md` (currently Supervisor-only) with Driver CLI flags (`agy --mode auto --add-dir ... -i`), monitoring via `driver-handover.json` + Supervisor `180–360s` `schedule` timeout floor (not `herdr agent wait`, since `agy` background tasks outlive prompt `idle`), and pairing `agy` (`google`) with `grok` (`xai`, `proofLevel: "receipt-only"`, `packetConcurrency: 3`, `maxBudgetUsd: 1.0`) for full provider independence within the `$30.00` automatic cap.
3. **Pre-PR Local Aikido SAST Worktree Note (`runbooks/supervisor-dispatch.md`):**
   - Document running local `aikido_scan_paths` against a standalone `.git` directory checkout (not a linked worktree `.git` pointer file where `opengrep` `git ls-files` exits `2`) before opening a PR when touching file/process helpers.

## Hard Invariants

- Never commit machine-local paths, usernames, or host secrets (`node scripts/wiki-check.mjs` must pass).
- Keep `pitfalls.md` concise (one rule per numbered entry).

## Non-Goals

- Editing target product repository runtime scripts (covered in [[autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c]]).

## Done Looks Like

- `runbooks/pitfalls.md`, `runbooks/adapters/antigravity.md`, `runbooks/adapters/herdr.md`, `runbooks/adapters/codex.md`, and `runbooks/supervisor-dispatch.md` reflect all 4 rules cleanly, the 2 promoted observation briefs are shipped via `brief-ship`, and `node scripts/wiki-check.mjs` passes.
