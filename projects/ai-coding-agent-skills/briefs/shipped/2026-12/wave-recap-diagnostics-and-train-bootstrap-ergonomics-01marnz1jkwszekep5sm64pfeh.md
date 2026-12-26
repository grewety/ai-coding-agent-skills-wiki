---
title: Change Brief — Improve wave-recap diagnostics, default scope_specs, and Wave-Train bootstrap
type: brief
project: ai-coding-agent-skills
slug: wave-recap-diagnostics-and-train-bootstrap-ergonomics
change_id: wave-recap-diagnostics-and-train-bootstrap-ergonomics-01marnz1jkwszekep5sm64pfeh
github_issue: "1054"
lane: shipped
status: shipped
stage: pr-watch
priority: 12
depends_on: session-rotation-and-delivery-test-split-01marv2n5vyxz97b9ey3z1mecp, two-stage-second-opinion-review-and-agy-stream-json-01marnyqjb5cv9f9s2w9zd7tx4
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, tests/delivery-runtime.test.mjs, tests/xdg-records.test.mjs
scope_specs: delivery-wiki, release-train-supervision
prs: "1055, 1056"
next_action: "PR #1055 merged (3751b122), archive PR #1056 merged (743111c9); shipping brief (#1054)"
worktree_head: c5579e74d817e5192fec942014496b12f1193e4a
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 3751b122f9c6da45c9cf3028df047b773ac6a275
review_gates_required: none
receipt_sha256: none
summary: "Diagnose wave-recap fields, default scope_specs to none, and add Wave-Train --preflight (#1054, PRs #1055/#1056)"
---

# Change Brief: Improve wave-recap diagnostics, default scope_specs, and Wave-Train bootstrap

## Goal

Eliminate opaque closeout and first-run onboarding errors across `wiki.mjs wave-recap`, `brief-new`, and `wave-train.mjs` by surfacing exact field-level schema diagnostics, emitting `scope_specs: none` by default on newly minted briefs, and providing a single structured bootstrap/preflight checklist for new Wave-Train projects.

## Verified Findings

Observed during live Wave-Train onboarding and end-of-wave `wave-recap` execution on a newly adopted project:

1. **Opaque `invalid closed record` errors in `wiki-wave-recap.mjs`:**
   - `auditWave` (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs:479-484`) checks 9 separate conditions (`schema_version === 1`, `project`, `wave_id` slug/length, `date` calendar/range, `state` in `["completed", "halted"]`, `friction_log.source`, `friction_log.sha256` 64-hex digest) in a single `if (...)` and throws `Wave verification record <path>: invalid closed record` without stating which field failed.
   - Similarly, `auditFriction` requires `complete: true` and string-formatted `events[]` (rejecting structured event objects) with no built-in scaffold helper to emit a valid record pair.
2. **`brief-new` briefs fail `wave-recap` drift audit when `shipped_change_ids` is set, while `scope_specs: none` falsely collides in `overlap-check`:**
   - `briefTemplate` (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs:83-108`) does not include `scope_specs`, whereas `shippedCapabilities` (`wiki-wave-recap.mjs:134-141`) throws `Missing or ambiguous shipped scope for <id>` whenever `shipped_change_ids` is supplied and any shipped brief omits `scope_specs`.
   - Conversely, setting `scope_specs: none` on multiple briefs causes `wiki.mjs overlap-check` (`wiki-overlap.mjs`) to expand `"none"` into a literal `openspec/specs/none` path and report false `path_overlap` / `spec_overlap` collisions—even though `wiki-wave-recap.mjs` explicitly treats `"none"` as zero capabilities.
3. **Piecemeal first-time Wave-Train onboarding stops:**
   - Launching `wave-train.mjs` on a newly adopted project surfaces missing `PROJECT.md` `merge_authority`, missing private `RECORDS_ROOT` (`0700`), missing `grant.json`, or missing `_meta/local.md` pins one error at a time instead of presenting a single deterministic bootstrap/preflight checklist.

## Scope

