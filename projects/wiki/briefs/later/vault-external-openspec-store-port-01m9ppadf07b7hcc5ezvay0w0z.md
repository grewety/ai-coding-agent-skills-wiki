---
title: Change Brief — Port External OpenSpec Store Support into Vault Runtime
type: brief
project: wiki
slug: vault-external-openspec-store-port
change_id: vault-external-openspec-store-port-01m9ppadf07b7hcc5ezvay0w0z
github_issue: null
lane: later
status: brief
priority: 70
depends_on: none
scope_paths: scripts/lib.mjs, scripts/scaffold.mjs, scripts/wiki.mjs, scripts/wiki-overlap.mjs, scripts/wiki-check.mjs, scripts/wiki.test.mjs, runbooks/supervisor-dispatch.md
scope_specs: none
updated: 2026-12-13
---

# Change Brief: Port External OpenSpec Store Support into Vault Runtime

## Goal

Port the external `openspec store` support from `wiki-delivery-sync` (upstream brief `external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd` in `projects/ai-coding-agent-skills`) into this operational wiki's forked `scripts/` runtime and `runbooks/supervisor-dispatch.md` while keeping `scripts/session-rotation.mjs` and all vault-only features intact.

## Prerequisite

- Upstream brief `external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd` has shipped in `grewety/ai-coding-agent-skills`. (Cross-project prerequisite; kept in body because `depends_on` only links briefs within `projects/wiki`.)

## Scope

1. Port external-store binding (`openspec_store` in `PROJECT.md` and/or `_meta/local.md`), `openspec store list --json` resolution, `wiki-overlap.mjs` external-store `readOpenSpecChangeScope` / `probeRepoHeadroom` / `lintNextBriefs` behavior, and `reconcile` / `doctor` handling into `scripts/`.
2. Update `runbooks/supervisor-dispatch.md` with the external-store `--store <id>` dispatch and `review-direct-worktree.mjs` notes.
3. Add offline tests in `scripts/wiki.test.mjs` covering external-store bindings, overlap checks with active zero-footprint worktrees, and regression parity for standard in-repo OpenSpec projects (`ai-coding-agent-skills`).

## Hard Invariants

- `scripts/session-rotation.mjs` and all vault-specific rotation/handover features stay untouched.
- Standard in-repo OpenSpec projects (`ai-coding-agent-skills`) behave identically.
- Public-repo hygiene: no machine-local paths or usernames in tracked files; `node scripts/wiki-check.mjs --strict` and `node --test scripts/wiki.test.mjs` pass.

## Non-Goals

- Replacing the vault's forked runtime with an unported upstream upgrade that would drop `session-rotation.mjs`.

## Done Looks Like

- This operational wiki can register and supervise a forked foreign repository using an external `openspec store` with zero files created inside the foreign repository, and `wiki-check` + `wiki.test.mjs` pass cleanly.
