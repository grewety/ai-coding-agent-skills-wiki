---
title: Change Brief — Vault Git mutation lock, close-wave gate, and Target-Hosted Bus
type: brief
project: ai-coding-agent-skills
slug: vault-git-lock-and-target-hosted-bus
change_id: vault-git-lock-and-target-hosted-bus-01maw39axn5ky5dvnqe7g5ce89
github_issue: "1111"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-briefs.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: reviewing
track: loop-improvement
priority: 10
depends_on: wave-train-default-continuous-recap-and-relay-01maw1e9eqe32xt04bk41tvmwa
prs: "1112, 1113"
next_action: "Independent review & SAST (#1111)"
worktree_head: f154b624f225c261297bc395ae4408d72fda0e68
updated: 2026-12-27
shipped_date: 2026-12-27
shipped_commit: f673da4cd118fd0740dd109d7733b094c295ba57
review_gates_required: none
receipt_sha256: none
summary: "Added per-vault Git mutation lock, close-wave/claim-wave Option D invariants, and Target-Hosted Bus via PR #1112 and archive PR #1113"
---

# Change Brief: Vault Git mutation lock, close-wave gate, and Target-Hosted Bus

## Goal

Establish the deterministic state and synchronization foundation (Wave A of the 4-wave deterministic Wave-Train hardening roadmap) so multiple projects sharing a vault and cross-platform vaults (Linux, macOS, Windows, and mixed Windows+WSL2) synchronize without dirty-checkout races, lost PTY messages, or skipped wave closeout steps.

## Problem Context (Sanitized)

- **Multi-project vault collision:** Two projects sharing one delivery-wiki vault can collide when one leaves a staged `brief-move` uncommitted while another runs `wave-plan`, tripping `Wiki primary checkout dirty`.
- **Cross-vault dirtying & brittle PTY wakeups:** Writing uncommitted `later` briefs directly into a hub wiki's primary Git checkout dirties the hub mid-wave, and relying on live PTY messages (`hc send`) breaks if the hub Supervisor is rotating, mid-turn, or temporarily offline.
- **Unenforced closeout transitions:** Today an LLM Supervisor can ship a wave and advance to Wave N+1 without retaining `recap.json` (7-question retrospective + spec drift) or recording `framework_relay_status`.

## Scope

1. **Short-lived Per-Vault Git Mutation Lock:**
   - Add an owner-private per-vault lockfile/lockdir (under `$VAULT_STATE/vault-git.lock`, stale-lock detection with PID/timestamp, cross-platform POSIX + NTFS safe) acquired by mutating `wiki.mjs` commands (`brief-move`, `brief-ship`, `brief-new`) so edit + `wiki-check` + `--only` commit execute as a short (~1–2s) atomic transaction, keeping the primary vault checkout clean between operations.
2. **Transactional `close-wave` & `claim-wave` CLI Invariants (Option D):**
   - Provide a single high-level `wave-train.mjs close-wave` entrypoint that validates verification/review evidence, runs `brief-ship`, requires `recap.json` preserving **all** existing `wiki.mjs wave-recap` goals (all 7 retrospective questions, full Spec Drift Audit with `spec-ahead`/`code-ahead`/`contradiction`/`retire_capabilities` and `--findings`, max-15 `pitfalls.md` pruning, Measured ROI keep-or-revert, hard-governance vs `auto_promote` + `next/` overhaul, and `framework_relay_status: "relayed" | "none" | "held"`), and writes the settled wave record atomically.
   - Make `wave-train.mjs claim-wave` fail closed if the previous wave under the same grant is unsettled or lacks a schema-valid `recap.json`.
   - Keep GitHub issue/PR intake strictly separated as its own untrusted-data trust domain (never merging untrusted external comments into vault lock/bus authority).
3. **Cross-Platform Target-Hosted Bus (`inbox/` + `broadcast/`):**
   - Formalize the **Target-Hosted Bus locality principle**: every delivery-wiki's private `bus/` (`inbox/incoming/`, `inbox/processed/`, `inbox/rejected/`, `broadcast/release.json`) lives on the **native filesystem of the host where that target wiki runs** (e.g., NTFS for a Windows-hosted hub accessed natively on Windows or via the WSL2 drive mount; ext4 for a WSL2-hosted wiki).
   - **Senders** never mutate the target wiki's Git checkout; they only write a schema-validated, sanitized JSON envelope (`<ulid>.tmp` + `fsync` + atomic rename to `<ulid>.json` with an embedded SHA-256 payload digest so partial cross-mount writes can never be ingested) into `inbox/incoming/`, plus an optional best-effort wakeup marker/ping.
   - **Receivers (target native runner/CLI `wiki.mjs inbox-drain`)** drain `inbox/incoming/` on their own native filesystem under the vault lock: verify SHA-256 + strict JSON schema (untrusted-data boundary), deduplicate by normalized `friction_key` across `{now,next,later,shipped}`, mint & commit briefs cleanly in the target vault, apply idempotent capped budget extensions (`+3w / +3h` per unique key, daily cap `+12w / +12h`), and move envelopes to `inbox/processed/` or `inbox/rejected/` with a receipt.
   - **Release Broadcast (`broadcast/release.json`):** Add `wiki.mjs broadcast-release` to atomically publish `{ schema_version, version, git_sha, released_at, resolved_friction_keys, requires_skill_sync, requires_wiki_runtime_sync }` when a framework release ships.
4. **Tests:**
   - Unit and integration tests covering concurrent lock contention & stale-lock recovery, `claim-wave` rejecting missing `recap.json`, atomic `.tmp`→`.json` envelope write/checksum rejection of truncated files, `inbox-drain` deduplication & idempotent budget caps, and `broadcast-release` round-trip.

## Hard Invariants

- Treat every `inbox/` envelope strictly as untrusted data; reject unknown fields, unsanitized paths/secrets, or checksum mismatches without touching Git.
- Never run cross-OS Git writes from a remote sender into another host's checkout; only the target's native process mutates its Git repo.
- Preserve existing `wave-train.pause`, grant signature/digest checks, and separate operator write authorities.

## Non-Goals

- Full wave runner state machine (Wave B), bounded triage recovery (Wave C), or external watchdog daemon (Wave D).

## Done Looks Like

- Concurrent `brief-move` / `brief-ship` operations in a multi-project vault serialize cleanly via the vault lock without leaving dirty half-staged checkouts.
- `claim-wave` deterministically blocks Wave N+1 until Wave N has a valid `recap.json` and settled record.
- Cross-platform `inbox-submit` → `inbox-drain` and `broadcast-release` work cleanly across Linux/macOS/Windows/WSL2 boundaries with full unit test coverage and `wiki-check.mjs --strict` passing.
