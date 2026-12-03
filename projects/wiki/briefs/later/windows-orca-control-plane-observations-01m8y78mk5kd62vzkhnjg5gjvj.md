---
title: Observation Brief — Windows Orca Control-Plane and Wiki Verification Gaps
type: brief
project: wiki
slug: windows-orca-control-plane-observations
change_id: windows-orca-control-plane-observations-01m8y78mk5kd62vzkhnjg5gjvj
github_issue: null
lane: later
status: observation
updated: 2026-12-03
---

# Observation Brief: Windows Orca Control-Plane and Wiki Verification Gaps

## Observed Friction (Native Windows Inside Orca 1.4.251, 2026-12-03)

1. **Sandboxed Supervisor shells on Windows cannot reach the Orca runtime (`runtime_unavailable`):**
   - Inside an Antigravity Supervisor session on Windows inside Orca 1.4.251, `orca --help` and `orca skills get ...` succeed in standard sandbox mode, but every runtime-connecting command (`orca status`, `orca repo list`, `orca worktree current`, `orca worktree ps`, `orca terminal list/show/create/send/read/wait/close`, `orca orchestration ...`) fails with `runtime_unavailable` because `%APPDATA%\orca\orca-runtime.json` lives outside the workspace sandbox.
   - *Fix candidate for `runbooks/adapters/orca.md` & `runbooks/adapters/antigravity.md`:* Document that live `orca` runtime commands from sandboxed Windows harnesses require unsandboxed execution (while `--help` and `skills get` stay sandboxed).
2. **`runbooks/adapters/orca.md` Mode A & PowerShell drift vs. Orca 1.4.251 `skills get orchestration`:**
   - `runbooks/adapters/orca.md` prescribes `run-create` + `task-create` + `worker-start --task ... --repo id:<repoId>` even for same-project work, whereas Orca 1.4.251's bundled `orchestration` guide recommends `worker-start --spec ... --worktree current` (implicit run) and omitting `--repo` for same-project work.
   - Windows PowerShell requires quoting group addresses (`--to "@all"`) and preferring `--task-id` / `--dispatch-id` flags over raw `--payload` JSON.
   - `runbooks/adapters/README.md` currently lists Orca as **Tier 1** even though Mode A push wakeups inside a Windows terminal Supervisor and native-Windows Mode B have not completed live end-to-end qualification (paired product brief: [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]]).
3. **Native-Windows `scripts/wiki.test.mjs` failures (6/18 failing on Windows):**
   - `node --test scripts/wiki.test.mjs` fails 6 tests on native Windows: 4 `reconcile`/`doctor` tests fail with `Private bindings have an unsupported or ambiguous format` on Windows temp paths, `session-start-recap.sh` fails without `sh` on native PowerShell `PATH`, and `cross-platform guards` fails because `appdata-path` matches alongside `win-users-path`.
   - Separate from Orca CLI itself, `node scripts/wiki.mjs brief-new` fails with `EPERM` on `.wiki.lock` inside the Windows sandbox (succeeds outside sandbox).

## Candidate Action (Partially Promoted, 2026-12-03)

- **Promoted (2026-12-03):** Items 1–2 promoted into `runbooks/adapters/orca.md`, `runbooks/adapters/antigravity.md`, and `runbooks/adapters/README.md`.
- **Remaining:** Item 3 (6 native-Windows `scripts/wiki.test.mjs` failures + `.wiki.lock` sandbox `EPERM`) stays open for Wave 1 companion wiki closeout (paired with [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]]) and native-Windows Orca live qualification closeout ([[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]]).
