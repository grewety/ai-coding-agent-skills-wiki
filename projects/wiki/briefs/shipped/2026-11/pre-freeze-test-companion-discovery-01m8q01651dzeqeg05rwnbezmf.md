---
title: Observation — Pre-Freeze Discovery of Test-Coupled Version & Inventory Companions
type: brief
project: wiki
slug: pre-freeze-test-companion-discovery
change_id: pre-freeze-test-companion-discovery-01m8q01651dzeqeg05rwnbezmf
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/supervisor-dispatch.md
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 48a89aa
receipt_sha256: none
summary: "Promoted pre-freeze test-companion grep into pitfalls #20 and supervisor-dispatch"
---

# Observation: Pre-Freeze Discovery of Test-Coupled Version & Inventory Companions

## Context (`#118` `orca-environment-support` Phase 2 Telemetry)

During 3-way same-repo parallel execution (`#116`, `#118`, `#119`), `#118` froze its plan cleanly (`29ce65d5`) and completed its Phase 2 implementation (`706/709` tests passing), then hit two mechanical companion assertions in `npm test` outside its frozen `Goal Contract` `scope`:

1. `tests/claude-packaging.test.mjs:207` asserts that `docs/claude-reviewer.md` line 3 (`Install core skill <ver> from the optional autonomous-orchestration <ver> bundle.`) matches the bumped versions in `.claude-plugin/marketplace.json`.
2. `tests/well-known-skills.test.mjs:63` asserts the exact sorted file inventory array for `release-train-supervisor` (`references/orca.md`, `scripts/orca-driver-adapter.mjs`).

Because `Goal Contract` `scope` was already frozen, `#118` had to stash its Phase 2 draft and re-freeze `proposal.md` (`+$0.20` and `~5m` roundtrip), even though both files were 100% disjoint from sibling changes (`#116` edited only a standalone macOS paragraph at line 11 of `docs/claude-reviewer.md`, and `#119` added separate skill entries in `tests/well-known-skills.test.mjs`).

## Proposed Control-Plane & Product Improvements

1. **Supervisor Pre-Dispatch Check (`runbooks/supervisor-dispatch.md` / `pitfalls.md`):** Before sealing/dispatching any brief that modifies or adds files under `skills/**`, check `PROJECT.md` `parallel_companions` AND grep `tests/` for literal assertions referencing the modified skill directory names or bundle versions (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `docs/claude-reviewer.md`), including all triggered mechanical companions in `scope_paths` up front.
2. **Product-Side Companion Allowlist (`direct-driver-autopilot-zero-cost-closure-and-headroom`):** Folded `docs/claude-reviewer.md` (paired version-pin line) and `tests/well-known-skills.test.mjs` (per-package file inventory) into `PROJECT.md` `parallel_companions` and into the implicit mechanical companion allowlist in `direct-driver` so Drivers never need a mid-Phase-2 re-freeze for deterministic version/inventory sync assertions.
