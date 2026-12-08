---
title: Change Brief — OpenSpec Delivery File Headroom, Spec Trim, and CLI Ergonomics
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-file-headroom-and-cli-ergonomics
change_id: openspec-delivery-file-headroom-and-cli-ergonomics-01m9a4npy1j93xpw0mk18fh4a5
github_issue: "#321"
lane: shipped
status: shipped
stage: implementing
next_action: Driver W21-B executing in linked worktree
track: loop-improvement
priority: 88
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, scripts/run-readonly-review.mjs, scripts/archive-change.mjs, scripts/check-candidate.mjs, tests/run-readonly-review.test.mjs, tests/check-candidate.test.mjs, tests/pr-watch-snapshot.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: openspec-integration, delivery-wiki, worktree-readonly-review, pr-watch-snapshot
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: ff47cf4
receipt_sha256: none
prs: "322, 323, 324"
summary: "Wave 21 shipped 6-shard Windows/3-shard macOS CI + 3-way delivery-operations test split (#322), zero repo headroom alerts + CLI --help + review guards (#323), combined archive (#324), and wiki wave-recap commit_paths + pitfalls audit parity (931e394)"
---

# Change Brief: OpenSpec Delivery File Headroom, Spec Trim, and CLI Ergonomics

## Goal

Eliminate ALL 3 remaining headroom alerts across the entire repository (`0` alerts in `check:candidate` and `wave-plan --readiness-lint`) and close the Wave 20 CLI ergonomics & defensive hardening findings:
1. **Relieve `openspec-delivery` `49/50` (`98%`) file-cap alert:** Consolidate 4–6 small cohesive internal helper scripts or references inside `skills/software-development/openspec-delivery/` to **`<= 44/50` files** (`< 90%` of the 50-file cap) while keeping EVERY script strictly `< 46,000 B` (`0` `script_bytes` alerts), bumping `openspec-delivery` and `software-development` bundle patch versions with synchronized mechanical companions.
2. **Relieve the last 2 `86%` spec-size alerts:** Non-lossily tighten prose/redundancy in `openspec/specs/delivery-wiki/spec.md` (`38,794 B -> <= 36,000 B`) and `openspec/specs/openspec-integration/spec.md` (`38,582 B -> <= 36,000 B`) without weakening any requirement or scenario.
3. **CLI `--help` parity & `run-readonly-review.mjs` defensive hardening:**
   - Add clean `--help` usage output (exit `0`) to `scripts/archive-change.mjs`, `scripts/check-candidate.mjs`, and `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs`.
   - Harden `scripts/run-readonly-review.mjs` per Wave 20 Claude Opus 5.5 R1 low advisories and live Windows `MAX_PATH` finding: guard `args.indexOf("--permission-mode")` and `args.indexOf("--tools")` with `need(index >= 0)` before indexing, prefix `nativeSupervisor` with `\\?\` on `win32` when path length `>= 240` so long worktree paths never fail Python `MAX_PATH`, and either refuse `--allow-dirty` on the no-Bash direct Windows Claude transport or adjust prompt wording cleanly so instructions never contradict tool capabilities.

## Problem Statement

After Wave 20 cleared all `script_bytes` headroom alerts across the repository, only 3 headroom alerts remain (`wave-plan --readiness-lint`):
- `skills/software-development/openspec-delivery`: `49/50` files (`98%` — 1 file from hard failure!)
- `openspec/specs/delivery-wiki/spec.md`: `38,794 / 45,000 B` (`86%`)
- `openspec/specs/openspec-integration/spec.md`: `38,582 / 45,000 B` (`86%`)
Additionally, Wave 20 observed that `archive-change.mjs`, `check-candidate.mjs`, and `pr-watch-snapshot.mjs` exit 1 on `--help`, and `run-readonly-review.mjs` hit a `261`-char Windows `MAX_PATH` limit from a long worktree and lacked `indexOf >= 0` guards before mutating `args`.

## Scope

1. **`openspec-delivery` file consolidation (`<= 44/50` files, every script `< 46,000 B`):**
   - Merge small closely related internal scripts/references inside `skills/software-development/openspec-delivery/` while preserving all public CLI entry points, exports, behavior, tests, and packaging inventories (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/*`).
2. **Non-lossy spec headroom trim:**
   - Tighten `openspec/specs/delivery-wiki/spec.md` and `openspec/specs/openspec-integration/spec.md` strictly below `36,000 B` while preserving all normative requirements and scenario contracts (`openspec validate --all --strict`).
3. **CLI `--help` & `run-readonly-review.mjs` hardening:**
   - Add `--help` (exit `0`) to `scripts/archive-change.mjs`, `scripts/check-candidate.mjs`, and `pr-watch-snapshot.mjs` with unit tests.
   - Harden `scripts/run-readonly-review.mjs` (`need(idx >= 0)` guards on `--permission-mode` / `--tools`, Windows `\\?\` long-path handling for `nativeSupervisor`, and clean no-Bash direct Windows Claude `--allow-dirty` / prompt handling) with unit tests in `tests/run-readonly-review.test.mjs`.

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` AND `wave-plan --readiness-lint` report **ZERO** headroom alerts across the entire repository (`openspec-delivery <= 44/50` files, every script `< 46,000 B`, every spec `< 37,000 B`).
- Zero behavioral, security, path-containment, or read-only worktree immutability regressions.
- Does not touch `.github/workflows/verify-skills.yml`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/delivery-operations*.test.mjs`, or `openspec/specs/native-test-scheduling` (100% disjoint from sibling Wave 21 brief `ci-6win-3mac-sharding-and-delivery-ops-test-split-01m9a4npvn25ec6fhgtaf7qwbx`).

## Non-Goals

- Changing CI workflow sharding or splitting `tests/delivery-operations.test.mjs`.

## Done Looks Like

- `wave-plan --project all --readiness-lint --json` shows `headroomAlerts: []` (**ZERO** alerts across the entire repo!).
- `--help` exits `0` on `archive-change.mjs`, `check-candidate.mjs`, `pr-watch-snapshot.mjs`, and `run-readonly-review.mjs`.
- All targeted tests, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and 3-OS CI pass cleanly with `0` Aikido threads.
