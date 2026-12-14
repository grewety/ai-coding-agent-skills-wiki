---
title: Hermes Adapter
type: runbook
updated: 2026-12-14
---

# Hermes Adapter

## Director authority

The `default` director may run read-only intake (`issue-intake`, `reconcile`, `wave-plan`, `heartbeat`), make orchestration calls and display Decision Cards. It never writes the product checkout, runs `gh pr merge` or holds a Driver phase grant. Only the verified project Supervisor launches and monitors Drivers under separate authority.

Pass only reviewed brief fields and validator output from intake. Keep raw issue and PR bodies, comments and attachments out of dispatch-capable sessions. Models cannot select lane, owner, scope, priority or profile from contributions, descriptions or handovers. B2.2 requirements analysis needs a separate, proven isolated profile. Never reuse `default` or any Supervisor profile. Use manual review if isolation is missing or unproven.

## Resolve the Supervisor

Runtime `1.29.0` selects by `(vault_root, project_key)`. Use the canonical primary vault as cwd and the exact project key from the grant. Several projects share that cwd. The binding of record is gitignored `_meta/local.md` in the primary vault.

| Project | Optional override | Default | Exact description |
| :--- | :--- | :--- | :--- |
| Product | `hermes_profile` on its `projects:` entry | `<repo-slug>-supervisor` using the part after `/` in `repository` | `vault=<canonical-root> project=<key> repo=<owner/repository>` |
| `wiki` | One unfenced, unindented `- wiki: <profile>` line under `## Async Decision Gate & Orchestrator` | `wiki-supervisor` | `vault=<canonical-root> project=wiki` |

Do not add a repository binding for `wiki`. Profile IDs must match `^[a-z0-9][a-z0-9_-]{0,63}$` and cannot be `default`. The plain-text `hermes profile describe <profile>` output mirrors the binding for humans and Kanban. Require the exact line above, bare or in a single `Description:` field. Any `Profile:` field must match the selected profile.

Run `node scripts/wiki.mjs env-probe --json` privately in the primary vault. Inspect the project's `hermesSupervisor.status`. A `fail` blocks dispatch. A `skip` leaves the binding unverified, as expected for implicit defaults. Immediately before each authorized launch, including retries and after any binding change, run the explicit check even for defaults.

```sh
node scripts/scaffold-paths.mjs verify-hermes --root "<vault>" --project "<key>" --json
```

Require exit zero, JSON `status: "pass"` and a returned `profile`. Stop on missing, unreadable or mismatched bindings. Use only that profile for the same vault and project. Verification grants no authority.

## Wakeup and dispatch

Hermes owns no reactive timer. Once qualified, schedule a `hermes cron` script to run `node scripts/wiki.mjs heartbeat --all-projects --json` with the pinned `--root <vault>` and `--records-root <dir>` before starting an agent. Require successful JSON with `action: "dispatch"`. Idle, held, malformed or failed results start no session. Reconcile prior invocations before retrying. Check adoption, launch grant, exclusive claim, run limits and spend caps independently.

For Hermes 1.0.3 pass an argument vector and an owner-private query file.

```sh
hermes -p <profile> chat --in <vault> --query-file <owner-private-query-file> --oneshot
```

While a Driver runs, arm [Orca](orca.md) `orca orchestration` push wakeups or [Herdr](herdr.md) `hc wait` / `herdr agent wait` with the [Supervisor monitoring floor](../supervisor-dispatch.md). Preserve the phase brief, grant, verified head and atomic private handover across rotations.

## Live qualification

Keep unattended dispatch disabled and use manual `TRAIN.md` resume until all checks pass. Retain private evidence for the exact host, client version, runtime and profile. Missing, unreadable or failed evidence keeps the route disabled.

1. Read back `env-probe` and `verify-hermes` as above. In a fresh session verify the isolated profile, effective permissions, secret and memory boundaries, and a `SOUL.md` override that pauses at governance gates regardless of default-picking rules.
2. Prove a no-dispatch cron heartbeat starts no agent. With a synthetic test grant, verify `chat --query-file <path> --oneshot` exits with the original session settled.
3. Exercise each intended host's push wakeup. Read back the exact Driver pane, session identity, linked worktree, head and private `driver-handover.json` after handoff and rotation.
4. Verify gateway authentication and exact channel and responder bindings for replies and cancellation. Pin the bridge's `--records-root <dir>`. Require the literal `cardId` and one exact two-character code. Read back `selectedOption`, scope and outcome.
5. Exercise a real stop. Recommendations, wrong cards, wrong senders, timeouts and notification failures must leave it pending with no protected action. Halt or missing outcome keeps the train paused. Recheck the live candidate and grant before acting on proceed.

## Session roles

Keep personas in host-local `~/.hermes/profiles/<profile>/SOUL.md` and profile names in gitignored `_meta/local.md`.

- For interactive pairing, use `hermes -p <profile> chat --in "$TARGET_DIR"`. [AGENTS.md](../../AGENTS.md) and [Operator Voice](../../_meta/voice.md) override persona defaults at governance stops.
- Scope pane executors to `--in "$CHANGE_WORKTREE"`. Follow the frozen plan, product `tasks.md` and target `AGENTS.md`. Stop on material scope or authority drift.
- Keep standalone `irigate` audits read-only with file search and deferred `mcp__irigate__git__*` read tools. Hermes delegates outside the supervised process tree and a bare verdict lacks the sealed receipt frame. Keep [ADR 001](../../decisions/001-direct-cli-reviewer-simplification.md) Direct-CLI review on the separately qualified reviewer pinned for the change.
- The release scanner uses `HERMES_SOURCE=<trusted-checkout> npm run test:security` independently of CLI profiles.

## Hindsight Profile Bank Isolation

Hindsight binds one static `bank_id` per profile across working directories. For shared wiki sessions allow only sanitized observations in `wiki-shared` with `memory_mode: "tools"`, `auto_recall: false` and `auto_retain: false`. Alternatively disable native memory with `hermes memory off` and use explicit repo-scoped `<hindsight-origin>/mcp/<repo-slug>/` routing.

Disable external memory for autonomous Drivers. Reviewers forbid memory plugins and memory mounts. Exclude `_meta/local.md`, credentials, private records and transport metadata from memory access and ingestion.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Intake director, project Supervisor candidate, interactive pairing, pane executor or standalone `irigate` reviewer |
| Reactive timer | None. Cron heartbeat and in-flight host wakeups remain unverified for Hermes |
| Pane control | [Orca](orca.md) or [Herdr](herdr.md) for Drivers, standalone for interactive use |
