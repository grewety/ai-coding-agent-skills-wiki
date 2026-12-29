---
title: "Change Brief — Add novice runner and watchdog setup guide, starter scaffold, and macOS launchd template"
type: brief
project: ai-coding-agent-skills
slug: guided-cross-os-runner-setup-docs-and-launchd
change_id: guided-cross-os-runner-setup-docs-and-launchd-01mb1b076kysw8yhdex5y7c95f
github_issue: "1223"
friction_id: guided-cross-os-runner-setup-docs-and-launchd-20261229
scope_paths: docs-lab/guides/wave-train-runner-setup.md, docs-lab/guides/release-train-supervision.md, docs-lab/README.md, docs-lab/message-map.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, scripts/build-docs-site.mjs, skills/delivery-operations/AGENTS.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-pipeline.mjs, openspec/specs/release-train-pipeline/spec.md, tests/documentation.test.mjs, tests/docs-site.mjs, tests/wave-train-watchdog.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: release-train-pipeline
lane: shipped
status: shipped
stage: pr-open
priority: 10
depends_on: none
prs: "1226"
next_action: "Watch PR #1226 CI checks after AGENTS.md byte_caps fix"
worktree_head: 2f23cdc0a57335440283b2ca22dc57f89e8fd0ee
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 8d9c2b87b697dbf63e2f715eee94bff2ad8c45a3
review_gates_required: none
receipt_sha256: none
summary: "Added 6-step cross-OS runner setup guide, digest-bound starter scaffold CLI, and macOS launchd watchdog template (PR #1226)"
---

# Change Brief: Add novice runner and watchdog setup guide, starter scaffold, and macOS launchd template

## Goal

Make the deterministic Wave-Train runner, Watchdog patrol, and pipeline configurator genuinely adoptable by novice and experienced operators across **Windows**, **Linux (including WSL2 native ext4)**, and **macOS** by providing:
1. A clear, step-by-step **novice setup guide** covering end-to-end onboarding on all three OSes (including why WSL2 must use native Linux ext4 checkouts rather than `/mnt/c` DrvFs mounts, and how to migrate cleanly via fresh `git clone` after a clean wave closeout and push).
2. A **guided starter scaffold / preview CLI** (`--dry-run` preview + explicit apply, never self-approving grants or auto-installing OS daemons) that generates clean starter `pipeline.json`, `grant.json` template, and reference host configuration so users never have to hand-code ~15 trust-boundary callbacks from reference prose.
3. Full **3-OS scheduler parity**, adding a native **macOS `launchd` (`~/Library/LaunchAgents/*.plist`)** template to `wave-train-watchdog.mjs --install-service` alongside `systemd --user` (Linux/WSL2) and Windows Task Scheduler (`win32`), including proper process-survival flags (`KillMode=process`, `AbandonProcessGroup=true`) and timer-context `doctor` verification.

## Problem Context

- Today, setup details for `wave-train-runner.mjs`, `wave-train-watchdog.mjs`, `wave-train-pipeline.mjs`, `pipeline.json`, `grant.json`, and `runner-host.mjs` are fragmented across low-level reference specs (`references/wave-train.md`, `references/handover.md`, `docs/delivery-operations.md`), while the user-facing tutorial (`docs-lab/guides/release-train-supervision.md`) does not mention them at all.
- Because there is no starter scaffold or reference host configuration, live projects have not adopted the runner/Watchdog in practice and waves continue running via ad-hoc interactive LLM sessions.
- `wave-train-watchdog.mjs --install-service` currently emits `systemdUser`, `cron`, `taskScheduler`, and `herdrOrOrca`, omitting native macOS `launchd` (which handles sleep/wake and user-level environment cleanly where `cron` is unreliable on modern macOS).
- WSL2 users running against Windows `/mnt/c` mounts hit 9p/DrvFs stalls, `pwsh.exe` stdin hangs, and `0700`/`0600` custody rejections because the setup docs lack an explicit same-OS checkout and post-closeout reclone migration guide.

## Scope

