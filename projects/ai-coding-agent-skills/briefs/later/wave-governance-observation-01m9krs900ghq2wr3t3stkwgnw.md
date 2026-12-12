---
title: Wave feedback — governance observation
type: brief
project: ai-coding-agent-skills
slug: wave-governance-observation
change_id: wave-governance-observation-01m9krs900ghq2wr3t3stkwgnw
github_issue: null
lane: later
status: observation
gate: human-required
track: loop-improvement
updated: 2026-12-12
---

# Wave feedback — governance observation

Review the prospective governance change.

Wave wave-2026-12-12-w121 recorded 1 event(s).
Verification record: waves/wave-2026-12-12-w121-verification.json (SHA-256 86304beec6973409e1bd25e9ba846ca8ab24aed5bd98840d1a7e6b1d420368e1)
Friction log: waves/wave-2026-12-12-w121-friction.json (SHA-256 a0b877b2e33f989e05f569e7b35fdf157e65941ec3f3ffac9e450228360802c4)

## Observation

This vault runs a legacy wiki runtime baseline: `node scripts/wiki.mjs upgrade --root <vault> --dry-run` reports `baseline.status: legacy` and installed `skill_version: 1.8.1`. The product skill `wiki-delivery-sync` is now 1.17.0. The spec-vs-code drift audit shipped in Wave 121 (`wave-closeout-spec-code-drift-audit-01m9nq5y2gyb26jarm95v28pht`, PR #875) adds `wave-recap` drift request/ingest support. The vault's own `scripts/wiki-wave-recap.mjs` lacks that support, so the audit is unreachable from this vault until the runtime is upgraded.

The upgrade path (`upgrade --establish-baseline`, then preview and confirm) would also reconcile the customized policy files (`AGENTS.md`, `_meta/voice.md`, `GLOSSARY.md`). That makes it an operator decision, not a Supervisor default.

## Upgrade preview (2026-12-12, operator chose A1)

- `upgrade --dry-run --establish-baseline` stops with the conflict `Missing or invalid runtime ownership manifest`, both from the vault runtime and from the installed `wiki-delivery-sync` 1.17.0. The vault has no `scripts/runtime-manifest.json`, so it is unmanaged, not a legacy-managed 1.8.1 vault.
- `doctor --json` reports the baseline check as fail and every other check as ok or warn (`wiki-check` passes with 0 failures).
- Every shared script differs from 1.17.0:
  - `wiki.mjs`: 91,915 B in the vault vs 33,015 B in 1.17.0.
  - `scaffold.mjs`: 52,773 B vs 33,221 B.
  - `wiki-overlap.mjs`: 49,721 B vs 31,296 B.
- The vault-only `scripts/session-rotation.mjs` and `wave-plan --emit-rotation` / `--pointer` have no 1.17.0 equivalent. AGENTS.md and `runbooks/supervisor-dispatch.md` §9 depend on them.
- A full upgrade, or a scripts-only copy, would therefore drop capabilities the policy requires.

## Scope

The operator decides one of three paths:
1. Establish a baseline and upgrade the vault runtime, reconciling customizations by hand.
2. Copy only the runtime scripts (`scripts/*.mjs`) forward.
3. Defer, and leave the drift audit unused in this vault.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.
