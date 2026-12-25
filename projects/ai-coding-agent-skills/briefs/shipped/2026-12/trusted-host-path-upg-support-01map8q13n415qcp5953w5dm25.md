---
title: "Change Brief — Allow sole-member User Private Group directories in POSIX trustedHostPath"
type: brief
project: ai-coding-agent-skills
slug: trusted-host-path-upg-support
change_id: trusted-host-path-upg-support-01map8q13n415qcp5953w5dm25
github_issue: "1006"
lane: shipped
status: shipped
stage: finish-ready
prs: "1007, 1008"
track: reliability
priority: 85
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-discovery.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md, tests/implementer-sandbox.test.mjs, tests/agent-discovery.test.mjs
scope_specs: openspec-integration
next_action: "Awaiting Decision Card D finish authority (issue, PR, CI, merge, archive, ship)"
worktree_head: 363ff54652fda10a39b8bdf69339f7cce55b4f90
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 35f8db48d96c842a5d86e5515ea49e28e3dd404e
receipt_sha256: none
summary: "Allow POSIX 0775 paths under verified 0700 dirs or sole-member UPG with SELinux dot support (AIR 0.38.28, delivery 1.29.4)"
---

# Change Brief: Allow sole-member User Private Group directories in POSIX `trustedHostPath`

## Goal

Allow `trustedHostPath()` in `autonomous-implementation-review` on POSIX (Linux/WSL2/macOS) to accept `g+w` (`0775`) executables/ancestors installed under standard `umask 002` **only** when no other UID can write to them — specifically when either (a) an already-verified ancestor blocks group/other traversal (e.g., `0750` home directory) or (b) the entry's owning group is a verified sole-member User Private Group (`gid` matches only `uid` in system group/passwd databases).

## Observed Obstacle

On Ubuntu/WSL2 with standard `umask 002`:
- `npm install -g @openai/codex` extracts `codex.js` and `codex` vendor binary with mode `0775` (`raphael:raphael`).
- **Even OpenAI's official standalone binary installer** (`curl -fsSL https://chatgpt.com/codex/install.sh | sh`) creates `0775` directories under `~/.codex/packages/standalone`, `~/.codex/packages/standalone/releases`, and `~/.codex/packages/standalone/releases/<ver>/` (even though `bin/codex` itself is `0755` and `$HOME` is `0750`).
- `trustedHostPath()` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs:359` unconditionally rejects any non-sticky `(info.mode & 0o022)`, causing both `review-direct-worktree.mjs --client claude` (which always resolves `codex` for its sandbox) and `resolveInstalledExecutable("codex")` to fail closed with `Trusted native executable unavailable for codex`.
- Note: `claude` (`0755` under `~/.local/share/claude/versions/`) and `agy` (`0755` under `~/.local/bin/`) pass today.

## Scope

1. **Harden POSIX `trustedHostPath()` (`scripts/agent-configuration.mjs`):**
   - Keep `o+w` (`0o002`) unconditionally rejected on non-sticky entries.
   - Keep `g+w` (`0o020`) rejected when the group could grant write access to any other UID.
   - Permit `g+w` (`0o020`) on `uid`-owned entries ONLY when provably isolated to `uid` (for example, a verified `0700`/`0750`-or-stricter non-group-accessible ancestor owned by `uid`, OR a verified sole-member primary group whose `gr_mem` is empty and no other `passwd` account shares `gid`). Fail closed if lookup is unavailable or ambiguous.
   - Keep Windows `windowsPathAccess()` behavior completely unchanged.
2. **Documentation & tests:**
   - Document the `umask 002` standalone/npm Codex behavior and exact UPG/ancestor trust rule in `references/terminal-adapters.md`.
   - Add offline unit tests covering:
     - `0775` entry under a `0750` `uid`-owned home directory (or sole-member UPG) -> accepted.
     - `0775` entry with shared group / multi-member group / non-isolated ancestor -> rejected.
     - `0777` / `o+w` non-sticky entry -> rejected.
     - `0755` standard entries -> accepted.

## Hard Invariants

- Never allow world-writable (`o+w`) non-sticky executables or ancestors.
- Never allow shared-group-writable (`g+w` where another UID shares the group) executables or ancestors.
- Fail closed on uncertain group membership lookup.
- Keep `autonomous-implementation-review` at `<= 45` packaged files (currently `44/45` — do NOT add new files!) and scripts below `46,000` bytes.
- Keep `AGENTS.md` below `30,720` bytes warning (currently `30,709` bytes!).

## Non-Goals

- Disabling executable trust checks or adding a `--skip-trust-check` flag.
- Modifying the user's global `umask` or auto-running `chmod` on host binaries.

## Done Looks Like

- Standard `umask 002` Linux/WSL2 installs of both standalone `codex` and npm `@openai/codex` pass `resolveInstalledExecutable("codex")` cleanly while multi-user/world-writable paths remain rejected.
- `npm test`, `npm run build`, `openspec validate --all --strict`, and `npm run check:candidate` pass.
