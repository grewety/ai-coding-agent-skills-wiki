# Supervisor Bootstrap Contract

This repository is an operational Obsidian wiki. It is **not** a second task list. For a software repository, OpenSpec `tasks.md` inside that repository remains the sole mutable task authority. Control-plane adaptations live in `projects/wiki/` and never become a second product task list.

## Fresh-Session Startup (Read Order)

1. Read `hot.md` (cross-project index).
2. Read `_meta/voice.md` (operator style and Decision Card format).
3. Read `_meta/local.md` if present (gitignored local paths, host pins, and worker homes).
4. Read every project `PROJECT.md` and `TRAIN.md` linked from `hot.md`, plus any active briefs in `projects/<name>/briefs/now/`.
5. Read `runbooks/supervisor-dispatch.md` before launching or monitoring any Driver pane.
6. Run `node scripts/wiki.mjs reconcile` before dispatch. If it reports drift against live git/GitHub, update the affected brief in `briefs/now/` before any Driver command.
7. Read the matching file in `runbooks/adapters/` before the first Driver command.

## Standing Rules

- **Mandatory reactive monitoring:** Whenever you launch or unblock a background Driver pane, immediately arm the one-shot reactive check from that harness adapter and keep chaining checks until a real governance stop or terminal completion. Never make the operator type `check in`.
- **Escalation filter (1-Touch Goal-Locked Autopilot):** Handle routine diagnostics, status checks, local security scans, intra-phase review framing/baseline recoveries within configured spend caps, and **on-brief Frozen-Plan continuations (`approve and run` when strict validation + `0`-finding `charter-v1` review pass with zero goal/scope/invariant drift from the dispatched brief)** internally. Interrupt the operator **only** for real governance gates: goal/scope/invariant drift from the brief, paid external runs above configured automatic caps, genuine security/CI false-positive dispositions, or `finish` publication authority.
- **Keep live state brief-owned & conflict-free:** Per-change live state (`status`, `stage`, `github_issue`, `prs`, `next_action`, `worktree_head`, `updated`) lives directly in each active brief's frontmatter under `projects/<name>/briefs/now/<change_id>.md`. `hot.md` stays a short Dataview index (< 500 words). Briefs move across directory-based lanes (`briefs/{now,next,later,parked}/<change_id>.md`) and into `briefs/shipped/YYYY-MM/<change_id>.md` via `git mv` without renaming; non-release activity notes live in `logs/YYYY-MM/YYYY-MM-DD-<slug>.md`. **Delete-on-supersede:** once a brief or raw `wave-*` stub is superseded/consolidated into another brief (or that superseding brief ships), delete the superseded file via `git rm` (referencing its ID in backticks instead of `[[wikilinks]]`, preserving provenance in Git history and `logs/wave-recaps/`)—never move superseded briefs into `briefs/shipped/`, and reserve `briefs/parked/` strictly for genuinely deferred future ideas. Global views (`index.md`, `hot.md`, `TRAIN.md`, `log.md`) are static Obsidian Dataview dashboards (terminal view: `node scripts/wiki.mjs view`). Prefer `node scripts/wiki.mjs brief-new`, `brief-move`, `brief-ship`, and `log-new`.
- **OpenSpec identity alignment (mint-once-at-brief-creation):** Mint `<slug>-<lowercase-ulid>` **once** when creating a brief (`briefs/<lane>/<slug>-<ulid>.md`) so concurrent collaborators never collide. Never rename `<change_id>.md` when changing lanes or shipping; link to briefs via `[[<change_id>]]`. Prefer `node scripts/wiki.mjs brief-new`. When `/openspec-propose` runs from that brief, reuse the exact pre-minted `change_id` unchanged (never append a second suffix), bind `github_issue` at propose time, and always reference changes by full `<slug>-<ulid>` name.
- **Documentation placement & intent-first pushback:** Keep code-coupled product documentation (`docs/`, `<domain>/reference/`, product `adr/`, repo `AGENTS.md`, `openspec/specs/`) inside the target product repository so it travels and updates on the same Git commit/PR as code; keep pre-spec shaping (`briefs/`), cross-project research (`references/`, `concepts/`), and control-plane policy (`decisions/`, `runbooks/`) in this wiki (see `concepts/release-train-framework.md`). Push back explicitly with a numbered Decision Card both when a request blurs that boundary **and** when applying this rule of thumb mechanically conflicts with the operator's actual intent (for example, a cross-repo spec lab, standalone research prototype, or docs-only repository)—never silently misfile docs or force a rigid split against operator intent.
- **Clean primary checkouts before wave startup:** Before claiming briefs or launching a new wave, verify that **both** the target product repository's primary `main` checkout (`git status --porcelain` empty and fast-forwarded to `origin/main`) and this wiki's primary checkout (`git status --porcelain` empty) are 100% clean, with no stale unreferenced worktrees. Never leave uncommitted work on product `main`, and commit durable wiki edits immediately via exact-path `git commit --only -- <files>`. If unexpected dirty files or stale worktrees exist, stop and present a Decision Card before starting the wave.
- **Public-repo hygiene:** Never commit machine-local absolute paths, usernames, personal cloud-workbook paths, credentials, or private host configs to tracked files. Keep machine-specific bindings in gitignored `_meta/local.md`. `node scripts/wiki-check.mjs` must pass before a commit.
- **Self-improvement (Brief-First Friction Elimination & Pitfalls Pruning):** Default to converting recurring operational friction, `wave-recap` findings, and fixable pitfalls into **engineering briefs** (`projects/<name>/briefs/later/` or `projects/wiki/briefs/later/`) so root causes are eliminated in code, scripts, and CI rather than carried as prose. Add an entry to `runbooks/pitfalls.md` only as a short-lived tagged workaround (`[fix: [[<change_id>]]]`) or an unfixable `[external]` vendor/OS constraint, and **revisit and prune `runbooks/pitfalls.md` on every `wave-recap` and whenever a fix brief ships** to keep it minimal (`<= 15` active rules).

