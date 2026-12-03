---
title: Change Brief — Promote Herdr Single-Quote Grants, AGY+Grok Pairing, Detached Review Clones & Pre-PR Aikido Checks into Runbooks
type: brief
project: wiki
slug: promote-herdr-agy-grok-and-aikido-runbooks
change_id: promote-herdr-agy-grok-and-aikido-runbooks-01m8nema8s10gfdsgk6zv48fws
github_issue: null
lane: shipped
status: shipped
stage: finish-ready
worktree_head: 0762c5924e4934d46412e623e69274905ef0dd64
next_action: Verified finish-ready at 0762c592 in /tmp/wiki-driver-promote-runbooks (wiki-check --strict ok, 17/17 wiki.test.mjs pass); awaiting operator finish/ship authorization
scope_paths: GLOSSARY.md, concepts/operator-prompting-guide.md, concepts/release-train-framework.md, runbooks/pitfalls.md, runbooks/adapters, runbooks/supervisor-dispatch.md, projects/ai-coding-agent-skills/PROJECT.md
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 0762c5924e4934d46412e623e69274905ef0dd64
receipt_sha256: none
summary: "Promoted Herdr single-quote USD rules, AGY+Grok pairing, detached review clones, mv trash quarantine, pre-finish-ready Aikido shift-left, async schedule watchdog, and 3-role Direct-Driver glossary alignment across runbooks, concepts, PROJECT.md, and GLOSSARY.md"
---

# Change Brief: Promote Herdr Single-Quote Grants, AGY+Grok Pairing, Detached Review Clones & Pre-PR Aikido Checks into Runbooks

## Goal

Fold four empirically proven supervision lessons from [[delivery-preflight-codex-qualification-and-closeout-hardening-01m8khys05r8g50b0zxz31zqbd]] (`#104`) and [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]] (`#107`) into `runbooks/pitfalls.md`, `runbooks/supervisor-dispatch.md`, and `runbooks/adapters/` so fresh Supervisor sessions avoid shell `$10` parameter-expansion pauses, configure cross-family `agy` Driver + `grok` Reviewer pairings cleanly, enforce detached `/tmp` reviewer workspaces up front, and run local `aikido` SAST scans against real `.git` directories rather than linked worktree `.git` files.

## Origin

Consolidates and promotes:
- [[single-quote-herdr-prompt-grants-01m8nd8p2ty9wer7kngq1hdqtb]] (`$10` in double-quoted `herdr agent prompt` expanded `$1` -> `""`, displaying `<=0/4 pkts` to Codex Auto-review).
- [[direct-cli-review-workspace-separation-01m8m2gavdp5g8bqa9hn5m5zwx]] (`worker.identity.workspace` must point to a detached verification clone separate from `$WT` before `--prepare`).
- [[move-to-obsolete-trash-over-rm-rf-01m8nez0meda5e9dnm51b31d3n]] (`rm -rf` is rejected by `--approve-for-me` Auto-review when untracked files exist; non-destructive `mv` to `openspec-trash/obsolete-*` + `--out` builds avoid destructive deletes).
- [[pair-spilled-async-commands-with-schedule-watchdog-01m8nn0fpzcgse8zz7y62r7nnp]] (any Supervisor turn where a `run_command` spills to background MUST pair a `schedule` high-priority watchdog before ending the turn).
- Live `#107` & `#110` findings on pre-`finish-ready` `aikido_scan_paths` (`opengrep` `git ls-files` fails inside linked Git worktrees whose `.git` file points outside `root`; running `aikido_scan_paths` on a standalone `.git` snapshot *before* presenting the `finish-ready` Decision Card bundles any local-CLI SAST false-positive disposition into the single `finish` touch), non-blocking bot replies when all 4 checks are `SUCCESS`, and `grok` `receipt-only` ledger sizing (`costControl: "external-bound-required"` retains `maxBudgetUsd × packets`, so `1.00 USD`/pkt host configs fit 3× more packets under `30.00 USD` caps than `2.50 USD`/pkt configs).

