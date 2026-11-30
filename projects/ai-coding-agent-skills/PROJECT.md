---
title: ai-coding-agent-skills — Project Profile
type: project
repo: grewety/ai-coding-agent-skills
updated: 2026-11-27
---

# `grewety/ai-coding-agent-skills`

- **Repository:** [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills)
- **Published Site:** `https://grewety.github.io/ai-coding-agent-skills/`
- **SDLC Mode:** Goal-First (`openspec-delivery-mode: goal-first`), **1-Touch Goal-Locked Autopilot** (`brief -> finish-ready`, `openspec-low-touch: {}`)
- **Local Paths & Host Pins:** See gitignored `_meta/local.md` (`$REPO_ROOT`, `$RECORDS_ROOT`, active reviewer config, worker home).

## Standing Governance Contract

1. **Operator decides only:** goal and fail-closed alternatives, dropping a capability, weakening a safeguard, material drift from the dispatched brief, `finish` / remote publication, paid external runs outside automatic caps, and genuine security/CI false-positive dispositions.
2. **Driver & Supervisor own intra-change plumbing:** preparing evidence, running gates, bounded correction cycles, intra-phase review framing/baseline recoveries, **auto-approving Frozen Plans (`approve and run`) whenever strict validation + `0`-finding `charter-v1` review pass with zero goal/scope/invariant drift from the dispatched brief**, independent review execution, and local commits.
3. **Single source of truth for tasks:** Native OpenSpec `tasks.md` inside `$REPO_ROOT` is the sole mutable task authority. GitHub issues/PRs and this wiki never act as a second task list.
4. **Archive immutability:** `openspec/changes/archive/` and Git history preserve closed changes verbatim. Active documentation and code describe only the current design.
5. **Synchronized documentation:** Any change to skill prerequisites, versions, installation routes, or workflows updates all affected current guides in the same change before completion.
6. **Shift-left SAST:** When `skills/**` or `scripts/**` changes, run local `aikido_scan_paths` on a standalone snapshot with a real `.git` directory before the `finish-ready` Decision Card; a linked worktree `.git` pointer can make `opengrep` `git ls-files` exit `2`. Bundle any local-CLI SAST false-positive disposition into the single `finish` operator touch. Non-blocking bot replies on a commit whose required checks are all `SUCCESS` need no second interrupt unless they raise a new root defect.

## Standing Automatic Caps (No Operator Interrupt Needed)

- **Diagnostic probes, Direct-CLI reviews & deterministic recoveries:** Local diagnostic probes (`<= $0.25` / `--probe`), Direct-CLI planning, execution, closure, and PR-fix reviews, and deterministic same-goal review recoveries (such as Cycle-1 baseline resets on `invalid-receipt`) up to **`$30.00` / 12 reviews per change** are pre-authorized without interrupting the operator, including sending sealed public-repo packets under the pinned `host.json`.
- **On-brief Frozen-Plan auto-continuation (`approve and run`):** When an operator-dispatched brief has explicit `Goal`, `Scope`, and `Hard Invariants`, and the frozen `Goal Contract` passes `openspec validate --strict` + `0`-finding `charter-v1` review without expanding scope, dropping a requested deliverable, or weakening an invariant, the Supervisor relays `approve and run` into local execution automatically without emitting a Frozen-Plan Approval Card.
- **Baseline-matching Hermes cautions:** During execution and `finish`, if the local Hermes release scan produces **zero new findings** compared to `main` (finding-by-finding match after line-number shifts), accept the unchanged baseline cautions automatically without interrupting the operator; escalate immediately if any new finding appears.
- **Post-merge `install:local --update`:** Automatically included whenever the operator authorizes a merge or `finish` (no separate post-release sync confirmation needed).
- **Target operator touches per change:** **1 (`finish` publication authority)** once a brief is dispatched (escalating earlier only on real goal/scope/invariant drift, cap exhaustion, or a new security/CI finding requiring disposition).
7. **Reconcile before dispatch:** Active briefs in `briefs/now/` own their live `github_issue`, `prs`, and `worktree_head` frontmatter. `node scripts/wiki.mjs reconcile` compares active briefs with live git and GitHub before any Driver command.
