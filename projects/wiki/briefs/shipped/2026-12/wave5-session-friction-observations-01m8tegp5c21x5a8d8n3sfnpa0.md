---
title: Observation Brief — Wave 5 Session Friction Observations (Herdr Shell Race, WSL2 Orca Fast Path, Archive Frontmatter)
type: brief
project: wiki
slug: wave5-session-friction-observations
change_id: wave5-session-friction-observations-01m8tegp5c21x5a8d8n3sfnpa0
github_issue: null
lane: shipped
status: shipped
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 0fca389
receipt_sha256: none
summary: "Promoted Herdr sleep 2, WSL2 direct orca.exe fast path, and archive frontmatter pitfall into runbooks"
---

# Observation Brief: Wave 5 Session Friction Observations

## Observed Friction (Wave 5 — `#158`, `#159`, 2026-12-02)

1. **Herdr `tab create` -> `agent start` shell-startup race (`oh-my-zsh` prompt eating characters):**
   - Running `herdr agent start` immediately after `herdr tab create` collided with `[oh-my-zsh] Would you like to update? [Y/n]`, eating the leading `c` of `codex` (`zsh: command not found: odex`) and wasting a 30s startup timeout.
   - *Fix for `runbooks/adapters/herdr.md` / `runbooks/pitfalls.md`:* Always wait `sleep 2` after `herdr tab create` before `herdr agent start` (or confirm an interactive shell prompt via `herdr pane read`).
2. **WSL2 `orca-ide` wrapper stall vs. direct Windows `orca.exe` fast path:**
   - Invoking `~/.local/bin/orca-ide` from WSL2 runs `powershell.exe` -> `orca-wsl-bridge.ps1`, which stalled under WSL2 interop. Invoking Windows `orca.exe` directly over WSL2 interop responded in `< 1s` (`ok: true`).
   - *Fix for `runbooks/adapters/orca.md` / `_meta/local.md`:* Document direct Windows `orca.exe` invocation as the WSL2 fast path when `orca-ide` stalls, and note launching the Windows GUI app detached when `runtime_unavailable` is returned.
3. **`openspec archive` omitting YAML frontmatter on newly created capability specs:**
   - Archiving `#159` (`intent-driven-adr`) created `openspec/specs/intent-driven-adr/spec.md` without YAML frontmatter, failing `npm run validate:openspec -- --require-issue` until the 5-line header was prepended.
   - *Fix for `runbooks/pitfalls.md`:* Note checking for YAML frontmatter on any newly created promoted spec immediately after `openspec archive` (until automated by `[[wave5-friction-reduction-and-headroom-recovery-01m8tegp23n4mn1cdnj4jheg1r]]`).
4. **Manual 60–120s PR check polling for `Aikido Security: Deep Review`:**
   - Waiting for PRs `#160`, `#161`, `#162`, `#163` took ~10 Supervisor timer wakeups because each check was polled manually via `gh pr view`.
   - *Fix:* Once `pr-watch --settle-all` ships in `[[wave5-friction-reduction-and-headroom-recovery-01m8tegp23n4mn1cdnj4jheg1r]]`, update `runbooks/supervisor-dispatch.md` to run it as a single background task per PR.

## Candidate Action (Awaiting Operator Promotion)
Promote into `runbooks/adapters/herdr.md`, `runbooks/adapters/orca.md`, and `runbooks/pitfalls.md` in Wave 6 Track 3 (`projects/wiki`).