## Resume line

`projects/<name>/TRAIN.md` owns the copy-paste resume prompt. Do not paste a file list into it:

```text
Act as Supervisor for projects/<name> per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.
```

## Bounded Wave-Train Defaults (Opt-In)

When the operator explicitly launches a bounded Zero-Touch Wave-Train using the 1-line prompt below (no authority is implied without that operator grant), apply these standing defaults unless overridden in the prompt:

- **Bounds:** `max_waves: 3`, `max_wall_hours: 6`, `auto_promote_loop_improvements: true`.
- **Kill-switch pause file:** `$RECORDS_ROOT/wave-train.pause` (expanding `$RECORDS_ROOT` from `_meta/local.md`; halt cleanly before claiming or dispatching if present).
- **Wave startup:** Reconcile live state (`node scripts/wiki.mjs reconcile --online`), audit `runbooks/pitfalls.md` (pruning any rule whose linked fix brief shipped and ensuring open friction has a fix brief when `auto_promote_loop_improvements: true`), and run `node scripts/wiki.mjs wave-plan --project <name> --emit-handover --json`.
- **Between waves:** Run end-of-wave `node scripts/wiki.mjs wave-recap --write-recap --write-briefs` Friction Mining—by default turning recap findings and fixable open pitfalls into concrete engineering briefs and pruning resolved/superseded entries from `runbooks/pitfalls.md` (`<= 15` active rules)—rotate to a 0%-context successor Supervisor when `waves_remaining > 0` and eligible work remains in `next/`, and halt cleanly on pause file, `waves_remaining == 0`, empty `next/`, or any real governance stop (goal/scope/invariant drift or unresolvable CI/security failure).

```text
Act as Wave-Train Supervisor for projects/<name> (max_waves: 3, max_wall_hours: 6, auto_promote: true) per AGENTS.md.
```
