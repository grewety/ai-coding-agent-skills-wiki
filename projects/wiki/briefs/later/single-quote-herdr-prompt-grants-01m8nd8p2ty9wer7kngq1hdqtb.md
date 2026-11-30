---
title: Observation — Single-quote herdr agent prompt triggers and spell out USD amounts to prevent shell parameter expansion
type: brief
project: wiki
slug: single-quote-herdr-prompt-grants
change_id: single-quote-herdr-prompt-grants-01m8nd8p2ty9wer7kngq1hdqtb
github_issue: null
lane: later
status: observation
updated: 2026-11-30
---

# Observation: Single-quote `herdr agent prompt` triggers and spell out USD amounts

## Context

During `finish` supervision for [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]] (`#107`), a double-quoted shell command `herdr agent prompt <pane> "... <=$10/4 pkts ..."` expanded `$1` (`""`), delivering `<=0/4 pkts` into the live Codex TUI and causing `--approve-for-me` Auto-review to pause briefly to clarify whether `0` or `4` review packets were authorized.

## Candidate Runbook Refinement (Requires Operator Promotion)

- In `runbooks/adapters/herdr.md` and `runbooks/adapters/codex.md`, wrap `herdr agent prompt` and `herdr pane send-text` 1-line triggers in single quotes (`'...'`) and write currency caps as `10 USD` / `75 USD` rather than `$10` / `$75` so POSIX shell positional/variable expansion can never corrupt grant amounts.
