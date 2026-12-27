---
title: Change Brief — Make continuous waves, recap, and feedback relay default in wave-train
type: brief
project: ai-coding-agent-skills
slug: wave-train-default-continuous-recap-and-relay
change_id: wave-train-default-continuous-recap-and-relay-01maw1e9eqe32xt04bk41tvmwa
github_issue: "1103"
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
prs: "1109, 1110"
next_action: "Watch PR #1109 checks (#1103)"
worktree_head: 4e1f41274fff51837c18628a7924442ae6b5eeef
updated: 2026-12-27
track: loop-improvement
priority: 7
depends_on: herdr-core-kill-doc-and-superseded-e2e-cancel-01maw1e46be1ywq7pz6j6btkmf
shipped_date: 2026-12-27
shipped_commit: 104feea2e0891a3fc19a99c1a3a8f7c0da4c40ca
review_gates_required: none
receipt_sha256: none
summary: "Enabled default continuous Wave-Train recap, prioritized Friction Miner briefs, and relay-once delivery safeguards via PR #1109 and archive PR #1110"
---

# Change Brief: Make continuous waves, recap, and feedback relay default in wave-train

## Goal

Align `release-train-supervisor`'s default `wave-train` execution experience with what operators expect:
1. Run queued waves **continuously** until the queue is empty, a budget/expiry bound is hit, or a pause/governance stop fires (without stalling between waves for manual re-invocation).
2. Automatically run and retain the **integrated `wave-recap`** (7-question retrospective + spec drift status) at the exit of **every** wave as part of the default wave closeout loop — not only when the operator manually runs `/release-train-supervisor wave-recap` afterward.
3. Automatically perform **deduplicated upstream framework-feedback relay** (mint `later` brief in the bound hub wiki, run `wiki-check.mjs --strict`, and send a concise pointer notification to the live hub Supervisor) whenever a wave recap surfaces non-project-specific `delivery-wiki` / skill quirks and the private binding + grant permits it.

## Operator Pain Point (Sanitized)

- During real multi-wave runs, the operator struggled to keep the Supervisor running continuously across waves with integrated recap and automatic framework-feedback notifications.
- The operator expected that invoking `/release-train-supervisor wave-train <project>` already performs:
  - continuous wave progression,
  - automatic per-wave recap/retrospective, and
  - automatic notification of the `ai-coding-agent-skills` Supervisor whenever framework-related quirks occur.
- Today, the prose spreads these across separate sections (`wave-train.md`, `self-improvement-loop.md`, `herdr.md`) and makes recap/relay feel optional or manual-trigger only, leading to missed recaps, dropped feedback, and extra operator babysitting.

## Scope

1. Audit `release-train-supervisor/SKILL.md`, `references/wave-train.md`, `references/self-improvement-loop.md`, and `scripts/wave-train.mjs` to make the **default bounded `wave-train` loop** crystal clear and enforced as one explicit step sequence per wave:
   - Claim -> Dispatch -> Monitor -> Review/E2E -> Integrate/Ship -> **Integrated `wave-recap` (7 questions + spec drift)** -> **Classify & relay framework quirks to bound upstream hub (when binding + grant are present)** -> Recheck grant/pause/safety -> Continue to next eligible wave automatically.
2. Add a concise **loop-closeout checklist / gate** in `SKILL.md` (Step 6) and `wave-train.md` so a Supervisor cannot silently skip `wave-recap` or upstream feedback relay before claiming the successor wave or issuing the final clean-halt report.
3. Clearly surface at startup/halt which automatic capabilities are **enabled vs. held** (e.g., `continuous: on/off`, `auto_recap: on`, `upstream_feedback_relay: on | held (<exact missing binding or grant>)`) so the operator never wonders whether feedback was sent or silently skipped.
4. Keep opt-out and security boundaries intact:
   - Never fabricate or widen grants automatically; keep local vault authority separate from upstream hub intake authority.
   - Strip machine-local paths/usernames/secrets before relaying any upstream brief.
   - Never commit or push the external hub vault from a downstream Supervisor.

## Hard Invariants

- Respect `wave-train.pause`, grant expiry, wave caps, governance Decision Cards, and independent review/CI gates on every wave.
- Do not bypass deduplication or `wiki-check.mjs --strict` when minting upstream feedback briefs.
- Do not send messages to unrelated terminals; match the verified hub Supervisor dynamically.

## Non-Goals

- Granting upstream write authority without a verified private binding and grant.
- Removing manual single-wave supervision (`release-train-supervisor` without `wave-train`).

## Done Looks Like

- `release-train-supervisor` defines continuous wave loop + automatic integrated `wave-recap` + automatic deduplicated upstream framework-feedback relay (when bound and granted) as the explicit **default** `wave-train` closeout sequence.
- Startup and clean-halt outputs explicitly report the status of `continuous`, `auto_recap`, and `upstream_feedback_relay` (including exact reason if held).
- Cross-references in `SKILL.md`, `wave-train.md`, and `self-improvement-loop.md` agree with zero contradictions.