1. **Novice Setup Guide (`docs-lab/guides/` + cross-links from `docs-lab/guides/release-train-supervision.md`, `docs/delivery-operations.md`, `README.md`):**
   - Plain-language walkthrough for Windows (`win32`), Linux / WSL2 (native ext4), and macOS (`darwin`):
     - Step 1: Same-OS checkout discipline (native `C:\...` on Windows vs. native ext4 `~/src/...` on WSL2; never mix WSL2 Node with `/mnt/c` vaults; safe post-closeout fresh `git clone` migration routine after clean closeout + push, copying only gitignored `_meta/local.md`, never `rsync`ing `.git`/`node_modules`, and keeping old checkouts read-only until verified).
     - Step 2: Create owner-private `$RECORDS_ROOT`, `$STATE_ROOT`, and `$CONFIG_ROOT` (`0700`/`0600` on POSIX, user-private NTFS ACLs on Windows).
     - Step 3: Scaffold starter `pipeline.json`, `grant.json`, and host configuration; review and pin hashes explicitly.
     - Step 4: Verify with read-only `dry-run`, `status`, `wave-train.mjs --preflight`, and timer-context `doctor`.
     - Step 5: Enroll in `registry.json`, verify one manual `--once` patrol pass, and install the OS timer (`systemd --user` + `loginctl enable-linger` / Windows Task Scheduler wake for WSL2, macOS `launchd`, or native Windows Task Scheduler).
     - Step 6: Day-2 operations — inspecting status, pausing (`wave-train.pause`), editing/rolling back `pipeline.json`, and recovering cleanly from hangs/crashes.
2. **Guided Starter Scaffold CLI (with `--dry-run` preview):**
   - Add an offline, read-only-by-default scaffold/init preview helper (integrating cleanly with `wave-train-pipeline.mjs` or `wave-train-watchdog.mjs` without breaching script byte or skill file caps) that renders concrete, schema-valid starter files (`pipeline.json`, `grant.json` template with explicit placeholders, and reference host binding) plus the exact hash-pinning and enrollment commands for the detected OS.
   - Preserve strict authority separation: scaffolding **never** auto-approves digests, **never** writes an active grant without explicit operator values, and **never** installs an OS service automatically.
3. **Native macOS `launchd` Template (`wave-train-watchdog.mjs --install-service`):**
   - Add `launchd` (`~/Library/LaunchAgents/com.openspec-delivery.wave-train-watchdog.plist` XML template using `StartInterval: 60`, `RunAtLoad`, and `AbandonProcessGroup: true`, plus `launchctl bootstrap` / `bootout` instructions) to `templates()` in `wave-train-watchdog.mjs`.
   - Ensure `systemd --user` includes `KillMode=process`, Windows Task Scheduler documents overlap handling, and all templates use quoted absolute paths.
4. **Tests & Headroom Hygiene:**
   - Add unit and documentation tests validating the `launchd` template output, starter scaffold schema validity (`compilePipeline()`), and cross-links.
   - Respect `release-train-supervisor` script byte cap (`<= 46,000 B`), skill file cap (`<= 50`), and place spec updates in `openspec/specs/release-train-pipeline/spec.md` rather than overflowing `release-train-supervision/spec.md`.

## Hard Invariants

- Scaffolding and `--install-service` remain preview-only / explicit-apply and **never** grant dispatch, merge, spend, or OS-daemon installation authority silently.
- All starter configs pass strict schema validation and keep secrets/host bindings outside Git under owner-only permissions.
- Keep WSL2 and Windows roots strictly separated (never share mounted `/mnt/c` roots for private state).

## Non-Goals

- Redesigning `wave-train-runner.mjs` parallel reconcile-and-tick execution (handled in `parallel-reconcile-wave-train-runner-redesign`).

## Done Looks Like

- A novice user on Windows, Linux (WSL2), or macOS can follow one cohesive `docs-lab/` guide from zero to a verified `--once` runner + Watchdog patrol without hand-coding boilerplate from reference specs.
- `wave-train-watchdog.mjs --install-service` emits valid templates for Linux (`systemd --user`), macOS (`launchd`), Windows (`Task Scheduler`), and `cron`.
- All unit, packaging, documentation, and cross-OS tests pass within repository headroom caps.
