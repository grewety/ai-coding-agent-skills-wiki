---
title: Change Brief — Single Local Pre-Review Candidate Self-Gate (check:candidate)
type: brief
project: ai-coding-agent-skills
slug: pre-review-candidate-self-gate
change_id: pre-review-candidate-self-gate-01m993ak0h7p8hvx9bcp13gzar
github_issue: 278
prs: "280, 281, 282, 283"
lane: shipped
status: shipped
stage: archive-pending
worktree_head: 6d802fbd2a6f4c4c293340a55e381d480a8a4f58
next_action: "PR #282 merged at 6d802fb; pending Wave 14 combined archive PR"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/check-candidate.mjs, tests/check-candidate.test.mjs, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/preflight-gates.md
scope_specs: delivery-preflight-automation
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 29c0fbdd12917bb0a5a9869d55d1534d348e855b
receipt_sha256: none
summary: "Single Local Pre-Review Candidate Self-Gate (check:candidate)"
---

# Change Brief: Single Local Pre-Review Candidate Self-Gate (`check:candidate`)

## Goal

Add a fast (`< 15s`) deterministic local self-gate (`node scripts/check-candidate.mjs` / `npm run check:candidate`) that Drivers run **before** launching any paid cross-family review or opening a PR, catching mechanical packaging, cap, version-sync, shared-script parity, and export-preflight regressions on the first try.

## Problem Statement

Across Waves 11–13, preventable mechanical defects caused costly review roundtrips and 25-minute CI retries:
- Wave 11A (PR #266): Ubuntu CI failed *after* passing R2 review due to `SKILL.md > 6500` chars, two missing contract phrases, and a transitive script-ref pin (`launch.mjs`).
- Wave 13 (#274): `claude-opus-5-5` burned 3 rounds (`~$2.89`, ~25 min) discovering `review-preflight.mjs` false rejections on repo docs, scripts, and simulated Linux `/tmp` that a whole-repo differential check against `origin/main` catches locally in ~2 seconds.

## Scope

1. Implement `scripts/check-candidate.mjs` emitting structured JSON (and failing non-zero on violations) checking:
   - Skill package file caps (`<= 50` files, warning at `>= 46`), `SKILL.md` character caps (`< 6500`, warning at `>= 5800`), script byte caps (`< 55000`, warning at `>= 49500`), and spec byte caps (`<= 45000`, warning at `>= 38250`),
   - Byte-identical shared-script parity across packages (`agent-discovery.mjs`, `agent-configuration.mjs`, `low-touch-policy.mjs`, `record-io.mjs`),
   - Transitive script-reference integrity (`tests/delivery-runtime.test.mjs` invariant),
   - Version synchronization across `.claude-plugin/marketplace.json`, `SKILL.md`, `README.md`, `docs/`, and packaging tests,
   - Whole-repo `checkExportHostPaths` smoke verification over all changed files and `tests/` (under both native host and simulated Linux `/tmp`),
   - `openspec validate --all --strict`, `validate:openspec --require-issue`, `npm run build`, and `npm run test:hermes:parity` (`addedFindings === 0`).
2. Add unit tests in `tests/check-candidate.test.mjs` covering pass, hard-fail, and `>= 85–90%` headroom warning reporting.
3. Document the mandatory pre-review self-gate step in `skills/software-development/openspec-delivery/SKILL.md` and `references/preflight-gates.md` (keeping `openspec-delivery <= 50` files).

## Hard Invariants

- Strictly read-only with respect to Git history and tracked source files (never mutates tracked files).
- Preserves `openspec-delivery <= 50` files (`49 -> 50` max, or reuse an existing reference file if `50/50`) and `autonomous-implementation-review <= 50` files.
- Completes locally in `< 15s` on Windows/macOS/Linux.

## Non-Goals

- Replacing full `npm test` or independent cross-family review.

## Done Looks Like

- `node scripts/check-candidate.mjs --json` runs cleanly in `< 15s`, reports structured cap/headroom warnings and hard failures, and catches all Wave 11A/13-class regressions locally before review launch.
- Full 3-OS CI, `verify`, and Aikido pass cleanly.
