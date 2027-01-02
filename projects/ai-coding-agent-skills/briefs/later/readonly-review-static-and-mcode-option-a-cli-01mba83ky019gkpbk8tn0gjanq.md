---
title: Change Brief — Integrate static zero-tool Claude and mcode Option A routes into run-readonly-review.mjs and stage Windows CLI installs in TEMP
type: brief
project: ai-coding-agent-skills
slug: readonly-review-static-and-mcode-option-a-cli
change_id: readonly-review-static-and-mcode-option-a-cli-01mba83ky019gkpbk8tn0gjanq
github_issue: null
scope_paths: scripts/run-readonly-review.mjs, scripts/install-local-skills.mjs, scripts/install-local-skills-helpers.mjs, docs/claude-reviewer.md, tests/review-direct-runtime.test.mjs, tests/review-candidate.test.mjs
scope_specs: contained-independent-review
lane: later
status: brief
stage: brief
priority: 22
prs: []
next_action: Ready for brief review and promotion when prioritizing review-CLI reliability
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Integrate static zero-tool Claude and mcode Option A routes into run-readonly-review.mjs and stage Windows CLI installs in TEMP

> Wave 65 retrospective salvage brief (observed across `#1301`, `#1289`, `#1300`).

## Goal

1. **Salvage static zero-tool Claude + `mcode` Option A second-opinion packet builder into `scripts/run-readonly-review.mjs`:**
   - Fix Linux `--client claude --host-auth` worktree review failures (`Worktree review client failed (exit, status 1)`) and support an explicit `--static-tools-disabled` (or `--mode static`) option plus a first-class `--client mcode --model minimax/MiniMax-M4` Option A (`--mode lightweight --no-ptc --permission smart --output-schema`) route that hashes the immutable `patch.diff` (`patchSha256`), validates unchanged worktree HEAD/cleanliness before & after, enforces strict JSON schema without conflicting inner prompt field lists, and supports `--prior-findings` / `--delta` for R2/R3 rounds.
2. **Stage Windows `@grewety/delivery-wiki` tarball installs in `$env:TEMP`:**
   - Provide a deterministic helper in `scripts/install-local-skills.mjs` (or a CLI sync helper) that copies packed `.tgz` tarballs out of WSL UNC paths (`\\wsl.localhost\...` / `C:/wsl.localhost/...`) into `$env:TEMP` before invoking Windows `npm install -g`, deleting the staged tarball after verification (preventing `ENOENT -4058`).

## Scope

- `scripts/run-readonly-review.mjs`, `scripts/install-local-skills.mjs`, `scripts/install-local-skills-helpers.mjs`, `docs/claude-reviewer.md`, `tests/review-direct-runtime.test.mjs`, `tests/review-candidate.test.mjs`.

## Hard Invariants

- Never pass `--permission off` or `mcode exec review` on `mcode`; preserve zero tools (`--tools ""` / `--mode lightweight`) and verify clean unchanged checkout before and after review.
- Keep `ANTHROPIC_API_KEY` unset for `--host-auth` OAuth invocations; never weaken existing `run-readonly-review.mjs` containment checks.

## Non-Goals

- Changing `host.json` default primary reviewer or modifying `openspec/specs/local-skill-installation/spec.md`.

## Done Looks Like

- `run-readonly-review.mjs` natively executes both static zero-tool `claude-opus-5-6` and `mcode` Option A (`minimax/MiniMax-M4`) second-opinion reviews with deterministic JSON schema validation and zero ad-hoc `node -e` wrappers, and Windows CLI tarball sync succeeds from WSL2 without UNC `ENOENT`.
