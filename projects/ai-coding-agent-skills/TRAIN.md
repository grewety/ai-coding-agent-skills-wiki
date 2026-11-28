---
title: Release Train — ai-coding-agent-skills
type: train
updated: 2026-11-28
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/ai-coding-agent-skills per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

![[projects/ai-coding-agent-skills/STATE]]

Lane-based delivery queue. Create an item with `node scripts/wiki.mjs brief-new` (`briefs/<slug>-<ulid>.md`). On closeout, `node scripts/wiki.mjs brief-ship` archives it and appends [[projects/ai-coding-agent-skills/SHIPPED]].

## Now (In Flight)
- *(none — clean baseline at `c1067790`)*

## Next (Ready to Propose)
- *(none — promote from Later when ready)*

## Later (Candidate Backlog)
- **[[projects/ai-coding-agent-skills/briefs/orca-environment-support-01m8ggsavrc9d1cwypwche2wfr]]** — Orca Environment Support for Delivery Skills
- **[[projects/ai-coding-agent-skills/briefs/macos-native-skill-qualification-01m8fg1yy53ph8jweg2vj8zns5]]** — Native macOS Skill Qualification
- **Direct-CLI Live Qualification Pass** — Live-qualify additional Direct-CLI reviewer backends (`codex`, `grok`, `pi`, `opencode`, `kilo`, `agy`) under the simplified Direct-CLI contract shipped as `direct-cli-reviewer-simplification-01m8deqc2446agfqswc0cb0gex`.

## Parked (Deferred / Optional)
- **[[projects/ai-coding-agent-skills/briefs/multi-change-supervisor-dispatch-01m8ffwy0027aspc38bxsfzk4j]]** — Stage 2 External Multi-Change Dispatcher; deferred until parallel dispatch is needed and single-change supervision is proven.
- **Conditional Pre-Freeze Plan Approval** — Optional task-guided policy for pre-freeze grants (only if post-freeze single-card approval proves insufficient).