## Scope

1. **Promote Three Observations into `runbooks/pitfalls.md` & `runbooks/adapters/codex.md`, then Archive Observations:**
   - Single-quote all `herdr agent prompt` / `herdr pane send-text` 1-line triggers (`'...'`) and write currency caps as `10 USD` / `75 USD` (never `$10` inside double quotes).
   - Always bind `worker.identity.workspace` in `review-candidate.mjs` requests to a detached verification clone outside `$REPO_ROOT` and `$WT` before `--prepare`.
   - Never run `rm -rf` inside Driver sessions: prefer `--out <tmp-dir>` for site/distribution builds, quarantine obsolete scratch clones/untracked files via `mv <path> ${TMPDIR:-/tmp}/openspec-trash/obsolete-<slug>-<ts>-<name>` (`0700`, same filesystem), and `mv` untracked files out of linked worktrees before `git worktree remove` (never raw-`mv` a linked worktree root).
2. **Add `agy` Driver CLI Guidance to `runbooks/adapters/antigravity.md` & Grok Reviewer Sizing (`runbooks/adapters/README.md`, `herdr.md`):**
   - Extend `runbooks/adapters/antigravity.md` (currently Supervisor-only) with Driver CLI flags (`agy --mode auto --add-dir ... -i`), monitoring via `driver-handover.json` + Supervisor `180–360s` `schedule` timeout floor (not `herdr agent wait`, since `agy` background tasks outlive prompt `idle`), and pairing `agy` (`google`) with `grok` (`xai`, `proofLevel: "receipt-only"`, `packetConcurrency: 3`, `maxBudgetUsd: 1.0`) for full provider independence within the `$30.00` automatic cap.
3. **Pre-`finish-ready` Local Aikido SAST Shift-Left & Spilled-Command Watchdog (`runbooks/supervisor-dispatch.md`, `runbooks/adapters/antigravity.md`, `projects/ai-coding-agent-skills/PROJECT.md`):**
   - Document running local `aikido_scan_paths` against a standalone `.git` directory snapshot (not a linked worktree `.git` pointer file where `opengrep` `git ls-files` exits `2`) **before** emitting the `finish-ready` Decision Card whenever `skills/**` or `scripts/**` changed, so any SAST false-positive disposition is bundled into the single `finish` operator touch rather than causing a second mid-PR interrupt.
   - Promote the mandatory spilled-async-command `schedule` watchdog invariant (`pair-spilled-async-commands-with-schedule-watchdog`) into `runbooks/adapters/antigravity.md`, and archive all 4 promoted observation briefs via `brief-ship`.
4. **Canonical Role Naming Alignment in Wiki (`GLOSSARY.md`, `concepts/operator-prompting-guide.md`, `concepts/release-train-framework.md`, `runbooks/supervisor-dispatch.md`):**
   - Update `GLOSSARY.md` to add **Independent Reviewer** explicitly, list `_orchestrator, director, implementer_` under **Avoid** for **Driver** (and `_orchestrator, director_` under **Avoid** for **Supervisor**), update `concepts/operator-prompting-guide.md` (`Driver builds code and tests` instead of `Implementer`), and update `runbooks/supervisor-dispatch.md` §7 so Direct-Driver parallel slots don't imply mandatory `run-implementer.mjs` `codexHome` locks unless opt-in sub-workers are enabled.

## Hard Invariants

- Never commit machine-local paths, usernames, or host secrets (`node scripts/wiki-check.mjs` must pass).
- Keep `pitfalls.md` concise (one rule per numbered entry).

## Non-Goals

- Editing target product repository runtime scripts (covered in [[autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c]]).

## Done Looks Like

- `runbooks/pitfalls.md`, `runbooks/adapters/antigravity.md`, `runbooks/adapters/herdr.md`, `runbooks/adapters/codex.md`, and `runbooks/supervisor-dispatch.md` reflect all 4 rules cleanly, the 2 promoted observation briefs are shipped via `brief-ship`, and `node scripts/wiki-check.mjs` passes.
