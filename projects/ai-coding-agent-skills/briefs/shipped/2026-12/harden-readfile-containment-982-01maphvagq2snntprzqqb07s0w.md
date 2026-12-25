---
title: "Change Brief — Harden wave-train.mjs and review-inputs.mjs against symlink reads (#982)"
type: brief
project: ai-coding-agent-skills
slug: harden-readfile-containment-982
change_id: harden-readfile-containment-982-01maphvagq2snntprzqqb07s0w
github_issue: "982"
lane: shipped
status: shipped
stage: finish-ready
prs: "1009, 1010"
track: security
priority: 85
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, tests/delivery-operations-wave-train.mjs, tests/review-direct-runtime.test.mjs
scope_specs: release-train-supervision, openspec-integration
next_action: "Awaiting Decision Card G finish authority (PR, CI, merge, archive, close #982, ignore 1292937782/1411334954, ship briefs)"
worktree_head: a41298c4dc9be286c90060848f09e880242ea2bc
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 85bdc253f220db8db63659ab66b6ca00f99ba421
receipt_sha256: none
summary: "Hardened wave-train.mjs syncDirectory and review-inputs.mjs gitConfigHash against symlink/non-regular reads (#982), merged PR #1009 and archive PR #1010"
---

# Change Brief: Harden `wave-train.mjs` and `review-inputs.mjs` against symlink reads (#982)

## Goal

Close the two concrete hardening gaps identified during live audit of Aikido SAST issue #982 (group `61649335`) while documenting that the other two cited locations are already strictly contained.

## Live Audit of All 4 Aikido SAST Locations (on `main` `07ab7f41`)

1. **`skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs:84`** (Aikido `1292937782`, medium `65`) — **REAL HARDENING GAP:**
   - Currently calls `openSync(directory, "r")` for `fsyncSync(dir)`.
   - Harden with `constants.O_RDONLY | (constants.O_DIRECTORY || 0) | (constants.O_NOFOLLOW || 0)` and verify `fstatSync(dir).isDirectory()` matches `lstatSync(directory)` identity before `fsyncSync(dir)`.
2. **`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs:226`** (Aikido `1411334954`, medium `40`) — **REAL HARDENING GAP:**
   - Currently calls bare `readFileSync(path.join(common, "config"))` with no `O_NOFOLLOW`, regular-file, or size-bound check (a symlinked or FIFO `common/config` would read outside `common` or block).
   - Harden with `lstatSync` + `openSync` (`O_RDONLY | O_NOFOLLOW | O_NONBLOCK`), verify regular file (`nlink === 1` optional or `isFile()` + canonical parent match inside `common`), bounded read limit (e.g., 1 MiB), and clean `ENOENT` handling returning `null`.
3. **`skills/software-development/openspec-delivery/scripts/operator-records.mjs:73`** (Aikido `1255036264`, medium `40`) — **ALREADY MITIGATED:** uses `privateRecords()`, `O_CREAT | O_EXCL | O_NOFOLLOW | O_WRONLY` (`0o600`), and `O_RDONLY | O_DIRECTORY`. Record as false-positive disposition candidate for operator.
4. **`skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs:171`** (Aikido `1339388830`, medium `40`) — **ALREADY MITIGATED:** uses `recordDirectory()`, `assertContainedPath()`, `directoryIdentity()`, `leaf()` (`nlink === 1n`, `realpathSync.native`), `O_RDONLY | noFollow | nonblock`, and post-open `fstatSync` identity recheck. Record as false-positive disposition candidate for operator.

## Scope & Hard Invariants

- Harden `wave-train.mjs:84` and `review-inputs.mjs:226` minimally and deterministically.
- Add offline regression tests verifying symlink refusal (and FIFO/oversized refusal where portable on POSIX) for both `syncDirectory` / `wave-train.mjs` and `common/config` in `review-inputs.mjs`.
- Bump affected packages and mechanical companions cleanly:
  - `release-train-supervisor` `1.25.1 -> 1.25.2` (`delivery-operations` `1.41.4 -> 1.41.5`)
  - `autonomous-implementation-review` `0.38.28 -> 0.38.29` (`autonomous-orchestration` `1.28.28 -> 1.28.29`)
- **Critical headroom caps:**
  - `AGENTS.md` is `30,709 / 30,720` bytes warn (digit bumps only!).
  - `openspec-integration` spec is `34,495 / 34,500` bytes (do NOT add prose to `openspec-integration` delta spec — keep the change tracked via `release-train-supervision` or zero-growth specs!).
  - `autonomous-implementation-review` is `44/45` files (no new files!).
- Do NOT auto-close issue #982 or ignore Aikido findings without operator authorization.

## Done Looks Like

- `wave-train.mjs` refuses symlinked directories during `syncDirectory()` with `O_DIRECTORY | O_NOFOLLOW` + `fstat` identity check.
- `review-inputs.mjs` refuses symlinked/non-regular/oversized `common/config` reads with `O_NOFOLLOW | O_NONBLOCK` + bounded read.
- Regression tests, `npm run build`, `openspec validate --all --strict`, `npm run check:candidate`, independent review, and `opengrep-cli` SAST all pass.
