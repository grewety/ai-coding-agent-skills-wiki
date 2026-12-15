---
title: Change Brief — Delivery Preflight, Codex Qualification, Hash-Bound Corrections, and Closeout Hardening
type: brief
project: ai-coding-agent-skills
slug: delivery-preflight-codex-qualification-and-closeout-hardening
change_id: delivery-preflight-codex-qualification-and-closeout-hardening-01m8khys05r8g50b0zxz31zqbd
github_issue: 104
prs: "105, 106"
lane: shipped
status: shipped
stage: finishing
worktree_head: 60a1a33e3344c1b4aca4bded1d4f7285dfe7a2cd
next_action: "Closure PR #106 open (Aikido Deep Review & push verify green, 0 threads); merging and verifying GitHub Pages parity"
updated: 2026-11-29
shipped_date: 2026-11-29
shipped_commit: c16be0daffe07e7aa08d1aefa1f7121718ff61e2
receipt_sha256: 557714f65fc68c5edf7a956ca00ff7ac45abfe45c58461463b98a0d8f7898fd7
summary: "Shipped Codex 0.172+ schema-4 qualification, replayDirectEditCustody, receiptSchemaVersion 2 correctionSha256, 0.12s delivery-preflight.mjs (49/50 files, <=65536B), stream-verified Hermes baseline diff, pr-watch --settle-all, and verify-pages-parity.mjs (137/137 live Pages parity; skills 0.29.1 / 1.14.4 / 1.19.1)."
---

# Change Brief: Delivery Preflight, Codex Qualification, Hash-Bound Corrections, and Closeout Hardening

## Goal

Eliminate the remaining rework loops, wasted review dollars, and manual closeout glue observed during `#98` and `#99`: repair Codex `0.172.0+` qualification in `run-implementer.mjs` (plus a first-class direct-edit closure custody mode), replace raw 6.5 KB `identity.correction` receipt echoes with compact `correctionSha256` binding, add a fast `< 2s` local preflight guard (file-size limit, Hermes file count, packet/cost estimate, Hermes env resolution), make `pr-watch` settle all in-flight checks before escalating, and ship a deterministic GitHub Pages byte-parity verifier. **Fail-closed alternative:** reject any direct-edit closure that lacks explicit operator authorization or exact gate/review hashes, and keep full receipt/export verification on disk unchanged.

## Observed Friction (`#98` & `#99` Retrospectives)

1. **Broken Codex `0.172.0` implementer qualification & closure custody gap:** `run-implementer.mjs` schema-4 qualification failed on Codex `0.172.0`, forcing fallback to direct-edit Driver execution on `#98`. That fallback then caused an extra operator stop at closure because `schemaVersion: 2` `receipt_guard` required retained `protected-finish` checkpoints and `gate-run:` bindings that only exist for worker-executed runs.
2. **6.5 KB `identity.correction` receipt echo failures (`$5.00` wasted):** `approach-03` and `approach-04` failed `invalid-receipt: packet-proof` because the reviewer LLM had to echo a ~6.5 KB nested `identity.correction` JSON object verbatim inside the 1-line receipt and dropped a single closing `}`.
3. **Late-stage size, file-count, and Hermes env surprises:** `delivery-cli.mjs` hit `73,120 > 65,536` bytes (verifier `fileLimit`), `openspec-delivery` hit `52 > 50` files (Hermes `too_many_files`), `#99` `candidate-01` exceeded the 524 KB 1-packet cap (`785 KB`), and Hermes v16 failed with `ModuleNotFoundError: No module named tools` until `HERMES_SOURCE`/`PYTHONPATH` were wired manually.
4. **Premature PR escalation while `Aikido Deep Review` was still running:** On PR `#102`, stopping on the first `Aikido: check code` failure forced an extra wait cycle before Deep Review finished and surfaced `#4731075812` and `#4731079414`.
5. **Ad-hoc `/tmp/*-pages-parity.py` closeout scripts:** Both `#99` and `#98` hand-rolled throwaway Python scripts to verify live GitHub Pages byte parity after closure PR merge.

## Scope

1. **Codex `0.172.0+` Implementer Qualification & Direct-Edit Closure Custody (`run-implementer.mjs` / `delivery-cli.mjs` / `change-guard.mjs`):**
   - Fix `run-implementer.mjs` schema-4 qualification for Codex `0.172.0+` so worker-backed execution works out of the box without direct-edit fallback.
   - Add an explicit, fail-closed `direct-edit` archive receipt path (`schemaVersion: 1` or explicit disposition flag) that validates exact candidate/merge SHAs, review report/status hashes, and integrated gate hashes without fabricating `protected-finish` checkpoints.
2. **Hash-Bound `identity.correction` in Review Receipts (`review-candidate.mjs` / `review-admission.mjs`):**
   - Replace verbatim `identity.correction` object echoing in the reviewer's terminal 1-line JSON receipt with `correctionSha256` (64-char SHA-256 of the canonical correction JSON retained in the export/request).
   - Keep full on-disk verification of `beforeInputs`/`amendedInputs` in offline replay unchanged.
3. **Fast Local Preflight (`delivery-cli.mjs preflight`):**
   - Single `< 2s` command checking: (a) verifier per-file byte limit (`<= 65,536` bytes) across changed/skill scripts, (b) Hermes skill-package file count (`<= 50` files per skill), (c) estimated review packet count and max USD against the configured cap, and (d) auto-resolved `HERMES_SOURCE`/`PYTHONPATH` readiness + baseline diff invocation.
4. **Consolidated PR Check Settlement (`evidence-cli.mjs` `watchPullRequest` / `pr-watch --settle-all`):**
   - Add `--settle-all` mode so `pr-watch` waits for all in-flight checks (`verify`, `Aikido: check code`, `Aikido: Deep Review`) to reach terminal state before returning a single consolidated failure/blocked summary.
5. **Deterministic GitHub Pages Parity Verifier (`scripts/verify-pages-parity.mjs`):**
   - Ship a packaged Node CLI that compares every built `dist/` file byte-for-byte against the live GitHub Pages URL (with bounded retries for CDN propagation) and emits structured JSON (`{ files, matched, failures }`) with zero `/tmp/*.py` glue.

## Hard Invariants

- Never weaken exact-SHA binding, zero-waiver coverage, whole-file proof, or fail-closed receipt verification.
- `correctionSha256` binding must verify exact canonical-JSON equality against the sealed export/request during offline replay.
- `verify-pages-parity.mjs` must fail closed on any missing file, non-200 status, or byte mismatch.

## Non-Goals

- Weakening `Aikido` or `Hermes v16` security gates or bypassing `protected-finish` when worker execution is active.
- Replacing `[[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]]` (cost ledger settlement, rebase-safe plan digests, and bounded PR auto-remediation stay in that brief).

## Done Looks Like

- `run-implementer.mjs` passes live qualification on Codex `0.172.0+`, and operator-authorized direct-edit runs close cleanly with zero schema-custody stalls.
- Amended `approach` reviews bind `identity.correction` via `correctionSha256` with zero truncated-JSON `packet-proof` failures.
- `delivery-cli.mjs preflight` catches `> 65 KB` scripts, `> 50`-file skill packages, packet/budget overruns, and Hermes env issues in `< 2s`.
- `pr-watch --settle-all` waits for all CI + Aikido checks to settle before escalating, and `scripts/verify-pages-parity.mjs` replaces ad-hoc `/tmp/*.py` parity checks.
