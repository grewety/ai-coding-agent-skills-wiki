---
title: Observation Brief — Windows Orca Control-Plane and Wiki Verification Gaps
type: brief
project: wiki
slug: windows-orca-control-plane-observations
change_id: windows-orca-control-plane-observations-01m8y78mk5kd62vzkhnjg5gjvj
github_issue: null
lane: shipped
status: shipped
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: 90a35e3c0741d5c5f80ad05755d03d6456861581
receipt_sha256: none
summary: Promoted Orca Windows adapter rules (items 1-2) and resolved all 6 native-Windows wiki.test.mjs failures with wiki-delivery-sync 1.8.0 + 3-OS CI
---

# Observation Brief: Windows Orca Control-Plane and Wiki Verification Gaps

## Observed Friction (Native Windows Inside Orca 1.4.251, 2026-12-03)

1. **Sandboxed Supervisor shells on Windows cannot reach the Orca runtime (`runtime_unavailable`):**
   - Inside an Antigravity Supervisor session on Windows inside Orca 1.4.251, `orca --help` and `orca skills get ...` succeed in standard sandbox mode, but every runtime-connecting command (`orca status`, `orca repo list`, `orca worktree current`, `orca worktree ps`, `orca terminal list/show/create/send/read/wait/close`, `orca orchestration ...`) fails with `runtime_unavailable` because `%APPDATA%\orca\orca-runtime.json` lives outside the workspace sandbox.
   - *Fix applied (2026-12-03):* Documented in `runbooks/adapters/orca.md` & `runbooks/adapters/antigravity.md`.
2. **`runbooks/adapters/orca.md` Mode A & PowerShell drift vs. Orca 1.4.251 `skills get orchestration`:**
   - `runbooks/adapters/orca.md` prescribed `run-create` + `task-create` + `worker-start --task ... --repo id:<repoId>` even for same-project work, whereas Orca 1.4.251's bundled `orchestration` guide recommends `worker-start --spec ... --worktree current` (implicit run) and omitting `--repo` for same-project work.
   - Windows PowerShell requires quoting group addresses (`--to "@all"`) and preferring `--task-id` / `--dispatch-id` flags over raw `--payload` JSON.
   - *Fix applied (2026-12-03):* Promoted into `runbooks/adapters/orca.md` and `runbooks/adapters/README.md` (with live native-Windows qualification tracked in [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]]).
3. **Native-Windows `scripts/wiki.test.mjs` failures (6/18 failing on Windows):**
   - `node --test scripts/wiki.test.mjs` failed 6 tests on native Windows (`_meta/local.md` format + `assets/pre-commit`, `session-start-recap.sh` without `sh`, `appdata-path` + `win-users-path` expectation, and host `core.longpaths` leak).
   - *Fix applied (2026-12-05):* Synced `wiki-delivery-sync` `1.8.0` runtime scripts into this vault, added `assets/pre-commit`, `.gitattributes`, and 3-OS `.github/workflows/wiki-check.yml`, and updated `scripts/wiki.test.mjs` so all 18/18 tests pass natively on Windows, macOS, and Linux.

## Resolution (Closed, 2026-12-05)

All 3 observed items are now resolved across `runbooks/adapters/`, `scripts/wiki.test.mjs`, and Wave 1 ([[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]]). Live Windows Orca qualification continues in [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]].
