---
title: ai-coding-agent-skills — Project Profile
type: project
repo: grewety/ai-coding-agent-skills
parallel_companions: .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, scripts/AGENTS.md, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-installation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs, packages/delivery-wiki-cli/package.json
repo_visibility: public
trusted_approvers: forgegod:574518
optional_checks: "Aikido Security: Deep Review"
updated: 2026-12-23
---

# `grewety/ai-coding-agent-skills`

## Parallelism & Conflict Playbook

| Hotspot Path | Collision Trigger | Deterministic Resolution Recipe | Post-Rebase Verification Gate |
| --- | --- | --- | --- |
| `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/documentation.test.mjs`, `packages/delivery-wiki-cli/package.json` | Concurrent plugin/bundle version bumps, `wiki-delivery-sync` CLI package version bumps, installer or documentation test expectation changes, release-note entries, or per-skill `.well-known/skills` file-inventory updates | Rebase onto `origin/main`, then union-merge the local bundle version/skills entry in `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `tests/claude-packaging.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, plus the local `expectedSkillNames` / per-skill `files` array entries in `tests/well-known-skills.test.mjs` without reverting sibling updates. For a `wiki-delivery-sync` version bump, keep the CLI package version and installer test expectations aligned with the rebased change. | `node --test tests/claude-packaging.test.mjs tests/well-known-skills.test.mjs tests/release-notes.test.mjs tests/wiki-bootstrap-installers.test.mjs tests/documentation.test.mjs` and `npm run validate:openspec -- --require-issue` |
| `README.md`, `AGENTS.md`, `scripts/AGENTS.md`, `skills/software-development/AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/openspec-installation.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/worker-runtime.md`, `docs/openspec-workflow.md` | Concurrent catalog, bulk package-count phrase, or skill/bundle version-pin lines (including line 3 of `docs/claude-reviewer.md` vs. platform qualification sections) | Rebase onto `origin/main`, then re-apply the local skill version/summary row, paired version pin, or package-count update without reverting sibling adapter, qualification, or skill updates. | `npm test` and `npm run build` |
| Dual copies of `low-touch-policy.mjs` | Changes to the `openspec-delivery` or `autonomous-implementation-review` low-touch policy | Keep exclusive unless explicitly sequenced; update both copies together. | Verify byte-identity of the two copies. |

For public-repo `finish`, run the standing pre-PR `opengrep` SAST scan (`opengrep-cli scan --experimental --no-git-ignore --config "$HOME/.cache/aikido-mcp/opengrep_rules/rules"` directly on changed code paths, bypassing MCP `git ls-files` working-directory errors). Required PR check-run names are `verify` (`Verify skills` workflow on `pull_request` and `push`) and `Aikido Security: check code`; the optional `Aikido Security: Deep Review` check accepts `SUCCESS` or `SKIPPED` when `mergeStateStatus: CLEAN` and there are zero unresolved threads; `Publish skills` runs post-merge on `main` pushes (`pages-parity` verified after merge).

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
- **Zero-Babysitting Automatic 2-Round Cross-Family Escalation:** When the flat-rate primary reviewer (`claude` `claude-opus-5-6` via host OAuth or `codex` `gpt-6.3-astra` under `schemaVersion: 4`, `maxRounds: 2`) reaches 2 candidate rounds without converging and there is **zero goal/scope/invariant drift**, the Supervisor automatically applies the `Local-CLI Trust-Boundary Filter` (fixing genuine functional bugs and recording dispositions for theoretical local-CLI TOCTOU/ACL nitpicks) and runs a `$0`-marginal-cost cross-family second opinion via `agy --model claude-opus-5-5-medium --mode plan --disable-slash-commands` without emitting a Decision Card.
- **Baseline-matching Hermes cautions:** During execution and `finish`, if the local Hermes release scan produces **zero new findings** compared to `main` (finding-by-finding match after line-number shifts), accept the unchanged baseline cautions automatically without interrupting the operator; escalate immediately if any new finding appears.
- **Post-merge `install:local --update`:** Automatically included whenever the operator authorizes a merge or `finish` (no separate post-release sync confirmation needed).
- **Target operator touches per change:** **1 (`finish` publication authority)** once a brief is dispatched (escalating earlier only on real goal/scope/invariant drift, cap exhaustion, or a new security/CI finding requiring disposition).
7. **Reconcile before dispatch:** Active briefs in `briefs/now/` own their live `github_issue`, `prs`, and `worktree_head` frontmatter. `node scripts/wiki.mjs reconcile` compares active briefs with live git and GitHub before any Driver command.
8. **Zero quality degradation under headroom caps:** Quality degradation (dropping normative invariants, compressing prose into ambiguity, using terse/unclear identifiers, ad hoc indentation, or cramming unrelated logic into one file) is **never** accepted as a way to satisfy a byte or file-count cap. When a cap blocks clarity, invariants, or clean modularity, stop and evolve the approach—split along domain boundaries, extract helpers, or redesign the cap mechanism itself.
