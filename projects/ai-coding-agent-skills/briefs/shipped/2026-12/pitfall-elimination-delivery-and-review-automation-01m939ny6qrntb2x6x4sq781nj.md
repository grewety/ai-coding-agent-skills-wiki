---
title: Change Brief — Eliminate Delivery & Direct-CLI Review Pitfalls in Code
type: brief
project: ai-coding-agent-skills
slug: pitfall-elimination-delivery-and-review-automation
change_id: pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj
github_issue: 222
prs: "#224, #226"
lane: shipped
status: shipped
stage: archiving
worktree_head: cf1c9ab
next_action: "Implementation PR #224 squash-merged at cf1c9ab (3-OS CI + Aikido 100% green); Archive PR #226 (Closes #222) open for 3-OS CI before squash-merge and brief-ship"
priority: 10
depends_on: legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9
scope_paths: skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, scripts/check-skill-security.py, docs/claude-reviewer.md, docs/openspec-workflow.md, docs/worker-runtime.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/low-touch-delivery.test.mjs, tests/low-touch-review.test.mjs, tests/review-direct.test.mjs, tests/gate-capture.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: openspec-integration
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 76e814a
receipt_sha256: none
summary: "Shipped Eliminate Delivery & Direct-CLI Review Pitfalls in Code (#222) via PR #224 (cf1c9ab) and Archive PR #226 (76e814a); passed full 3-OS CI + Aikido."
---

# Change Brief: Eliminate Delivery & Direct-CLI Review Pitfalls in Code

## Goal

Convert recurring operational pitfalls and Wave 1–2 `wave-recap` friction (`schema_error`, `cli_error`, `headroom_near_miss`) in `openspec-delivery`, `review-candidate.mjs`, `gate-capture.mjs`, and Direct-CLI `claude`/`agy` setup into **automatic built-in defaults and fail-fast code guards**, eliminating manual Driver/Supervisor workarounds so `runbooks/pitfalls.md` shrinks permanently and reviews run faster with fewer retries.

## Pitfalls & Recap Friction Absorbed (Prune on Ship)

Consolidates and engineers out historical pitfalls `#1`, `#3`, `#15`, `#24`, `#25`, `#29`, `#34`, `#41`, `#42`, `#43`, `#48`, `#49`, `#51` plus Wave 1–3 `wave-schema-error` (`wave-schema-error-01m94acz000xycg34re1evgac1`), `wave-cli-error`, and `wave-headroom-near-miss` (`wave-headroom-near-miss-01m94acz001ekcmhan30k12na1`) stubs:

1. **Auto-scaffolded review admission & cost control (`review-candidate.mjs --prepare`):**
   - Automatically generate schema-valid `admission.json` and `cost-control.json` from `host.json` + repository `AGENTS.md` integrated token caps (`maxTotalTokens`, `maxRounds`, `maxPackets`), eliminating hand-authored admission schema retries and `headroom_near_miss` surprises.
   - Default `review-candidate.mjs --prepare` to detached verification workspace creation (`--auto-detached-workspace` by default) and always pass `--no-optional-locks` on internal read-only `git status` probes so `contentSha256` never drifts mid-review.
2. **Default `charter-v1` sandbox boundary, `maxPackets` sizing, & `host-path-redaction` accuracy:**
   - Automatically include `"Read-only sandbox cannot execute shell commands or rehash external files"` in generated `charter-v1` approach-review charters, and compute minimum required `maxPackets` headroom from candidate diff size (avoiding `19/20` ledger exhaustion observed in Wave 3 `#216`) before opening a multi-round ledger.
   - Ensure `host-path-redaction` in `review-inputs.mjs` distinguishes tracked synthetic test-fixture strings from real operator host paths so multi-packet candidate exports do not false-fail on Windows test diffs (observed in Wave 3 `#216` Packet 5).
3. **Post-archive spec frontmatter guard (`openspec archive` helper / `delivery-cli.mjs`):**
   - Automatically verify and inject required YAML frontmatter (`title`, `status`, `version`, `updated`) on newly created `openspec/specs/<capability>/spec.md` files during archive/closeout so `npm run validate:openspec -- --require-issue` never fails on fresh capability specs.
4. **Repository-relative `gate-capture.mjs` & automatic Hermes `skills-guard` baseline parity:**
   - Reject non-repo-relative paths inside `gate-capture.mjs` up front with an actionable diagnostic (preventing host-path leaks into tracked `evidence/receipt.json`), and resolve `HERMES_SOURCE` cleanly in `scripts/check-skill-security.py` / `npm run test:security` so pre-finish `skills-guard` baseline parity (`addedFindings: 0`, catching dynamic `process.env[k]`) works in one command on Windows, macOS, and Linux.
5. **Direct-CLI `claude` & `agy` ergonomics encoded in helpers:**
   - Encode `claude` host-OAuth config guidance/validation (omitting `"authentication"` on Windows `hostAuthClients` to avoid `privatePath(USERPROFILE)` rejection) and `agy` static-only cross-family review invocation (`--model <m> --mode plan --disable-slash-commands --settings <readonly> "--print=<prompt>"`) in setup/adapter helpers with offline regression tests.
6. **Targeted-first TDD & bounded-output speed defaults (`openspec-delivery` / `autonomous-implementation-review`):**
   - Codify targeted-first, full-suite-once test execution (`node --test tests/<affected>.test.mjs` during iterations, full `npm test` once before candidate freeze), output tail bounding, and `apply_patch` micro-diffs directly inside `openspec-delivery` and `autonomous-implementation-review` skill guidance.

## Hard Invariants

- Preserve fail-closed custody (`privatePath()`, symlink/junction refusal, exact-head verification, independent reviewer read-only isolation).
- Keep shared scripts between `openspec-delivery` and `autonomous-implementation-review` byte-identical, keep both packages `<= 50` files (`autonomous-implementation-review` is currently `50/50`), and keep `openspec-integration/spec.md <= 45,000` bytes.
- Maintain `addedFindings: 0` under Hermes `skills-guard` and zero new Opengrep SAST findings.

## Non-Goals

- Weakening receipt schemas, bypassing `review-candidate.mjs --check`, or changing external vendor CLIs.

## Done Looks Like

- `review-candidate.mjs --prepare`, `gate-capture.mjs`, post-archive spec validation, `scripts/check-skill-security.py`, and Direct-CLI `claude`/`agy` helpers handle all listed failure modes automatically with deterministic cross-OS tests.
- All corresponding temporary entries in `runbooks/pitfalls.md` tagged with `[[pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj]]` are pruned on ship.
