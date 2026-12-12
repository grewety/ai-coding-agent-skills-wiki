---
title: Change Brief — Port wave-closeout drift audit into the vault wave-recap runtime
type: brief
project: wiki
slug: vault-wave-recap-drift-audit-port
change_id: vault-wave-recap-drift-audit-port-01m9nwz7xe0skna4h7admp09bd
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W-wiki-A porting drift audit into scripts/wiki-wave-recap.mjs
priority: 90
depends_on: none
scope_paths: scripts/wiki-wave-recap.mjs, scripts/wiki.mjs, scripts/wiki.test.mjs, runbooks/supervisor-dispatch.md
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 828eac2
receipt_sha256: none
summary: "Ported the wave-closeout spec-vs-code drift audit (wiki-delivery-sync 1.17.0, PR #875) into the vault's forked wave-recap runtime; session rotation untouched"
---

# Change Brief: Port wave-closeout drift audit into the vault wave-recap runtime

## Goal

Make the wave-closeout spec-vs-code drift audit available in this vault. The audit shipped in `grewety/ai-coding-agent-skills` PR #875 (`wiki-delivery-sync` 1.17.0, change `wave-closeout-spec-code-drift-audit-01m9nq5y2gyb26jarm95v28pht`). The vault runs its own forked runtime (unmanaged: no `scripts/runtime-manifest.json`), and that fork carries the session-rotation features that `AGENTS.md` requires. A full upgrade would drop those features, so this port adds only the drift-audit step to the vault's `scripts/wiki-wave-recap.mjs` and `wave-recap` CLI. The operator chose this path (Decision Card B1, 2026-12-12).

This brief consolidates the governance observation `wave-governance-observation-01m9krs900ghq2wr3t3stkwgnw`, which is deleted on claim.

## Scope

1. Port the 1.17.0 drift-audit behavior into the vault's `wave-recap`:
   - Derive the touched capability set from the wave's shipped briefs' `scope_specs`, ignoring `none`. Add an explicit opt-in `--all-specs` sweep.
   - Emit per-capability read-only audit request packets, bound to the product commit.
   - Ingest a reviewer findings JSON file (`spec-ahead`, `code-ahead`, `contradiction`, with validated repo-relative citations on both the spec side and the implementation side).
   - Write findings into the recap.
   - With `--write-briefs`, promote only confirmed, cited findings into Later briefs, deduplicated against `now`/`next`/`later`.
2. Match the 1.17.0 flag names and JSON shapes where the vault's CLI shape allows, so the documented Supervisor step in `release-train-supervisor` 1.15.0 (`references/self-improvement-loop.md`) works unchanged.
3. Update `wave-recap` help text, and the `runbooks/supervisor-dispatch.md` §8 closeout step with one short line.
4. Add offline tests in `scripts/wiki.test.mjs` for:
   - touched-set derivation, including `none` and shared keys
   - `--all-specs`
   - the zero-finding no-op
   - unconfirmed findings being skipped
   - deduplication across Now, Next and Later
   - invalid citations and invalid finding types being rejected

## Hard Invariants

- Read-only on the product repository; the audit never edits specs or code.
- Existing `wave-recap` behavior, output and tests are unchanged when no drift flags or files are supplied.
- Session rotation (`scripts/session-rotation.mjs`, `wave-plan --emit-rotation` / `--pointer`) and every other vault-only feature are untouched.
- Anti-self-perpetuation: zero findings means zero briefs.
- Public-repo hygiene: no machine-local paths or usernames in tracked files. `node scripts/wiki-check.mjs` and `node --test scripts/wiki.test.mjs` pass.

## Non-Goals

- Upgrading the vault runtime, adding a runtime ownership manifest, or establishing a baseline (separate future decision).
- Moving vault-only features into `wiki-delivery-sync`.

## Done Looks Like

- `node scripts/wiki.mjs wave-recap ...` supports the drift-audit flags, and the next wave closeout can run the audit for its touched capabilities.
- Wiki CI (`wiki-check`) passes on Linux, macOS and Windows.
