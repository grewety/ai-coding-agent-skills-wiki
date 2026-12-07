---
title: Hermes Adapter
type: runbook
updated: 2026-12-07
---

# Hermes Adapter

Profile-scoped ergonomics and governance boundaries for Hermes CLI sessions (`hermes -p <profile>`). Keep `SOUL.md` personas inside host-local `~/.hermes/profiles/<profile>/` directories (bound in gitignored `_meta/local.md`), never in tracked `wiki/_meta/` files.

1. **Select the profile and working directory explicitly:**
   ```sh
   hermes -p <profile> chat --in "$TARGET_DIR"
   ```
   - For single-turn file-fed prompts without shell-escaping hazards, pass `--query-file <path> --oneshot` instead of inline shell strings or heredocs.
2. **Host-local profile separation (`~/.hermes/profiles/<profile>/SOUL.md`):**
   - `hermes-dev` (**Interactive pairing & manual vault sessions**): Pragmatic engineering posture for planning, debugging, and codebase work. When operating in this vault via the `TRAIN.md` resume line, [AGENTS.md](../../AGENTS.md) and [Operator Voice](../../_meta/voice.md) override `SOUL.md`'s *"if no response, pick reasonable defaults and proceed"* rule—governance gates (`Freeze`, budget caps, security/CI dispositions, `Closeout`) stay strictly fail-closed Decision Cards.
   - `hermes-dev-exec` (**Pane-hosted implementation inside [Herdr](herdr.md)**): Scoped to `--in "$CHANGE_WORKTREE"`. Under a frozen OpenSpec plan, `tasks.md` and target-repo `AGENTS.md` outrank `SOUL.md` default-picking; stop on material scope or authority drift rather than improvising defaults.
   - `hermes-dev-review` (**Standalone read-only `irigate` review only**): Uses file-read/search tools and deferred `mcp__irigate__git__*` read-only Git tools (`tool_describe` / `hermes_tool_search`) returning `Verdict: pass | findings`.
3. **Boundaries with Direct-CLI review and Supervisor monitoring:**
   - **Not a Direct-CLI packet reviewer:** Under [ADR 001](../../decisions/001-direct-cli-reviewer-simplification.md), Direct-CLI review dispatch for `hermes` is blocked because `hermes chat` delegates to a gateway outside the supervised process tree, and `hermes-dev-review`'s bare `Verdict:` output conflicts with Direct-CLI's required 5-line `BEGIN_REVIEW_RECEIPT` / `END_REVIEW_RECEIPT` frame. Keep `hermes-dev-review` strictly for ad-hoc interactive/`irigate` audits.
   - **Unverified reactive Supervisor timer & zero-touch YOLO flags:** Do not run Hermes as an unattended reactive Supervisor until a one-shot wakeup route is live-qualified and documented here; use a Tier 1/2 Supervisor from [Harness Adapters](README.md) or the manual 1-line `TRAIN.md` resume fallback. Once qualified for zero-touch Wave-Train supervision, launch the profile-scoped Hermes Supervisor in YOLO mode (`hermes -p <profile> chat --in "$WIKI_ROOT" --yolo --accept-hooks`) inside a new visible pane; keep standalone `hermes-dev-review` strictly read-only (never `--yolo`).
   - **Release security scanner is separate:** Target-repo `HERMES_SOURCE=<trusted-checkout> npm run test:security` invokes the Hermes package scanner from a source checkout and does not load `~/.hermes/profiles/`.

## Hindsight Profile Bank Isolation

The native Hindsight plugin (`$HERMES_HOME/hindsight/config.json`) binds one static `bank_id` per Hermes profile, not per `--in "$TARGET_DIR"` working directory. Enabling `auto_retain: true` on a shared `hermes-dev` profile would mix repositories in one bank. Keep `hermes-dev` tools-only (`memory_mode: "tools"`, `auto_recall: false`, `auto_retain: false`) pinned to `bank_id: "wiki-shared"`, or disable it with `hermes memory off` in favor of explicit repo-scoped `<hindsight-origin>/mcp/<repo-slug>/` routing.

`hermes-dev-exec` Autonomous Drivers disable external memory; `hermes-dev-review` Independent Reviewers forbid all memory plugins and `/mcp` memory mounts. Concrete URLs, `HINDSIGHT_API_KEY`, and `.agents/plugins/local-memory/` belong only in gitignored host-local config or `_meta/local.md`; never ingest `_meta/local.md` into any memory bank. See [[runbooks/adapters/README]].

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Interactive pairing, pane-hosted executor candidate, or standalone `irigate` reviewer (not Direct-CLI packet review) |
| Reactive timer | Unverified (manual `TRAIN.md` resume only until a one-shot wakeup is qualified) |
| Pane control | Hosted inside [Herdr](herdr.md) or standalone |
