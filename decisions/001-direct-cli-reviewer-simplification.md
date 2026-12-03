---
title: ADR 001 — Direct-CLI Independent Reviewer Simplification
type: decision
status: shipped
date: 2026-11-27
related_issue: https://github.com/grewety/ai-coding-agent-skills/issues/74
---

# ADR 001: Direct-CLI Independent Reviewer Simplification

## Context
Tier A (`bwrap` minimal-rootfs + Unix-socket relay + `.so` pinning) and Tier B (OS-confined dedicated-auth) containment introduced high setup complexity, Linux-centric friction, and narrowed the pool of usable reviewer CLIs (e.g., blocking interactive/OAuth clients like `grok` and `pi`).

## Decision
Replace Tier A and Tier B OS-containment reviewer machinery with a single **Direct-CLI Independent Reviewer** default across **Linux, Windows, and macOS** supporting all 8 CLI clients (`claude`, `codex`, `grok`, `pi`, `hermes`, `opencode`, `kilo`, `agy`):
- Review runs against a **disposable packet copy** outside the active repository.
- Pre/post **untouched-worktree integrity verification** guarantees zero mutation of the target repo.
- **Wall-clock process-tree termination** bounds runtime cleanly across platforms.
- **Strict `BEGIN_REVIEW_RECEIPT` / `END_REVIEW_RECEIPT` `--verify`** enforces exact-SHA and coverage integrity.
- Remove obsolete Tier A/B code, tests, docs, and historical prose from active repository files while preserving `openspec/changes/archive/` and Git history intact.

## Consequences
- Dramatically simpler onboarding and wider multi-client/multi-OS adoption (~4,000+ lines of containment plumbing removed).
- Independent review still preserves fresh-session isolation, exact-SHA verification, and untouched-worktree safety.
- Tracked in change `direct-cli-reviewer-simplification-01m8deqc2446agfqswc0cb0gex` ([#74](https://github.com/grewety/ai-coding-agent-skills/issues/74)).
