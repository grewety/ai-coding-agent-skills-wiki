---
title: "Change Brief — Harden implementer-supervisor.py Windows Core directory validation (Aikido 1372113107)"
type: brief
project: ai-coding-agent-skills
slug: harden-supervisor-core-dir-1372113107
change_id: harden-supervisor-core-dir-1372113107-01mapn3h6ebg48v5f83f5ypate
github_issue: "1012"
lane: shipped
status: shipped
stage: finish-ready
prs: "1014, 1015"
track: security
priority: 50
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-supervisor.py, tests/implementer-runtime.test.mjs, tests/implementer-observations.test.mjs
scope_specs: exclusive-worker-runtime
next_action: "Awaiting Decision Card J finish authority (PR, CI, merge, archive, ignore Aikido 1372113107, ship)"
worktree_head: e16224e6804dde2d22a816043bc22177f74f4d14
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 5d55efdcb6ddea7e07874fb6f3426f649b0e6176
receipt_sha256: none
summary: "Hardened implementer-supervisor.py Core directory validation parity with Python 3.9 support and DirectoryChanged cancel (#1012, PR #1014/#1015, Aikido 1372113107)"
---

# Change Brief: Harden `implementer-supervisor.py` Windows Core directory validation (Aikido `1372113107`)

## Context (`H2` Investigation)

Aikido low-severity finding `1372113107` (severity `5`, group `68424199`) notes: *"A canonical-path check is present, but the CLI directory is not containment-validated before file reads."*

- Hardcoded root containment is **not** possible here because callers legitimately pass per-host `recordsRoot` and temp test directories, and trust is cryptographically anchored by the caller-supplied `SHA-256` digest of `spawn.json` / `core-spawn.json`.
- However, comparing `Attempt.__init__` (POSIX) against `core_attempt` (Windows Core) revealed a small real parity gap:
  1. `core_attempt` (lines 219–226) checks `sys.platform == "win32"` and `os.path.realpath(directory, strict=True) == directory`, but omits POSIX's `os.path.isabs(directory)`, `os.path.normpath(directory) == directory`, and control-character (`ord < 32` or `127`) checks.
  2. `core_attempt` does not snapshot `lstat(directory)` (`S_ISDIR`, no `FILE_ATTRIBUTE_REPARSE_POINT`) or recheck directory identity across `core_record(...)` reads and the final `os.rename(...)` of `core-settlement.json`.
  3. On POSIX, `Attempt.__init__` reads `spawn.json` / `core-spawn.json` without `O_NONBLOCK` or pre-read `fstat` `S_ISREG` / `nlink == 1` check (low risk given `0700` dir + `digest`, good defense-in-depth parity).

## Scope

- Bring `core_attempt` to full validation parity with `Attempt.__init__` (abs/normpath/control-char check, `lstat` directory identity snapshot rejecting reparse points, identity recheck before reading control records and before committing `core-settlement.json`).
- Add `O_NONBLOCK` + `fstat` (`S_ISREG`, `nlink == 1`, `st_size <= 1024 * 1024`) on the initial `intent` open in `Attempt.__init__`.
- Add offline regression tests covering rejected non-normalized/control-char directory paths and directory-identity checks (mocked cross-platform where needed).
- Document why fixed root containment is intentionally omitted and request Aikido `1372113107` disposition after merge.

## Hard Invariants

- Do not hardcode a root prefix that breaks valid `recordsRoot` overrides or temp test directories.
- Preserve existing POSIX/Windows Core protocol, `digest` binding, and `0700`/`0400` file-mode semantics.
- Bump `autonomous-implementation-review` and mechanical companions cleanly when executing.

## Done Looks Like

- `core_attempt` and `Attempt.__init__` share consistent canonical-directory and control-file validation parity.
- Targeted tests, `npm run build`, `openspec validate --all --strict`, `npm run check:candidate`, independent review, and `opengrep-cli` SAST all pass.
- Aikido `1372113107` is resolved/disposed with merged PR evidence.
