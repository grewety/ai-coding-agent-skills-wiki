---
title: Release Train — ai-coding-agent-skills
type: train
updated: 2026-11-27
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/ai-coding-agent-skills per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

![[projects/ai-coding-agent-skills/STATE]]

Lane-based delivery queue. Create an item with `node scripts/wiki.mjs brief-new` (`briefs/<slug>-<ulid>.md`). On closeout, `node scripts/wiki.mjs brief-ship` archives it and appends [[projects/ai-coding-agent-skills/SHIPPED]].

## Now (In Flight)
- **[[projects/ai-coding-agent-skills/briefs/release-train-operations-skills-01m8dqv8kqjt236es3t80x0syh]]** — Add an opt-in `delivery-operations` bundle in `ai-coding-agent-skills` containing two skills (`release-train-supervisor` + `wiki-delivery-sync`) that formalize this Obsidian-wiki release train and hands-off supervision.
  - After it ships: publish this vault and archive the legacy personal workbook. Keep that workbook path in `_meta/local.md`.

## Next (Ready to Propose)
- **[[projects/ai-coding-agent-skills/briefs/review-proof-levels-policy-01m8evnwasn9sct0hwapqfchkt]]** — Support both **Level 1 (`receipt-only`, all Direct-CLI clients including `grok`/`codex`/`agy`)** and **Level 2 (`whole-file-read`, `claude`)** via an explicit project-level operator policy option and clear plain-language docs.

## Later (Candidate Backlog)
- **Direct-CLI Live Qualification Pass** — Live-qualify additional Direct-CLI reviewer backends (`codex`, `grok`, `pi`, `opencode`, `kilo`, `agy`) under the simplified Direct-CLI contract shipped as `direct-cli-reviewer-simplification-01m8deqc2446agfqswc0cb0gex`.

## Parked (Deferred / Optional)
- **Conditional Pre-Freeze Plan Approval** — Optional task-guided policy for pre-freeze grants (only if post-freeze single-card approval proves insufficient).
- **Stage 2 External Multi-Change Dispatcher** — Deferred until cross-change parallel dispatch is actually needed.
