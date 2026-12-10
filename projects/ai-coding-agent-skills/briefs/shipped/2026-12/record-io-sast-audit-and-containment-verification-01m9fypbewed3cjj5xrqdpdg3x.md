---
title: Change Brief — Audit Record-IO File-Read Sinks and Verify Containment Parity (#358)
type: brief
project: ai-coding-agent-skills
slug: record-io-sast-audit-and-containment-verification
change_id: record-io-sast-audit-and-containment-verification-01m9fypbewed3cjj5xrqdpdg3x
github_issue: 358
prs: "#520, #521"
lane: shipped
status: shipped
stage: pr-checks
next_action: "Watching PR #520 CI and Aikido checks (#358)"
worktree_head: aaa4beaac4c033b4930af2d1d782c29caf0601cf
track: security
priority: 80
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs, tests/record-io-containment.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: acd3dbf1a8f8df15948520610831188f9744776e
receipt_sha256: none
summary: "Audit Record-IO File-Read Sinks and Verify Containment Parity (#358)"
---

# Change Brief: Audit Record-IO File-Read Sinks and Verify Containment Parity (#358)

## Goal

Resolve open Aikido SAST issue [#358](https://github.com/grewety/ai-coding-agent-skills/issues/358) (*Potential file inclusion attack via reading file* referencing `skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs` lines 108, 176, and 4 more) based on live codebase verification:

1. **Audit all file-read / descriptor-open sinks across both mirrored copies of `record-io.mjs`:**
   - Live inspection on `7c8270b1` confirmed `record-io.mjs` (`12,880 B`, byte-identical across `release-train-supervisor/scripts/record-io.mjs` and `wiki-delivery-sync/scripts/record-io.mjs`) already applies `assertContainedPath`, `O_NOFOLLOW`, `fstatSync` identity/nlink checks, and bounded size limits in `readBytes`.
   - Inspect every `openSync`, `readSync`, `lstatSync`, `readdirSync`, and `realpathSync` call across `record-io.mjs` (and check `scripts/check-candidate.mjs` `script_sast_sinks`) to determine whether any sink still lacks explicit containment or whether all 6 Aikido locations are already remediated/shifted from pre-hardening line numbers.
2. **Harden any remaining uncontained sink (keeping both copies byte-identical) and strengthen `tests/record-io-containment.test.mjs`:**
   - Add regression tests proving traversal paths, symlink leaves, cross-directory targets, and oversized records are rejected fail-closed at every `record-io.mjs` entry point (`readBytes`, `readPrivateJson`, `publishBytes`, `recoverPublishedStage`, `unlinkPublishedStage`).
   - Document exact sink-by-sink verification evidence in `design.md` so `#358` can be closed cleanly (and any residual static-taint false positive dispositioned transparently in Aikido).
3. **Author OpenSpec artifacts (`scope_specs: none`)** under `openspec/changes/record-io-sast-audit-and-containment-verification-01m9fypbewed3cjj5xrqdpdg3x/`.

## Scope

1. Audit and (if needed) harden both byte-identical copies of `record-io.mjs` (`skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs` and `skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs`).
2. Expand containment regression coverage in `tests/record-io-containment.test.mjs`.
3. Author OpenSpec artifacts under `openspec/changes/record-io-sast-audit-and-containment-verification-01m9fypbewed3cjj5xrqdpdg3x/`.

## Hard Invariants

- Both copies of `record-io.mjs` (`release-train-supervisor` and `wiki-delivery-sync`) MUST remain 100% byte-identical.
- Pass `check-candidate.mjs` `script_sast_sinks` with zero warnings and preserve owner-private custody guarantees across Linux, macOS, and Windows.
- Do NOT touch `skills/autonomous-ai-agents/**`, `tests/terminal-adapters.test.mjs`, or `openspec/specs/**` (100% disjoint from sibling `#355`).

## Non-Goals

- Changing `wiki.mjs` CLI commands or `record-io.mjs` public export signatures.

## Done Looks Like

- Sink-by-sink audit and regression tests in `tests/record-io-containment.test.mjs` verify every file-read path in `record-io.mjs` is fail-closed and contained.
- `node --test tests/record-io-containment.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs` pass cleanly, enabling verified closeout of `#358`.
