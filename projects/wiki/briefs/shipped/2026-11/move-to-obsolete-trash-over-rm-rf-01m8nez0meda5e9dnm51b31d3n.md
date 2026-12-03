---
title: Observation — Prefer mv to /tmp/openspec-trash/obsolete-* over rm -rf in Driver sessions
type: brief
project: wiki
slug: move-to-obsolete-trash-over-rm-rf
change_id: move-to-obsolete-trash-over-rm-rf-01m8nez0meda5e9dnm51b31d3n
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 0762c5924e4934d46412e623e69274905ef0dd64
receipt_sha256: none
summary: "Promoted mv-to-openspec-trash quarantine and --out build rules into runbooks/pitfalls.md (#16) and runbooks/adapters/herdr.md"
---

# Observation: Prefer Non-Destructive `mv` to `obsolete-*` Trash Staging Over `rm -rf`

## Context

During [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]] (`#107`), Codex `--approve-for-me` Auto-review rejected recursive `rm -rf` cleanup of detached review clones (`/tmp/candidate-review-ws-107*`) because they contained untracked `gate-summary.json` files (`driver-handover.json` `cleanup.state: "pending"`). Sandboxed Driver sessions rightly treat recursive `rm -rf` as irreversible data destruction.

## Move-to-Trash Pattern & Operational Guardrails

- **Quarantine via `mv` instead of `rm -rf`:** Move obsolete scratch directories, build outputs (`dist/`), and superseded detached clones into a dedicated per-user temporary trash folder (`0700`, e.g. `${TMPDIR:-/tmp}/openspec-trash/obsolete-<change_id>-<utc-ts>-<name>` or `$XDG_CACHE_HOME/openspec-delivery/<project>/trash/obsolete-...`), and prefer `--out <tmp-dir>` on build scripts (`build-distribution.mjs --out ...`) so tracked worktrees stay clean without destructive deletes.
- **Two operational safeguards to preserve:**
  1. **Linked Git worktrees (`git worktree add`):** Never raw-`mv` a linked Git worktree root before detaching `.git/worktrees/<name>`. Instead, `mv` any untracked files out to `openspec-trash/obsolete-*` first so `git worktree remove <path>` succeeds cleanly without `--force` or `rm -rf`.
  2. **Same-filesystem O(1) rename & symlinked `node_modules`:** Keep scratch clones and `openspec-trash/` on the same filesystem (`TMPDIR` or `$XDG_CACHE_HOME`) and `unlink` symlinked `node_modules` (rather than copying real `node_modules` trees across mount points), leaving aged `obsolete-*` entries to OS `/tmp` cleanup or 7-day `delivery-cli.mjs prune` TTL.
