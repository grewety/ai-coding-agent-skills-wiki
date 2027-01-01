---
title: "Change Brief — Enforce Supervisor terminal-turn exit invariants, meta-blocker depth cap, and rotation hygiene"
type: brief
project: ai-coding-agent-skills
slug: supervisor-exit-invariants-and-meta-blocker-depth-cap
change_id: supervisor-exit-invariants-and-meta-blocker-depth-cap-01mb8fs7a9g2rdk3drhycpcc7x
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/driver-retirement.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-lifecycle.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/references/wave-friction.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/herdr-supervision/spec.md, openspec/specs/delivery-wiki/spec.md, tests/delivery-operations-wave-train.mjs, tests/herdr-selection.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: release-train-supervision, herdr-supervision, delivery-wiki
lane: later
status: brief
stage: brief
track: loop-improvement
priority: 12
depends_on: operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq
prs: []
next_action: "Review scope and promote to next after operator-deadlock-recovery (#1302) integrates"
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Enforce Supervisor terminal-turn exit invariants, meta-blocker depth cap, and rotation hygiene

> Observed during Wave 64: four nested `Now` briefs (`#1300` <- `#1289` <- `#1301` <- `#1302`) accumulated across 14 Supervisor rotations, a Supervisor completed local freeze (Z1) and exited idle without presenting the next Decision Card, an independent sibling-project Driver (`herdr-openspec-delivery-radar`) sat `ready-for-review` unmonitored for 10+ hours after rotation dropped it, and 3 superseded or 91%-context parked Driver panes stayed open indefinitely.

## Goal

Codify three missing delivery-framework operational principles into validated Supervisor/rotation helpers and guidance so long-running waves cannot silently stall, stack unbounded meta-blockers, or drop sibling-project work across rotations:

1. **Terminal-Turn Exit Contract ("No Un-Carded Prose Stop"):** Require every Supervisor turn (manual wave and Wave-Train alike) to terminate in one of four explicit, machine-checkable exit states: (a) an armed live wait/timer on an active Driver or background job, (b) a verified rotation handoff to a live successor pane, (c) a numbered operator **Decision Card** (with local Herdr/Orca alert when configured), or (d) a verified wave-closeout / clean halt report. Prohibiting prose-only stops such as "approval and execution remain pending" with no Decision Card prevents silent mid-wave stalls at governance boundaries (such as right after local plan freeze).
2. **Bounded Recursive Meta-Blocker Depth ("Yak-Shave Depth Cap") & Parking Escape:** Enforce a default maximum nested meta-fix depth of **1** within an active wave (`Now` change A -> at most one nested framework unblocker B in `Now`). If B itself hits a framework/policy blocker, the Supervisor must stop before minting or admitting a third nested `Now` brief and present a structured **Escape Decision Card** offering: (a) cleanly **parking** the tricky/deadlocked outer brief(s) for later revisit (`brief-move --lane parked` + `brief-reprioritize` with preserved git refs, patches, and handovers) so clean independent `Next` waves resume immediately, (b) using an explicit `#1302` bounded recovery grant (including authorized wave/time budget extension when the recovery itself needs extra headroom), or (c) an explicit operator override acknowledging the extra depth.
3. **Mid-Wave Rotation Session Hygiene & Sibling-Project Orphan Guard:** Extend `session-rotation.mjs` and `driver-retirement.mjs` so every mid-wave rotation automatically checks two space/vault invariants:
   - **Superseded / context-saturated Driver hygiene:** Flag (and under explicit safe-hygiene policy retire) provably superseded Driver panes (same `change_id` replaced by a newer planning/execution Driver) and deeply parked Driver panes at `>= 85%` context whose commits, patches, and `driver-handover.json` are verified on disk—without touching active writers or deleting worktrees.
   - **Vault-wide sibling-project `Now` check:** Scan all sibling projects' `briefs/now/` and `driver-handover.json` during rotation so a single-project Supervisor never silently drops a live `ready` / `ready-for-review` Driver in another project of the same vault without recording an explicit orphan warning and handoff notice.
4. **Unambiguous Review-Round vs. Packet-Count Disclosure Semantics:** Define review-disclosure grants in terms of complete independent review rounds (explicitly covering all 64 KiB split packets required for one full review within existing token/cost caps) unless an operator explicitly caps individual packet sends, eliminating unnecessary mid-execution clarification stalls when large candidates exceed 64 KiB.

## Scope

- Extend `session-rotation.mjs`, `wiki-wave.mjs`, `driver-retirement.mjs`, and `wave-train-lifecycle.mjs` (zero net-new files past package caps) with deterministic validators for terminal-turn exit classification, meta-blocker depth computation from `briefs/now/` + hold records, superseded/saturated Driver identification, and vault-wide sibling-project orphan detection.
- Update `release-train-supervisor` and `wiki-delivery-sync` `SKILL.md` and `references/{wave-train,herdr,wave-friction}.md`, OpenSpec capabilities (`release-train-supervision`, `herdr-supervision`, `delivery-wiki`, staying `< 45,000 B`), regression tests, and mechanical companion docs/manifests.

## Hard Invariants

- Never auto-close an active (`working`) Driver pane, an operator shell, an ambiguous terminal, or any pane whose uncommitted edits or `driver-handover.json` are not verified persisted on disk; closing a terminal pane never deletes git worktrees or private records.
- Never bypass operator Decision Cards, scope/review gates, or `#1302` explicit grant rules; the meta-blocker depth cap and exit contract add fail-closed guardrails rather than relaxing existing boundaries.
- Respect `scripts/limits.json` file/line/byte caps across `release-train-supervisor` (`<= 50` files), `wiki-delivery-sync` (`<= 60` files), `openspec/specs/` (`< 45,000 B`), and `references/herdr.md` (`2` fenced `sh` blocks).

## Non-Goals

- Replacing `#1302`'s operator cycle-extension policy or building an autonomous cross-pane recovery agent (covered separately in `space-wide-unstuck-triage-agent-and-orphan-recovery`).

## Done Looks Like

- Attempting to exit a Supervisor turn after local freeze without an active wait, rotation, Decision Card, or halt is flagged by rotation/exit validation; stacking a 3rd nested `Now` meta-blocker triggers an Escape Decision Card; and mid-wave rotation surfaces superseded/91%-context parked Driver panes and orphaned sibling-project `ready-for-review` Drivers with regression tests passing across Linux, macOS, and Windows.
