---
title: Change Brief — Port OpenSpec 2.4 Readiness Parity into Operational Wiki Runtime
type: brief
project: wiki
slug: vault-openspec-readiness-parity-port
change_id: vault-openspec-readiness-parity-port-01m9prjchaczyf1kdwmhjhq93q
github_issue: null
lane: later
status: brief
priority: 60
depends_on: none
scope_paths: scripts/lib.mjs, scripts/scaffold.mjs, scripts/wiki.mjs, scripts/wiki-overlap.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki-check.mjs, scripts/wiki.test.mjs, runbooks/supervisor-dispatch.md
scope_specs: none
updated: 2026-12-13
---

# Change Brief: Port OpenSpec 2.4 Readiness Parity into Operational Wiki Runtime

## Goal

Port the complete OpenSpec 2.4 readiness suite from `wiki-delivery-sync` into this operational wiki's forked `scripts/` runtime and `runbooks/supervisor-dispatch.md` while keeping `scripts/session-rotation.mjs` and all vault-specific rotation/handover features intact.

## Prerequisites

Shipped upstream in `grewety/ai-coding-agent-skills` (plus `vault-external-openspec-store-port-01m9ppadf07b7hcc5ezvay0w0z` in `projects/wiki`):
1. `openspec-pointer-bindings-references-and-relationship-health-01m9prjc66b1h94nyd3f205e5q`
2. `openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb`
3. `openspec-custom-schemas-presets-and-change-metadata-readiness-01m9prjcbz7repk5qcspeqgwwj`
4. `openspec-lifecycle-hooks-trust-and-supervisor-safeguards-01m9prjcej0czg5hcwk5z4sgg6`

## Scope

1. **Store Pointers, Dedicated Bindings & Relationship Health (`scripts/lib.mjs`, `scripts/scaffold.mjs`, `scripts/wiki.mjs`, `scripts/wiki-overlap.mjs`):**
   - Port config-only `openspec/config.yaml` `store:` pointer resolution (`store: <id>` and `store: { id, checkout: shared | dedicated }` via `openspec/.local/store-checkout.yaml`), `references:` availability checks, `bothShapesPointer` / `inertPointerDeclarations` diagnostics, and OpenSpec `>= 2.4.0` version readiness probes.
2. **Nested Capability Specs, Capability Retirement & Dual-Root Drift Audit (`scripts/wiki-wave-recap.mjs`, `scripts/wiki-check.mjs`):**
   - Port multi-segment `area/capability` spec keys, dual-root `(code_head + store_head)` external-store spec-drift auditing, and `retire_capabilities: true` handling into `scripts/wiki-wave-recap.mjs` and `scripts/wiki-check.mjs`.
3. **Custom Schemas, Linked Presets, `.openspec.yaml` 2.4 & Lifecycle Trust Pinning (`scripts/wiki-overlap.mjs`, `scripts/wiki.mjs`, `runbooks/supervisor-dispatch.md`):**
   - Port scaffold-safe / custom-schema `readOpenSpecChangeScope`, `.openspec.yaml` 2.4 metadata checks (`preset`, `skip_specs`, `retire_capabilities`, `initiative`, `x-*`, unknown-key & nested-change-folder diagnostics), and read-only `lifecycle:` inspection + `trusted_lifecycle_sha256` governance rules.
4. **Offline Vault Tests (`scripts/wiki.test.mjs`):**
   - Add deterministic offline regression tests covering every ported OpenSpec 2.4 capability alongside existing in-repo and session-rotation suites.

## Hard Invariants

- `scripts/session-rotation.mjs` and all vault-specific rotation/handover features stay untouched.
- Standard in-repo OpenSpec projects (`ai-coding-agent-skills`) behave identically.
- Public-repo hygiene: zero machine-local paths or usernames in tracked files; `node scripts/wiki-check.mjs --strict` and `node --test scripts/wiki.test.mjs` pass cleanly.

## Non-Goals

- Replacing the vault's forked `scripts/` runtime with an unported upstream copy that drops `session-rotation.mjs`.

## Done Looks Like

- This operational wiki verifies and supervises any OpenSpec 2.4 project—in-repo, zero-footprint external `--store`, pointer/dedicated-checkout bound store, multi-store `references:`, nested capability specs, custom schemas/presets, `skip_specs` / `retire_capabilities`, and `lifecycle:` hooks—with full offline test coverage.
