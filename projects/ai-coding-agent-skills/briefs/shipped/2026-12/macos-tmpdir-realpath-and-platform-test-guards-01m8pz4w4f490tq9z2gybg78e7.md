---
title: Change Brief — Native macOS Test-Suite Portability (/private/tmp Realpath & Platform Worker Guards)
type: brief
project: ai-coding-agent-skills
slug: macos-tmpdir-realpath-and-platform-test-guards
change_id: macos-tmpdir-realpath-and-platform-test-guards-01m8pz4w4f490tq9z2gybg78e7
github_issue: 126
lane: shipped
status: shipped
stage: finishing
prs: "130, 131"
worktree_head: 1bd54e58eb0e5a98136d765db66ffdf7f601a540
next_action: "Rebase onto b917342a, refresh macOS witness + candidate review, and merge Implementation PR + Closure PR (Fixes #126)"
depends_on: macos-native-skill-qualification-01m8fg1yy53ph8jweg2vj8zns5
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts, skills/autonomous-ai-agents/autonomous-implementation-review/references/review-candidate.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, docs/configurable-backends.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/claude-installation.md, docs/worker-runtime.md, docs/openspec-workflow.md, docs/delivery-operations.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/macos-qualification, openspec/specs/exclusive-worker-runtime, openspec/specs/contained-independent-review, tests/agent-setup.test.mjs, tests/bounded-worker.test.mjs, tests/delivery-preflight.test.mjs, tests/delivery-runtime-setup.mjs, tests/direct-edit-custody-fixtures.mjs, tests/gate-capture.test.mjs, tests/git-fixture-template.mjs, tests/implementer-claims.test.mjs, tests/implementer-runtime.test.mjs, tests/implementer-sandbox.test.mjs, tests/item55-pr-fix-lineage.test.mjs, tests/low-touch-delivery.test.mjs, tests/low-touch-review.test.mjs, tests/openspec-integration.test.mjs, tests/planning-boundary.test.mjs, tests/protected-finish.test.mjs, tests/review-command-fixture.mjs, tests/review-direct-fixture.mjs, tests/review-direct.test.mjs, tests/review-git-safety.test.mjs, tests/review-incremental.test.mjs, tests/run-implementer.test.mjs, tests/terminal-adapters.test.mjs, tests/test-shards.mjs, tests/worker-handoff.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/fixture-durations.json
scope_specs: macos-qualification, exclusive-worker-runtime, contained-independent-review
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: 22745b85128579454bda6be4b0d3d6514314884a
receipt_sha256: 7c610be203f037b177c27c4d255ef35eb4a0fe34187ba36feb35237af22cceaf
summary: "Shipped native Apple Silicon macOS full-suite portability (667 pass, 0 fail, 38 Linux-only skips under both /tmp and /private/tmp; 720 pass on Linux) and XNU original-child no-fork Direct-CLI supervision fix (156/156 Pages parity, 12.18 USD settled)"
---

# Change Brief: Native macOS Test-Suite Portability (`/private/tmp` Realpath & Platform Worker Guards)

## Goal

Bring the full `npm test` suite (`703` tests) to **100% pass (`0` failures)** on native Apple Silicon macOS (`darwin` `arm64`) without weakening any Linux containment safeguard, resolving the two concrete portability gaps uncovered empirically during [[macos-native-skill-qualification-01m8fg1yy53ph8jweg2vj8zns5]] (`#116`). **Fail-closed alternative:** keep `bounded-worker` failing closed on non-Linux hosts (`process.platform !== 'linux'`) rather than emulating Linux `/proc` / `prlimit` semantics unsafely on macOS, and explicitly skip Linux-kernel-specific `bounded-worker` execution tests on `darwin` while testing the fail-closed non-Linux refusal path directly.

## Empirical Evidence (Collected Live in `#116` on `macOS 26.7.3` `arm64`, Node `22.22.1`)

1. **Symlinked `TMPDIR` (`/tmp -> /private/tmp`) Alias Failures (`91` Test Failures):**
   - Under macOS's default symlinked `/tmp` (`-> /private/tmp`), `npm test` passed `497/703` tests (`193` failed, `13` skipped). Re-running with canonical `/private/tmp` immediately raised passes to **`588/703`** (`+91` passing tests, `102` remaining failures), proving that workspace/containment helpers and test fixtures comparing un-canonicalized `mkdtempSync(path.join(os.tmpdir(), ...))` paths against `git rev-parse --show-toplevel` or `fs.realpathSync` trip false path-mismatch errors on macOS.
2. **Unconditional Linux-Only `bounded-worker` Tests on `darwin` (`102` Remaining Test Failures):**
   - The `bounded-worker` supervisor intentionally refuses non-Linux platforms (`process.platform !== 'linux'`), yet test suites invoke `bounded-worker` lifecycle paths unconditionally on `darwin` instead of gating Linux-kernel-only tests (`{ skip: process.platform !== 'linux' }`) alongside a dedicated `darwin`/`win32` fail-closed refusal assertion.

## Scope

1. **Canonicalize Disposable Temp Fixture Roots (`realpathSync.native` / `realpathSync` in `tests/`):**
   - Normalize temporary workspace, clone, and test fixture roots created from `os.tmpdir()` / `TMPDIR` across the affected `tests/` helpers and test files (leaving `openspec-delivery`'s strict canonical-path rejection invariant intact, since all `93` `/tmp`-only failures already passed under canonical `/private/tmp` in `#116`) so macOS `/var/folders/...` -> `/private/var/folders/...` and `/tmp` -> `/private/tmp` symlinks never cause false fixture-setup mismatches.
2. **Platform-Aware Test Gating for Linux-Only `bounded-worker` Suites (`tests/`):**
   - Gate Linux-only `bounded-worker` integration tests with `{ skip: process.platform !== 'linux' && 'bounded-worker requires Linux' }`, while adding explicit cross-platform unit tests proving `bounded-worker` deterministically refuses `darwin` and `win32` with an actionable error message and zero partial state.
3. **Re-Verify on Designated Apple Silicon macOS Runner & Update Qualification Matrix:**
   - Re-run `npm test` (both default `TMPDIR=/tmp/...` and canonical `/private/tmp/...`), `npm run build`, and `npm run install:local` inside an isolated disposable root on the Apple Silicon macOS runner (`arm64`) to prove `0` failures, and update `docs/configurable-backends.md`, `docs/claude-reviewer.md`, and `openspec/specs/macos-qualification/spec.md`.

## Hard Invariants

- Never relax `separate(repo, workspace)` symlink-escape protection or Linux `bounded-worker` process/resource containment.
- Preserve host profiles and directories on the macOS runner (ephemeral `/tmp` verification only, quarantined via `mv`).

## Done Looks Like

- `npm test` exits `0` (`0` failures) on both Linux (`x86_64` / WSL2) and native Apple Silicon macOS (`darwin` `arm64`) under both default `/tmp` and `/private/tmp`.
