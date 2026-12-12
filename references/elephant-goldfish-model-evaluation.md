---
title: Elephant-Goldfish Model (EGM) Evaluation
type: reference
project: ai-coding-agent-skills
updated: 2026-12-12
---

# Elephant-Goldfish Model (EGM) Evaluation

Point-in-time comparison (2026-12-12) of [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model) (Apache-2.0) with this release-train control plane and `grewety/ai-coding-agent-skills`.

## Decision: **Adopt selected ideas, not the plugin**

EGM covers design and review before implementation (brainstorm, draft, a five-stage review by fresh reviewers, resolve, drift report). It stops at an approved design. This control plane covers brief through frozen plan, run, contained review, `finish` and archive. EGM's human gate after every review stage conflicts with the 1-touch autopilot, so the plugin is not adopted wholesale.

## Where this control plane is ahead

- Full lifecycle coverage, with OpenSpec `tasks.md` as the single task authority.
- Enforced review containment: sealed, hashed packets, read-only worktrees, replayable receipts. EGM's write boundary is an instruction that the host does not enforce.
- Escalation to a second reviewer from a different model family, spend caps, bounded wave-trains, and retrospective-driven self-improvement.

## Adopted ideas (briefs)

1. Zoom-Out and Comprehension review lenses in the planning review: [[planning-review-zoom-out-and-comprehension-lenses-01m9nq5y057hdzm27hbdqrarhv]]
2. Spec-vs-code drift audit at wave closeout: [[wave-closeout-spec-code-drift-audit-01m9nq5y2gyb26jarm95v28pht]]
3. SKILL.md size cap for all skills: [[skill-body-size-cap-for-all-skills-01m9nq5y4zpnhaqzfkvmbjzwj4]]

## Watch item: EGM native OpenSpec Change mode

- The design is merged: RFC [#450](https://github.com/google/elephant-goldfish-model/pull/450) and the full spec [#675](https://github.com/google/elephant-goldfish-model/pull/675) (`docs/designs/openspec.md`).
- Earlier attempts were closed unmerged: PR #382; issue #383 (import/export) is also closed.
- Implementation is open as of 2026-12-12: Phase 1 [#676](https://github.com/google/elephant-goldfish-model/pull/676) (format modules, review, resolve, drift) and Phase 2 [#677](https://github.com/google/elephant-goldfish-model/pull/677) (authoring, CLI fixtures, CI).
- Once #676 merges, run `/egm-review` once on a past change's `openspec/changes/<id>/` and compare its findings with `charter-v1`. This would be an optional, operator-run pass before the plan is frozen.
