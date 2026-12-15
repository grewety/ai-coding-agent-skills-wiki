---
title: Change Brief — Install Skills Once via Shared ~/.agents/skills
type: brief
project: ai-coding-agent-skills
slug: shared-agents-skills-single-install
change_id: shared-agents-skills-single-install-01m95hkf38m7mrt910702mp5rx
github_issue: 259
prs: "261, 263"
lane: shipped
status: shipped
stage: merged-pending-archive
next_action: "PR #261 merged (2b7b2ff); awaiting PR #262 merge for batched Wave 10 archive PR"
worktree_head: 2b7b2ff7846c7da749988f387ca7822025b361d2
priority: 10
depends_on: none
scope_paths: scripts/install-local-skills.mjs, scripts/AGENTS.md, README.md, CHANGELOG.md, docs/claude-installation.md, docs/openspec-installation.md, tests/local-profile-installation.test.mjs, tests/native-installation.test.mjs, tests/documentation.test.mjs
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 42899bb886ef028ec2cb3e88b81f31775c30dcac
receipt_sha256: none
summary: "Deduplicated local skill installation via shared ~/.agents/skills capability table and duplicate-discovery warnings (PR #261 2b7b2ff, archived in PR #263 42899bb, Issue #259 closed)."
---

# Change Brief: Install Skills Once via Shared ~/.agents/skills

## Goal

Make `install:local` install each skill package exactly once per agent: agents that
discover the shared `~/.agents/skills` directory receive the shared copy only, and
agent-specific directories are written only for agents that do not read the shared
directory or for packages that are genuinely agent-specific.

## Scope

- A per-client capability table in `scripts/install-local-skills.mjs`
  (`supportsSharedAgentsSkills` plus the shared vs. agent-specific destination), so
  `codex`, `opencode`, `pi`, `kilo` (pending verification) and `agy` resolve to
  `~/.agents/skills` while `claude-code`, `grok` and Hermes profiles keep their own
  directories.
- Canonical-destination deduplication of install targets, so two clients resolving to
  the same directory install once (today a second entry for the same path fails with
  `Destination changed during installation`).
- Explicit per-package agent-specific metadata (manifest/frontmatter field) that is
  the only way a package may be written into an agent-specific directory when the
  agent also reads `~/.agents/skills`; all current packages stay portable, so the
  default for shared-capable agents is "shared only".
- Collision handling for pre-existing agent-specific duplicates: report them in
  `--dry-run`, refuse without `--update`, and never silently delete or move live
  copies (existing `.skills-backups/<batch>/` semantics apply).
- Detection of secondary discovery paths that cause duplicates without an extra
  install (Grok also reads `~/.claude/skills`; Codex loads both `~/.codex/skills` and
  `~/.agents/skills`), surfaced as duplicate-discovery warnings.
- Synchronized updates to `README.md`, `scripts/AGENTS.md`, `CHANGELOG.md`, the
  affected `docs/` guides, and `tests/local-profile-installation.test.mjs`,
  `tests/native-installation.test.mjs`, `tests/documentation.test.mjs`.

## Hard Invariants

- No agent ends up with two discoverable copies of the same package after a clean
  install; no regression for agents that cannot read `~/.agents/skills`.
- Existing installed copies are never removed or overwritten without `--update`, and
  every replacement keeps a full backup under the target's `.skills-backups/<batch>/`.
- `--dry-run` writes nothing and reports the resolved destinations, the deduplicated
  targets and any detected duplicate-discovery conflicts.
- Installer guarantees that already hold stay intact: no symlinked destinations, no
  source/destination overlap, staged copies before activation, no project-local
  writes, partial-failure reporting instead of a false cross-target transaction.
- Capability claims are evidence-backed per pinned client version; unverified clients
  are treated as *not* shared-capable (fail-safe towards agent-specific install).
- Public-repo hygiene: no machine-local paths; `node scripts/wiki-check.mjs` and the
  repository's `npm test` / `npm run build` gates pass.

## Non-Goals

