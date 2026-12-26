# Wave wave-16

## Retrospective

### 1. What determined the critical path?

Wave 16 ran sequentially on 01marnz1jkwszekep5sm64pfeh (#1054) after operator-approved A1 install of @fission-ai/openspec@2.4.2. Critical path was Phase 1 + charter-v1 R1-R3 -> plan freeze (8ad279c1) -> Phase 2 implementation (0d91a54d) -> R1 paired review (Opus 5.6 + Neon changes-requested on 1 High installedWiki() path escape + 1 Low) -> fix-1..fix-4 with Opus R2-R5 (0 findings at c5579e74; 467 passed, 5 skipped; check-candidate ok; OpenGrep 0 findings) -> PR #1055 CI + squash-merge (3751b122) -> Publish/Verify main CI + 254/254 Pages parity -> archive PR #1056 (743111c9, #1054 closed) + local skill updates + wiki runtime upgrade 1.39.2.

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) Neon R1 caught an installedWiki() symlink/vault escape and missing 0o700 on decisionRecordsRoot, while Opus R2-R4 caught missing --records-root remedy targeting, non-scalar scope_specs guard, --root helper order, and paths.verifyRoot(root) isolation across fix-1..fix-4; (2) freeze-plan rejected local-timezone issued_at and missing planDigest; (3) archive worktree --no-link-node-modules omitted yaml for validate-openspec-metadata.mjs until node_modules was copied; (4) bare install-local-skills.mjs --update tripped a pre-existing Hermes hub registration conflict on autonomous-implementation-review until clients were targeted explicitly.

### 3. How efficiently did we use tokens?

Reused single warm Codex Driver (t25, turns 1-9) across Phase 1, Phase 2, and fix-1..fix-4; ran incremental prior-review Opus R2-R5 plus 114-rule OpenGrep; retired t25 and worktree immediately upon 3751b122 merge; upgraded wiki managed runtime to 1.39.2 (73489d7) and shipped the brief (5d05144) before rotating to Wave 17.

### 4. What unexpected problems did we encounter?

Observed five tooling quirks: (1) tests/wiki-bootstrap-installers.test.mjs (install.sh exec </dev/tty) hangs under PTY run_command and umask 002 breaks privateCheckoutIdentity unless run as umask 022 && TMPDIR=/var/tmp setsid -w ... </dev/null; (2) run-readonly-review.mjs rejects ambient profile overlap and non-empty permission_denials in --prior-review; (3) freeze-plan requires UTC issued_at <= Date.now() plus planDigest; (4) archive worktrees need node_modules for validate-openspec-metadata.mjs even when archive-change.mjs passes --no-link-node-modules; (5) install-local-skills.mjs bare --update aborts on conflicting Hermes hub registration unless scoped to claude-code/codex/agy.

### 5. Which limits are approaching?

check-candidate.mjs reported ok:true with 7 real headroom alerts: openspec/specs/delivery-wiki/spec.md (44,977 / 45,000 B, 23 B margin), openspec/specs/release-train-supervision/spec.md (44,950 / 45,000 B, 50 B margin), openspec/specs/contained-independent-review/spec.md (41,851 B), openspec/specs/openspec-integration/spec.md (38,778 B), wiki-delivery-sync/SKILL.md (23,823 / 24,000 B, 47/60 files), and openspec-delivery (47/60 files). runbooks/pitfalls.md stays at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

One justified governance Decision Card A (A1) at Wave 16 startup to install @fission-ai/openspec@2.4.2; zero interruptions thereafter through review remediation, merge, Pages parity, archive, local skill update, and runtime upgrade.

### 7. How should the plan change?

Shipped 01marnz1jkwszekep5sm64pfeh (#1054, PRs #1055/#1056), upgraded wiki runtime to 1.39.2 (73489d7), confirmed Wave 17 brief codex-sandbox-git-and-agy-stream-json-guidance-01marta3eyfextb2cy1harqe0f in briefs/next/ is now unblocked (docs-only references, safely avoiding 45,000 B spec headroom caps), and queued spec-split / closeout ergonomics visibility for post-Wave-17 prioritization.
