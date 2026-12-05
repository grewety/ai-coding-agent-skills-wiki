---
title: Wiki self-improvement
type: project
role: self-improvement
parallel_companions: runbooks/pitfalls.md, runbooks/adapters/README.md
repo_visibility: public
updated: 2026-12-05
---

# Wiki self-improvement

## Parallelism & Conflict Playbook

| Hotspot Path | Collision Trigger | Deterministic Resolution Recipe | Post-Rebase Verification Gate |
| --- | --- | --- | --- |
| `runbooks/pitfalls.md` | Concurrent promotions append the same numbered slot | Rebase onto `origin/main` and renumber the incoming entry sequentially to `N+1`. | `node scripts/wiki-check.mjs --strict` |
| `runbooks/adapters/README.md` | Concurrent adapter updates | Rebase onto `origin/main` and union-merge the table and routing bullets. | `node scripts/wiki-check.mjs --strict` and `node scripts/wiki.mjs doctor` |
| `briefs/{now,next,later,shipped}` | Concurrent lane moves | Preserve each invariant `<slug>-<ulid>.md` filename across moves to prevent rename collisions. | Check the destination and invariant filename. |

This project adapts the control plane while delivery is in flight. It is not a second task list for [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills).

## Contract

1. **Brief-first friction elimination (`briefs/later/`).** Default to turning recurring operational friction, `wave-recap` findings, and fixable pitfalls into concrete engineering briefs in `projects/<name>/briefs/later/` or `projects/wiki/briefs/later/` so root causes are fixed in code/scripts/CI rather than carried as prose.
2. **Keep `runbooks/pitfalls.md` minimal (`<= 15` rules).** Add a rule to [Operational Pitfalls](../../runbooks/pitfalls.md) only as a tagged temporary workaround (`[fix: [[<change_id>]]]`) or an unfixable `[external]` vendor/OS constraint, and prune resolved/superseded entries on every `wave-recap` and whenever a fix brief ships.
3. **Same lanes & delete-on-supersede.** Active briefs move across `briefs/{now,next,later,parked}/` via `git mv` (`node scripts/wiki.mjs brief-move`), render on [TRAIN.md](TRAIN.md), and close through `node scripts/wiki.mjs brief-ship` into `briefs/shipped/YYYY-MM/`. Once a brief or raw `wave-*` stub is superseded/consolidated, delete it via `git rm` (referencing its ID in backticks; Git history preserves provenance)—never move superseded briefs into `briefs/shipped/`, and reserve `briefs/parked/` for genuinely deferred future ideas.
4. **Product tasks stay in OpenSpec.** Nothing in this project writes `tasks.md` or `openspec/changes/` in a target repository.
5. **Public text only.** Machine-local paths stay in `_meta/local.md`.