- Adding first-class `--client` targets for `opencode`, `pi` or `kilo` beyond what the
  deduplication and capability table need (separate brief if wanted).
- Changing Hermes profile installation, hub registration or published well-known
  sources.
- Automatic pruning of already-installed duplicate copies on operator hosts; a
  one-time authorized `install:local --update` plus manual review covers the cleanup.
- Changing package content or skill behaviour.

## Done Looks Like

- A single `install:local` run on a host with Codex + Antigravity + Claude Code + Grok
  writes `~/.agents/skills` once and writes agent-specific directories only for the
  clients that need them, with the plan visible in `--dry-run`.
- Tests assert the capability table, destination deduplication, agent-specific
  metadata routing, and the duplicate-discovery warnings.
- README/`docs/` describe one shared location plus the explicit agent-specific
  exceptions, and no longer advise copying the same package into two locations.

## Evidence

- `scripts/install-local-skills.mjs` (client definitions) maps one fixed destination
  per client with no shared-directory capability and no destination dedup:
  `claude-code` → `~/.claude/skills`, `codex` → `~/.agents/skills`,
  `agy` → `~/.gemini/config/skills`, `grok` → `~/.grok/skills`.
- Verified capability matrix (2026-12-06): Codex reads `~/.agents/skills` (and also
  `~/.codex/skills`); Antigravity `agy 1.5.25` changelog in the installed binary adds
  user-global `~/.agents/skills` discovery with `~/.gemini` taking precedence on name
  collisions; Claude Code official skills docs (updated 2026-12-04) list personal
  skills only at `~/.claude/skills` and the only `~/.agents/skills` reference in
  `claude 2.1.332`/`2.1.337` is the Cursor-compat import scanner; Grok has no
  `.agents/skills` reference but reads `~/.claude/skills`; OpenCode discovers
  `~/.config/opencode/skills`, `~/.claude/skills` and `~/.agents/skills` (docs plus
  binary resolving `~/.agents`); Pi discovers `.agents/skills` (repo README and Pi
  docs); Kilo's current docs point personal sharing at `~/.agents/skills` while this
  repo's README still documents `~/.kilo/skills` — needs verification before it is
  marked shared-capable.
- Host state (Windows): the same packages exist in `~/.agents/skills` (17),
  `~/.claude/skills` (18) and `~/.gemini/config/skills` (17) — the Antigravity copy is
  a pure duplicate.
- No double install from this repo for OpenCode/Pi/Kilo: the installer has no target
  for them, and on the WSL host `~/.config/opencode/skills`, `~/.pi/agent/skills` and
  `~/.kilocode/skills` contain only `codebase-memory`/`find-skills` from other sources
  (no package from this repository); the Windows host has no OpenCode/Pi/Kilo skill
  directories at all. Those foreign skills are nevertheless duplicated for agents
  that read both `~/.agents/skills` and their own directory.
- One-time host cleanup performed 2026-12-06 (outside this change, backups under each
  target's `.skills-backups/dedup-2026-12-06-shared-agents-skills/`): Windows
  `~/.gemini/config/skills` (17 stale packages) and WSL `~/.gemini/config/skills`
  (9 stale packages), `~/.codex/skills`, `~/.config/opencode/skills`,
  `~/.pi/agent/skills`, `~/.gemini/skills` duplicates. Kept: `~/.claude/skills`
  (Claude Code cannot read the shared directory), `~/.cursor/skills` and
  `~/.kilocode/skills` (shared-directory support unverified, fail-safe keep).
- Residual duplicate that deletion cannot fix: OpenCode also discovers
  `~/.claude/skills`, which Claude Code requires, so any package present in both
  `~/.claude/skills` and `~/.agents/skills` is still discovered twice by OpenCode —
  the capability table needs a precedence/dedup story, not just a destination rule.

## Next action

Verify the Kilo and pinned-Windows Antigravity shared-directory support, then freeze
the capability table and destination-dedup design in an OpenSpec change before
touching `scripts/install-local-skills.mjs`.
