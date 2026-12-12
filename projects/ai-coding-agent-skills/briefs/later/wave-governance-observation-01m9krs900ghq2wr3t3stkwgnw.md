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

## Scope

The operator decides one of three paths:
1. Establish a baseline and upgrade the vault runtime, reconciling customizations by hand.
2. Copy only the runtime scripts (`scripts/*.mjs`) forward.
3. Defer, and leave the drift audit unused in this vault.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.
