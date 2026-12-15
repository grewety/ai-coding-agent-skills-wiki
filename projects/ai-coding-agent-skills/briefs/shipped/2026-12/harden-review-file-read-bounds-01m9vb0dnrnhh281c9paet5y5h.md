---
title: Change Brief — Harden review-inputs and supervisor bounded file reads
type: brief
project: ai-coding-agent-skills
slug: harden-review-file-read-bounds
change_id: harden-review-file-read-bounds-01m9vb0dnrnhh281c9paet5y5h
github_issue: 951
lane: shipped
status: shipped
stage: archive-pr
gate: full-delivery
track: security
priority: 10
depends_on: none
prs: "975, 976"
worktree_head: e401229c905efc2708ac7c0baa1bbffcec76233f
next_action: "Waiting for Archive PR #976 checks to settle before merge and closeout"
updated: 2026-12-14
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, tests/review-git-safety.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: worktree-readonly-review
shipped_date: 2026-12-14
shipped_commit: 045fb4d627f2b60f3ff1092d2d3c2dc1a3c4b263
receipt_sha256: none
summary: "Bounded symlink-free Git metadata reads in review-inputs and review-direct-supervisor, regression tests, and 0.38.26 companions (#951)"
---

# Change Brief: Harden review-inputs and supervisor bounded file reads

Operator authorized Decision Card `B1` following triage of open Aikido issue `Potential file inclusion attack via reading file` (`#951`) on `main` (`689888a5`). While `readApproved` (`readClosed`) already enforces `safePath`, `O_NOFOLLOW`, `nlink === 1`, and stability checks, two Git-metadata readers lack explicit no-follow, regular-file, and total-byte caps:

- `readText` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` lines 41-53) uses `openSync(file, constants.O_RDONLY)` without `O_NOFOLLOW`, regular-file verification, or an upper bound on accumulated `chunks` across loop iterations.
- `attributeFreeDiffStore` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs` lines 222-228) reads `.git` markers and `commondir` via `readFileSync` without a regular-file, symlink-free, or small-byte bound (`<= 4096` / `65536`).

## Goal

Enforce symlink-free (`O_NOFOLLOW`), regular-file, bounded-size reads in `readText` (`review-inputs.mjs`) and `attributeFreeDiffStore` (`review-direct-supervisor.mjs`), covered by focused regression tests, and synchronize `autonomous-implementation-review` (`0.38.25` -> `0.38.26`) / `autonomous-orchestration` (`1.28.25` -> `1.28.26`) mechanical companions before closing `#951`.

## Scope

- Update `readText` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` to open with `O_NOFOLLOW` (plus `lstatSync` symlink rejection on Windows), verify `isFile()`, and enforce a strict upper byte limit (`<= 65536` bytes total, failing closed if oversized or non-regular).
- Update `attributeFreeDiffStore` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs` to read `.git` marker and `commondir` through bounded regular-file, symlink-free checks (consistent with `worktreeGitArgs` / `readText`, and matching `attributeFreeDiffStore`'s `null`-fallback contract on invalid metadata).
- Add focused regression tests in `tests/review-git-safety.test.mjs` and `tests/review-direct-runtime.test.mjs` verifying rejection/fallback on symlinked and oversized `.git` / `commondir` / `config` / `packed-refs` targets (no new test suite file).
- Synchronize `autonomous-implementation-review` (`0.38.25` -> `0.38.26`) and `autonomous-orchestration` (`1.28.25` -> `1.28.26`) across all declared mechanical companions (`SKILL.md`, `.claude-plugin/marketplace.json`, `AGENTS.md` pin-only, `skills/autonomous-ai-agents/AGENTS.md`, `CHANGELOG.md`, docs, and packaging/docs/release-notes tests).

## Hard Invariants

- Never relax `readClosed`, `safePath`, `O_NOFOLLOW`, `nlink === 1`, or `attributeFreeDiffStore` fail-closed caching invariants.
- Keep `autonomous-implementation-review/SKILL.md` (`5,467` chars <= `5,800` warning / `6,499` cap), `review-inputs.mjs` (`< 46,000 B`), `review-direct-supervisor.mjs` (`< 46,000 B`), root `AGENTS.md` (`< 30,720 B`, `0 B` growth), `44` packaged files (`<= 45`), and `check:candidate` at `0` failures / `0` warnings / `0` `headroomAlerts`.
- Keep all Goal Contract gates green (`tests/review-git-safety.test.mjs`, `tests/review-direct-runtime.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run check:candidate -- --base origin/main --json`).

## Non-Goals

- No new test suite files, no `openspec-delivery` changes, no `AGENTS.md` line 89 / `tokenQualification` changes, and no relaxing `check-candidate-sinks.mjs` rules.

## Done Looks Like

- `readText` and `attributeFreeDiffStore` enforce bounded, symlink-free regular-file reads with regression tests, `autonomous-implementation-review` `0.38.26` companions and all gates pass with `0` warnings / `0` `headroomAlerts`, and `#951` is closed after archive + Aikido disposition readback.
