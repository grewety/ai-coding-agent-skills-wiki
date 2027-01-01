---
title: Change Brief — Operator Ed25519 key bootstrap and signing CLI
type: brief
project: ai-coding-agent-skills
slug: operator-ed25519-key-bootstrap-and-signing-cli
change_id: operator-ed25519-key-bootstrap-and-signing-cli-01mb9defvmw5hcq0jc6ktyzhcf
github_issue: null
scope_specs: delivery-preflight-automation, delivery-wiki-onboarding, external-contribution-intake
scope_paths: skills/software-development/openspec-delivery/scripts/operator-recovery.mjs, skills/software-development/openspec-delivery/scripts/setup.mjs, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/references/operator-recovery.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/bootstrap.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, docs/openspec-operator-runbook.md, docs/environment-preparation.md, tests/approach-convergence.test.mjs, tests/delivery-operations-env-probe.test.mjs
priority: 12
depends_on: none
lane: later
status: brief
stage: brief
prs: []
next_action: "Confirm planning authority and promote to Next when ready to add virgin-host Ed25519 operator key bootstrap, signing, revocation, and readiness diagnostics."
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Operator Ed25519 key bootstrap and signing CLI

## Goal

Provide an official, operator-run Ed25519 key provisioning, signing, revocation, and readiness-check CLI integrated into `openspec-delivery` and `delivery-wiki` onboarding so that setting up a virgin workstation or fresh project immediately yields valid cryptographic operator custody without hand-crafting canonical JSON or ad-hoc OpenSSL/Node one-liners.

Today, three fail-closed subsystems already enforce Ed25519 operator signatures—deadlock recovery (`operator-recovery.mjs`), review budget extensions (`review-preflight.mjs`), and local contribution intake (`wiki-contribution-intake.mjs`)—yet no packaged command exists to initialize a virgin host's operator keypair, emit canonical `operator-key.json` and initial signed `revocations.json` with SHA-256 pins, sign agent-prepared unsigned grant drafts, or surface key/revocation health in `doctor` / `env-probe`.

## Scope

1. **Virgin-host operator key bootstrap (`init-operator-key` or equivalent operator CLI subcommand):**
   - Generate a dedicated Ed25519 private key in owner-private storage (`$CONFIG_ROOT/secrets/<project>-operator-ed25519.pem`, mode `0600` on POSIX / user-private ACL on Windows), reusing an existing key idempotently unless `--force` is explicitly supplied.
   - Emit canonical recursively-sorted compact JSON with trailing newline for `$CONFIG_ROOT/<project>/operator-key.json` (`{"publicKey":"<base64 SPKI DER>"}`, mode `0600`) and initial signed `$CONFIG_ROOT/<project>/revocations.json` (`sequence: 1`, `revoked: []`, bounded TTL, mode `0600`).
   - Optionally initialize `intake-operator-key.json` when opted in for local contribution intake, and self-verify every written file before exiting.
   - Print exact paths and SHA-256 pins (`--operator-key`, `--operator-key-sha256`, revocations path + SHA-256) without ever printing private key bytes.
2. **Operator envelope signing & revocation subcommands (`sign-recovery` / `revoke-grant` / `refresh-revocations`):**
   - Accept an agent-prepared unsigned grant JSON (`assess`, `cycles`, `disposition`, `advance`, `source`, `integration`, or review `budget-extension`), display a clear human-readable summary of `kind`, `change`, `phase`, `id`, `additions`, `actions`, `previous`, and `expires`, sign `canonical(grant)` with the project's Ed25519 private key, write canonical `{ grant, signature }\n` atomically (`0600`), self-verify, and print the file path and SHA-256.
   - Increment `sequence` monotonically and preserve all previously revoked IDs on `revoke` and `refresh-revocations`.
3. **Read-only onboarding & `doctor` / `env-probe` readiness diagnostics:**
   - Extend read-only host/environment probes (`wiki.mjs doctor` / `env-probe`) and onboarding docs (`docs/environment-preparation.md`, `docs/openspec-operator-runbook.md`, `local-environment-onboarding.md`) to report whether `operator-key.json` and `revocations.json` exist, parse canonically, pass signature checks, and remain unexpired—without ever reading private keys.
4. **Cross-platform parity (Linux, macOS, Windows):**
   - Use atomic single-link writes (`nlink === 1`), refuse symlinks/junctions and non-private paths, and match `operator-recovery.mjs`'s `privatePath` and Windows private-profile rules.

## Hard Invariants

- **Strict operator-authority boundary:** Private keys live outside repositories, worktrees, and agent-managed record ledgers. Signing and key generation require direct operator invocation (interactive TTY or explicit operator opt-in flag); Supervisors, Drivers, and automated Wave-Trains must never silently mint keys or self-sign recovery/extension grants.
- **Zero cryptographic relaxation:** Never weaken canonical JSON checks, SHA-256 pin verification, single-link `0600` / Windows ACL custody, monotonic revocation `sequence`, or Ed25519 verification in `operator-recovery.mjs`, `review-preflight.mjs`, or `wiki-contribution-intake.mjs`.
- **Idempotent & non-destructive by default:** Never overwrite an existing private key without explicit `--force`; never roll back revocation sequence numbers or drop previously revoked IDs; never print private key material to stdout, stderr, or logs.
- **Public-repo hygiene:** Keep all docs, tests, and fixtures synthetic with zero machine-local paths or personal identifiers.

## Non-Goals

- Hardware security module (HSM / YubiKey) or cloud KMS integration in the initial slice (keep the key-loading boundary clean so future providers can plug in).
- Automatic key rotation or remote key distribution across hosts.
- Reusing a user's personal SSH key (`~/.ssh/id_ed25519`) by default—operator delivery keys stay isolated from SSH authentication keys.

## Done Looks Like

- A virgin Linux, macOS, or Windows host can run one documented operator command to provision `operator-key.json` and signed `revocations.json` and immediately satisfy `delivery-cli.mjs recovery`, `record-recovery`, and `review-preflight.mjs --operator-key` with zero manual JSON formatting.
- An operator can sign an agent-prepared unsigned recovery or budget-extension draft, revoke an ID with monotonic `sequence`, and refresh an expiring revocations snapshot with self-verification on every write.
- Read-only `doctor` / `env-probe` surfaces missing, malformed, or expired `operator-key.json` / `revocations.json` with actionable next steps without ever reading private key files.
- Focused unit and cross-platform integration tests prove canonical round-tripping against real `operator-recovery.mjs` verification, symlink/non-private-path refusal, idempotent re-init, monotonic revocation, and zero private-key leakage; `npm test`, `npm run build`, `openspec validate --all --strict`, `opengrep`, and independent review pass cleanly.
