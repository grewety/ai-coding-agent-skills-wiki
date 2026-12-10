---
title: ADR 006 — Trusted GitHub Issue Intake & Maintainer Approval Gate
type: adr
status: accepted
updated: 2026-12-10
---

# ADR 006 — Trusted GitHub Issue Intake & Maintainer Approval Gate

## Context

`grewety/ai-coding-agent-skills` is a **public** GitHub repository (`repo_visibility: public`). Previously, issue tracking operated strictly one-way (`wiki brief -> gh issue create -> PR -> archive -> close issue`). Open GitHub issues filed directly on GitHub—whether by maintainers, security scanners (such as Aikido, CodeQL, or Dependabot), or external contributors—never entered the operational wiki automatically.

Automatically pulling arbitrary public GitHub issues into `briefs/next/` for a Zero-Touch Wave-Train would create a **Confused Deputy / Indirect Prompt Injection** vulnerability:
1. Any external user could open an issue containing hidden instructions (including inside HTML comments `<!-- ... -->` or zero-width Unicode characters) attempting to steer an autonomous Driver or Supervisor.
2. **Post-Approval Edit TOCTOU:** Even if a maintainer approves an externally authored issue, the author could edit the issue body *after* approval unless the approval binds to an immutable digest of the approved text.
3. **Under-Specified Scanner Exports:** Automated scanner issues (such as generic AI Code Analysis category exports without file paths) would cause autonomous Drivers to guess files and waste review budget if promoted unchecked.

## Decision

Adopt a **two-stage, fail-closed Trusted GitHub Issue Intake & Maintainer Approval Gate** inspired by Kubernetes Prow (`OWNERS` + `/approve` + `/hold`), Rust `triagebot`/`bors` (immutable snapshot binding), and GitHub maintainer-only trust boundaries (`author_association` + label gates):

1. **Tracked Maintainer Allowlist (`trusted_approvers`):**
   - Each project declares `trusted_approvers` in `projects/<name>/PROJECT.md` frontmatter using immutable numeric GitHub user IDs (`<login>:<numeric_user_id>`, e.g., `forgegod:574518`)—never trusting display names or bare mutable logins alone.
   - Live approval checks require **both** membership in `trusted_approvers` (by numeric `user.id`) **and** GitHub `author_association` in `OWNER`, `MEMBER`, or `COLLABORATOR`.
2. **Stage 1 — Read-Only Observer & Quarantine (`briefs/later/`):**
   - `node scripts/wiki.mjs issue-intake --project <name> [--online] [--write] [--json]` scans unlinked open GitHub issues without ever dispatching Drivers.
   - Deterministic code strips HTML comments (`<!-- ... -->`), zero-width/bidi control characters, and untrusted frontmatter directives before storing sanitized metadata.
   - Any unapproved issue—or any issue that fails actionability/completeness lint (e.g., missing concrete repository file paths or reproduction steps)—lands strictly in `briefs/later/` (`status: triage` or `status: needs-details`) with **zero dispatch authority**.
3. **Stage 2 — Immutable Maintainer Approval Gate (`later/` -> `next/`):**
   - An issue becomes eligible for `briefs/next/` **only** when a pinned trusted approver either:
     - Applies the maintainer-only GitHub label **`wave:approved`** (verified via GitHub issue event actor `user.id`), **OR**
     - Posts an explicit slash-command comment **`/wave-approve`** (with optional `track`, `priority`, or `scope` overrides) from a verified `trusted_approvers` numeric ID + `author_association`.
   - **Body-Hash Pinning (`source_issue_sha256`):** At approval time, intake records `source_issue_sha256` (SHA-256 of canonicalized issue title + body). If the GitHub issue body is edited after approval, `issue-intake`, `reconcile --online`, and `wave-plan` **fail closed** (`approval-stale-body-changed`) and hold the brief until a trusted approver re-approves.
4. **Remote Controls & Lifecycle Hygiene:**
   - A trusted approver can pause a queued brief remotely from GitHub web/mobile via label **`wave:hold`** or comment **`/hold <reason>`**.
   - Issues closed externally (`wontfix`, `duplicate`, `completed`) are flagged during `reconcile --online` / `issue-intake` for clean retirement rather than launching stale Drivers.
   - Intake enforces per-run proposal caps and separates `track: security`, `track: bug`, `track: loop-improvement`, and `track: feature` so external issue bursts cannot starve CI/reliability work or exceed spend caps.

## Alternatives Considered

- **Auto-promote all open issues (or all `forgegod`-authored issues) directly into `briefs/next/`:** Rejected. Public repositories remain exposed to prompt injection, and even maintainer-exported scanner issues (such as `#354`, `#356`, `#357`) can lack affected file paths and must pass actionability lint before autonomous execution.
- **Label-only approval without body-hash pinning:** Rejected. On GitHub, an external issue reporter can still edit their own issue body after a maintainer adds `wave:approved`, creating a classic post-approval TOCTOU injection window.
- **Comment-only `/wave-approve` without label support:** Rejected. Labels are faster for mobile/triage batching and are natively restricted to write/triage maintainers by GitHub permissions; supporting both label and slash-command approvals under the same numeric-ID + body-hash contract gives ergonomic flexibility without weakening security.

## Consequences

- `projects/ai-coding-agent-skills/PROJECT.md` pins `trusted_approvers: forgegod:574518`.
- `skills/delivery-operations/wiki-delivery-sync` implements `wiki.mjs issue-intake` and `wiki-check` schema support so every adopter using the delivery wiki inherits the same fail-closed intake contract.
- Unapproved external issues and under-specified scanner exports remain safely visible in `briefs/later/` without ever triggering unapproved spend or autonomous code edits.
