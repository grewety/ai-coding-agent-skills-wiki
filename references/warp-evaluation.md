---
title: Warp (warpdotdev/warp) Evaluation & Adoptable Insights
type: reference
project: ai-coding-agent-skills
tags: [evaluation, architecture, warp, skills, review, telemetry, orchestration, oss-intake]
date: 2026-12-28
updated: 2026-12-28
---

# Warp (`warpdotdev/warp`) Evaluation & Adoptable Insights

Point-in-time evaluation (2026-12-28) of [`warpdotdev/warp`](https://github.com/warpdotdev/warp) (evaluated via unmodified fork `forgegod/warpdotdev-warp`, AGPL-3.0 client + MIT `warpui` crates), plus its referenced public skill repositories [`warpdotdev/common-skills`](https://github.com/warpdotdev/common-skills) and [`warpdotdev/warp-factories-skills`](https://github.com/warpdotdev/warp-factories-skills), compared with this release-train control plane and `grewety/ai-coding-agent-skills`.

## Positioning: What Warp Actually Is (vs. Orca / Herdr)

Warp is not just a terminal/editor or an Orca alternative; it spans three layers:
1. **Multi-Harness Agentic Development Environment (GUI + headless TUI `crates/warp_tui` + WASM):** Runs its built-in coding agent (Oz) and hosts third-party CLIs (`claude`, `codex`, `pi`), with multi-level child-agent orchestration (`specs/code-1946-tui-multi-level-orchestration`), secret redaction (`crates/secret_redaction`), and a typed local control CLI (`warpctrl`, `crates/local_control`).
2. **Warp Factories (`oz` CLI + Factory MCP + Cloud Runners + `build.warp.dev`):** Cloud software-factory infrastructure running agents in Docker, Kubernetes, and Namespace sandboxes (`crates/isolation_platform`) to triage issues, author specs, implement PRs, and review changes.
3. **Open-Sourced Agent-Driven Engineering Repo:** Ships `.agents/skills/`, `skills-lock.json` pinned to `warpdotdev/common-skills`, `specs/` (`PRODUCT.md` + `TECH.md`), `CONTRIBUTING.md`, and scheduled self-updating GitHub workflows.

**Decision: Adopt selected skill, review, telemetry, durability, and security patterns—do not adopt Warp as a pane host or cloud factory.**

`warpctrl` (`specs/warp-control-cli/PRODUCT.md` & `SECURITY.md`) deliberately forbids command execution and prompt submission (`no input.run`) as a confused-deputy mitigation. It is therefore **not** a drop-in replacement for Orca or Herdr (`hc`) in our Supervisor-to-Driver dispatch loop.

## High-Value Patterns Worth Adopting

| # | Warp Pattern & Source | Net-New Value for Our Framework | Priority / Target Domain |
| :--- | :--- | :--- | :--- |
| **1** | **Composable skill specialization (`specializes:` + locked base invariants)** (`warpdotdev/warp/.agents/skills/review-pr-local/SKILL.md` -> `warpdotdev/common-skills:.agents/skills/review-pr`) | Lets target repositories ship thin `*-local` companion skills that customize only explicitly overridable categories (test conventions, comments, logging) without being able to alter output JSON schema, severity labels, evidence rules, or safety gates. | High — `openspec-delivery` & `autonomous-implementation-review` |
| **2** | **Offline local transcript-based skill grading (`skill-doctor`) & feedback-to-skill loops** (`warpdotdev/common-skills/.agents/skills/skill-doctor/SKILL.md`, `.github/workflows/update-{pr-review,triage,dedupe}-local.yml`) | Grades installed skills locally against real agent conversation transcripts (efficiency, code quality, procedure compliance, verbosity—zero upload) and drafts concrete skill edits, complementing `wave-recap` friction capture. | High — `wiki-delivery-sync` |
| **3** | **Exact annotated diff-line grounding (`[OLD:n]` / `[NEW:n]` / `[OLD:n,NEW:m]`) + explicit V0/comment/test review rubric** (`warpdotdev/common-skills/.agents/skills/review-pr/SKILL.md`, `check-impl-against-spec/SKILL.md`) | Feeds reviewers an annotated diff and forbids inferring line numbers from prose or raw files; elevates why-only comments and non-redundant behavior tests while avoiding noisy robustness blocks on V0 vertical slices. | High — `autonomous-implementation-review` |
| **4** | **Cross-harness native JSONL usage extraction with honest coverage diagnostics** (`crates/warp_harness_usage/src/{api,claude,codex,pi,lib}.rs`) | Extracts normalized token and tool-call usage directly from native `claude`, `codex`, and `pi` JSONL logs with explicit `Usable` vs. `Unavailable`, `Fresh` vs. `Resumed`, and `tokens_partial`/`tools_partial` diagnostics—giving real per-wave token ROI across all CLIs without requiring `codex-app-server`. | High — `release-train-supervisor` |
| **5** | **Event-cursor durable parent/child orchestration restore** (`specs/replay-agent-events-on-restore/PRODUCT.md`) | Persists parent-child identity plus last acknowledged event sequence per child so restarts recover missed terminal events with bounded replay and partial-failure tolerance. | High (post-Wave D) — `release-train-supervisor` Watchdog |
| **6** | **Tightening-only canonical hook architecture & zero-secret local discovery** (`specs/agent-hooks/architecture.md`, `specs/warp-control-cli/SECURITY.md`) | One canonical hook model behind vendor adapters (`Cursor`/`Claude`/`Codex`), finalized once at worker startup and tightening-only by default (never bypassing `AlwaysAsk`/denylists); local discovery files hold PID/start-time/loopback metadata only (zero bearer tokens) with same-user peer credentials and exact-action grants. | Medium — `worktree-lifecycle.mjs` & Wave D Watchdog |
| **7** | **Cross-critique second round (`cross-critique`) & public-OSS PR lifecycle (`merge-risk`, `stale_requested_changes_prs.yml`)** (`warpdotdev/common-skills/.agents/skills/{cross-critique,merge-risk}/SKILL.md`, `CONTRIBUTING.md`, `.github/workflows/stale_requested_changes_prs.yml`) | Anonymized second-round pros/cons cross-critique when primary and second-opinion reviewers diverge; weighted `merge-risk` scoring (Impact 2x, Verification 2x, Rollback 1.5x, Error detection 1x, Alignment 1x), readiness labels (`ready-to-spec`/`ready-to-implement`/`needs-mocks`), capped 3 automated re-reviews, and stateless marker-comment stale-PR timers for public OSS intake (Design Direction B2). | Medium — `autonomous-implementation-review` & `wiki-delivery-sync` |

## Explicitly Excluded from Warp

- **Replacing Orca/Herdr with Warp / `warpctrl`:** `warpctrl` intentionally omits command execution/submission (`no input.run`) and couples to running Warp GUI/channel instances.
- **Warp Cloud / Oz Factory SaaS or AGPL client coupling:** Cloud account/API-key dependency and AGPL-3.0 client licensing conflict with our local-first, zero-daemon, MIT/Node-ESM portability.
- **Flat `specs/<TICKET>/product.md + tech.md` layout:** Duplicates OpenSpec's structured `proposal` / `specs` / `design` / `tasks` delta and archive lifecycle.
- **GUI autonomy speedbumps (`QUALITY-512`) and desktop Sentry telemetry:** Desktop UX discoverability concerns outside headless fail-closed release trains.

## Adopted Briefs (Prioritized for Disjoint-Package Parallelism)

- **Wave Group 1 (5-way parallel alongside Wave D Watchdog):**
  1. [[annotated-diff-review-grounding-and-rubric-01maye6m0ncn6q6q7h6a21w3cc]] (`priority: 95`, `autonomous-implementation-review`)
  2. [[skill-specialization-and-merge-risk-rubric-01maye6m0nmmpnn0pd4enkzgjw]] (`priority: 90`, `openspec-delivery`)
  3. [[canonical-tightening-worktree-hook-adapters-01maye6m0npb2exjpnrmvz5ge5]] (`priority: 88`, `scripts/worktree-lifecycle*.mjs`)
  4. [[offline-local-skill-doctor-transcript-grader-01maye6m0n2jgck9nqt98j4mer]] (`priority: 85`, `wiki-delivery-sync`)
- **Wave Group 2 (3-way parallel follow-up):**
  5. [[cross-harness-native-usage-telemetry-01maye6m0n79x1srdm6hpbb6s8]] (`priority: 7`, `release-train-supervisor`, runs after Wave D Watchdog)
  6. [[multi-model-review-cross-critique-round-01maye6m0nh59m0key46h04yd1]] (`priority: 65`, `autonomous-implementation-review`, depends on #1)
  7. [[oss-intake-readiness-labels-and-stale-pr-lifecycle-01maye6m0nrbr72mkdnrgyhnx8]] (`priority: 60`, `wiki-delivery-sync`, depends on #4)
- **Wave Group 3 (post-Watchdog & usage follow-up):**
  8. [[watchdog-event-cursor-and-zero-secret-discovery-01maye6m0ns8nzpyqzzxvh9sc7]] (`priority: 5`, `release-train-supervisor`, depends on Wave D Watchdog)