### 1. Field-specific `wave-recap` diagnostics & record scaffolding (`wiki-wave-recap.mjs`)
- Replace the monolithic `invalid closed record` throw in `auditWave` with a deterministic list of exact failing field names and expected formats (for example: `date (expected YYYY-MM-DD >= 1970-01-01)`, `state (expected "completed" | "halted")`, `friction_log.sha256 (expected 64-char hex SHA-256)`).
- Surface similarly clear field-level diagnostics in `auditFriction` (for missing `complete: true` or non-string `events[]` entries) and `shippedCapabilities` (explaining explicitly when a shipped brief is missing `scope_specs` and showing the exact frontmatter line to add).
- Add a read-only/scaffold option (e.g., `wave-recap --scaffold-record` or dedicated helper) that prints or initializes a schema-valid `verification.json` + `friction.json` skeleton in private `RECORDS_ROOT` without overwriting existing signed records.

### 2. Default `scope_specs: none` in `briefTemplate` & sentinel handling in `overlap-check` (`wiki-transition.mjs`, `wiki-overlap.mjs`)
- Include `scope_specs: none` in `briefTemplate` so every newly minted `brief-new` file is immediately compatible with `wave-recap` drift audits after shipping unless narrowed to specific OpenSpec capability keys.
- Teach `overlap-check` (`wiki-overlap.mjs`) to treat `scope_specs: none` as the empty capability set (matching `wiki-wave-recap.mjs`) rather than expanding it to `openspec/specs/none` and reporting false `path_overlap` / `spec_overlap` collisions across unrelated briefs.
- Preserve full backward compatibility with existing briefs and `wiki-check.mjs --strict`.

### 3. Unified Wave-Train bootstrap preflight (`wave-train.mjs`)
- Add a structured preflight/bootstrap report in `wave-train.mjs` (invokable read-only, e.g., `--preflight --json` or on startup failure) that checks all prerequisites in one pass—`PROJECT.md` `merge_authority`, private `RECORDS_ROOT` existence and `0700` permissions, `grant.json` validity, and `_meta/local.md` binding—returning every missing/invalid item together with exact remediation commands rather than halting on the first missing prerequisite.

### 4. Tests (`tests/delivery-runtime.test.mjs`, `tests/xdg-records.test.mjs`)
- Add unit tests verifying:
  - Each invalid `verification.json` and `friction.json` field produces a specific diagnostic naming the failing key (without leaking private absolute paths outside `RECORDS_ROOT`).
  - `briefTemplate` emits `scope_specs: none` and passes `wiki-check --strict` and `wave-recap` drift audit after shipping.
  - `wave-train.mjs` preflight aggregates all missing bootstrap prerequisites in one structured JSON/text report and preserves all existing fail-closed guards.

## Hard Invariants

- Never relax strict fail-closed validation on closed wave records, SHA-256 digests, `0700` private `RECORDS_ROOT` permissions, or Ed25519/receipt verification—only improve diagnostics, defaults, and scaffolding.
- Never overwrite an existing signed `verification.json` or `grant.json` during scaffolding.
- Never print secret values or unredacted credentials in preflight/diagnostic output.
- Keep zero machine-local paths, usernames, or private host configs in tracked files.

## Non-Goals

- Auto-creating `PROJECT.md` governance grants or bypassing operator authority for `merge_authority` or `grant.json`.
- Changing the canonical `wave-recap` JSON schema version (`schema_version: 1`).

## Done Looks Like

- A malformed `verification.json` or `friction.json` reports the exact failing field(s) and expected format on the first run.
- Every brief created via `wiki.mjs brief-new` includes `scope_specs: none` and works cleanly with `wave-recap` drift audits once shipped.
- Running `wave-train.mjs` preflight on a fresh project returns one complete, actionable bootstrap checklist instead of piecemeal startup errors.
- `node --test tests/delivery-runtime.test.mjs tests/xdg-records.test.mjs`, `npm run check:candidate`, and `npm run build` pass cleanly.
