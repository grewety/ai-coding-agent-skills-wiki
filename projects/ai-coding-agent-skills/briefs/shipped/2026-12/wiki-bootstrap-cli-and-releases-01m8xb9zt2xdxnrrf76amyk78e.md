---
title: Change Brief — One-Liner Wiki Bootstrap (curl/irm & npx) and Versioned Releases
type: brief
project: ai-coding-agent-skills
slug: wiki-bootstrap-cli-and-releases
change_id: wiki-bootstrap-cli-and-releases-01m8xb9zt2xdxnrrf76amyk78e
github_issue: 189
lane: shipped
status: shipped
stage: finishing
prs: "190, 191"
worktree_head: "5d51e7b"
next_action: "Watching archive closure PR #191 checks before tagging v1.7.0"
scope_paths: scripts/build-distribution.mjs, scripts/build-release-notes.mjs, scripts/installers, packages/delivery-wiki-cli, .github/workflows, skills/delivery-operations/wiki-delivery-sync, docs/getting-started.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/documentation.test.mjs, tests/publishing.test.mjs
depends_on: none
updated: 2026-12-03
shipped_date: 2026-12-03
shipped_commit: c76ec80b0d7a27b5305e9f726688a86c2566e341
receipt_sha256: none
summary: "Hosted curl/irm bootstrap installers, @grewety/delivery-wiki npx CLI, deterministic v1.7.0 GitHub Release workflow, and single-owner docs overhaul"
---

# Change Brief: One-Liner Wiki Bootstrap (curl/irm & npx) and Versioned Releases

## Goal
Make bootstrapping a brand-new delivery wiki convenient and professional across Linux, macOS, and Windows by delivering three coordinated, non-interfering capabilities:
1. **Hosted one-liner installers** (`install.sh` for Linux/macOS via `curl`, `install.ps1` for Windows PowerShell via `irm | iex`) published with the static GitHub Pages distribution and GitHub Releases, with mandatory SHA-256 verification and preview-before-write ergonomics.
2. **Cross-platform `npx` CLI** (`@grewety/delivery-wiki` under `packages/delivery-wiki-cli/`) wrapping the exact same canonical `wiki-delivery-sync` scaffold/CLI so `npx @grewety/delivery-wiki init <dir>` works identically on Linux, macOS, and Windows without interfering with the hosted installers.
3. **Versioned GitHub Releases with comprehensive release notes** generated deterministically from repository metadata (skill/bundle version matrix, categorized changes, attached ZIP/installer/checksum assets, version-pinned quick-start commands, and upgrade guidance).

## Scope
- **Hosted bootstrap scripts (`scripts/installers/install.sh` and `scripts/installers/install.ps1`):**
  - Published by `scripts/build-distribution.mjs` to the GitHub Pages root (`install.sh`, `install.ps1`) and included in `checksums.json` / `SHA256SUMS.txt`.
  - Verify Node 22+ and Git prerequisites up front with actionable errors.
  - Download `delivery-wiki-starter.zip` (or the pinned release asset when `--version` is passed) and verify its SHA-256 against the published checksum file before extracting or executing anything.
  - Run `init --dry-run` first, display the preview, and prompt for confirmation before writing (unless `--yes` / `DELIVERY_WIKI_YES=1` is explicitly set).
  - Optionally configure `git config --local core.hooksPath .githooks` (unless `--no-hooks`) and chain `project-add` when `--project`, `--repo`, and `--repo-root` are provided.
- **`npx` CLI package (`packages/delivery-wiki-cli/`):**
  - Publishable ESM package `@grewety/delivery-wiki` with `bin: { "delivery-wiki": "./bin/delivery-wiki.mjs" }` and `engines: { "node": ">=22" }`.
  - Sources/bundles its scaffold and runtime deterministically from canonical `skills/delivery-operations/wiki-delivery-sync/` (zero drift, no duplicate hand-maintained logic).
  - Supports `init`, `project-add`, `upgrade`, `doctor`, `reconcile`, `view`, `--version`, and `--help`.
- **Versioned GitHub Releases & Release Notes (`scripts/build-release-notes.mjs`, `.github/workflows/release.yml`, `CHANGELOG.md`):**
  - Deterministic release-notes generator producing Markdown with: highlights/changelog section for the tag, complete plugin bundle & skill version table (from `.claude-plugin/marketplace.json` and `skills/**/SKILL.md`), quick-start commands (`curl`, `irm`, `npx`) pinned to the release tag, asset + SHA-256 table, upgrade/compatibility notes, and verification steps.
  - Tag-triggered release workflow (`v*.*.*`) that runs `npm test` and `npm run build`, generates release notes, attaches `delivery-wiki-starter.zip`, `install.sh`, `install.ps1`, skill/plugin ZIPs, and `SHA256SUMS.txt` to the GitHub Release, and includes an explicitly scoped, credential-gated npm publish job for `@grewety/delivery-wiki` (using OIDC Trusted Publishing or `NPM_TOKEN`, skipped cleanly when not configured in forks).
- **Documentation Overhaul, Deduplication & Easy-to-Start `README.md`:**
  - Add a prominent, easy-to-start quick-start section in `README.md` with copy-pasteable 1-step commands for Linux/macOS (`curl`), Windows (`irm | iex`), and cross-platform `npx`, alongside a 2-step download-and-inspect option and immediate next steps (`project-add`, `doctor`, `reconcile`).
  - Audit and overhaul `README.md`, `docs/getting-started.md`, `docs/delivery-operations.md`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, and `skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md` to eliminate duplicated step-by-step prose, repeated flag tables, and overlapping bootstrap/upgrade instructions. Assign one canonical owner per topic and cross-link from other docs to prevent future drift and inconsistencies:
    - `README.md`: high-level entry point and easy-to-start quick-start commands only.
    - `docs/getting-started.md`: staged onboarding flow (Stage 1–3) and pointers to canonical references.
    - `docs/delivery-operations.md`: operational workflow boundaries, Supervisor/Wave-Train coordination, and links to bootstrap/closeout runbooks.
    - `skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md` (with `SKILL.md` as its concise index): canonical CLI flags, preview/confirm procedures, upgrade/baseline establishment, and offline verification.
  - Synchronize affected version pins and packaging tests if `skills/delivery-operations/wiki-delivery-sync/**` changes.
  - Note for wiki closeout (separate repository): once shipped, deduplicate and align the delivery wiki's own `README.md`, `concepts/getting-started.md`, and relevant runbooks with the same single-owner structure.
- **Tests:**
  - Add isolated fixture tests proving: `install.sh` (and PowerShell syntax/fixture checks where available) + `delivery-wiki` CLI produce byte-identical vault scaffolds and `_meta/baseline/` records, SHA-256 mismatch fails closed, `--dry-run` writes nothing, and `build-release-notes.mjs` renders complete, deterministic release notes.

## UX & CLI Flags Design

### 1. Hosted One-Liners (`install.sh` & `install.ps1`)

**Linux / macOS:**
```sh
# Interactive (prompts for target dir if omitted, previews dry-run before writing)
curl -fsSL https://grewety.github.io/ai-coding-agent-skills/install.sh | sh

# With flags (pass args after `-s --`)
curl -fsSL https://grewety.github.io/ai-coding-agent-skills/install.sh | sh -s -- \
  --dir ~/delivery-wiki \
  --project my-app \
  --repo owner/my-app \
  --repo-root ~/src/my-app
```

**Windows (PowerShell):**
```powershell
# Interactive
irm https://grewety.github.io/ai-coding-agent-skills/install.ps1 | iex

# Non-interactive / prefilled via environment variables (cleanest with `irm | iex`)
$env:DELIVERY_WIKI_DIR="$HOME\delivery-wiki"; irm https://grewety.github.io/ai-coding-agent-skills/install.ps1 | iex

# Or download-and-run with named PowerShell parameters
irm https://grewety.github.io/ai-coding-agent-skills/install.ps1 -OutFile install.ps1
.\install.ps1 -Dir "$HOME\delivery-wiki" -Project my-app -Repo owner/my-app -RepoRoot "$HOME\src\my-app"
```

| Purpose | `install.sh` Flag | `install.ps1` Param | Env Var Override | Default |
| --- | --- | --- | --- | --- |
| Target vault directory | `--dir <path>` (or positional) | `-Dir <path>` | `DELIVERY_WIKI_DIR` | Prompt (interactive) / required with `--yes` |
| Pin specific release | `--version <vX.Y.Z>` | `-Version <vX.Y.Z>` | `DELIVERY_WIKI_VERSION` | `latest` (GitHub Pages) |
| Preview only (no writes) | `--dry-run` | `-DryRun` | `DELIVERY_WIKI_DRY_RUN=1` | `false` |
| Skip confirmation prompt | `--yes` / `-y` | `-Yes` | `DELIVERY_WIKI_YES=1` | `false` (requires preview confirm) |
| Skip `core.hooksPath` setup | `--no-hooks` | `-NoHooks` | `DELIVERY_WIKI_NO_HOOKS=1` | `false` |
| Optional initial project key | `--project <key>` | `-Project <key>` | `DELIVERY_WIKI_PROJECT` | None |
| Optional initial repo (`owner/name`) | `--repo <owner/name>` | `-Repo <owner/name>` | `DELIVERY_WIKI_REPO` | None |
| Optional initial repo checkout path | `--repo-root <path>` | `-RepoRoot <path>` | `DELIVERY_WIKI_REPO_ROOT` | None |
| Optional git provider host | `--repo-host <host>` | `-RepoHost <host>` | `DELIVERY_WIKI_REPO_HOST` | `github.com` |
| Custom base URL (testing/mirrors) | `--base-url <url>` | `-BaseUrl <url>` | `DELIVERY_WIKI_BASE_URL` | `https://grewety.github.io/ai-coding-agent-skills` |
| Show usage | `--help` / `-h` | `-Help` | — | — |

### 2. Cross-Platform `npx` CLI (`@grewety/delivery-wiki`)

```sh
# Bootstrap a new vault (interactive preview + confirm)
npx @grewety/delivery-wiki init ~/delivery-wiki

# Preview only
npx @grewety/delivery-wiki init ~/delivery-wiki --dry-run

# Bootstrap + register first project in one flow
npx @grewety/delivery-wiki init ~/delivery-wiki --project my-app --repository owner/my-app --repository-root ~/src/my-app

# Day-2 vault operations (delegates directly to canonical wiki.mjs)
npx @grewety/delivery-wiki project-add --root ~/delivery-wiki --project my-app --repository owner/my-app --repository-root ~/src/my-app --dry-run
npx @grewety/delivery-wiki upgrade --root ~/delivery-wiki --dry-run
npx @grewety/delivery-wiki doctor --root ~/delivery-wiki --json
npx @grewety/delivery-wiki reconcile --root ~/delivery-wiki
npx @grewety/delivery-wiki view --root ~/delivery-wiki
```

- **Non-interference contract:**
  - `install.sh` / `install.ps1` fetch only from GitHub Pages / GitHub Releases (zero npm dependency).
  - `npx @grewety/delivery-wiki` uses only the npm tarball (zero `curl`/PowerShell/Pages dependency).
  - Both execute the exact same canonical `wiki.mjs` scaffold logic and write identical files and `_meta/baseline/` provenance.

### 3. Release Notes Structure (`.github/workflows/release.yml` + `scripts/build-release-notes.mjs`)
Each GitHub Release (`vX.Y.Z`) renders:
1. **Highlights & What's Changed** (grouped: Features, Fixes, Documentation, Operations/Governance).
2. **Quick-Start Bootstrap (Pinned to `vX.Y.Z`)** (`curl`, `irm`, `npx`, and manual ZIP + SHA-256 verification).
3. **Skill & Plugin Bundle Inventory** (table of bundle versions, skill versions, and package counts).
4. **Upgrade & Compatibility Notes** (Node/OpenSpec prerequisites, breaking changes if any, `wiki.mjs upgrade --dry-run` command).
5. **Release Assets & SHA-256 Checksums** (links to `delivery-wiki-starter.zip`, `install.sh`, `install.ps1`, plugin/skill ZIPs, and `SHA256SUMS.txt`).

## Hard Invariants
- **Fail-closed integrity:** `install.sh` and `install.ps1` MUST verify SHA-256 checksums before extracting or running downloaded artifacts; checksum mismatch or missing checksum entry aborts with zero writes to the target directory.
- **No silent overwrites or private-data leaks:** Both installers and `npx` preserve `wiki.mjs`'s exclusive file creation, refusal of symlinks/collisions, and gitignored `_meta/local.md` separation.
- **Canonical single source of truth:** `skills/delivery-operations/wiki-delivery-sync/` remains the sole canonical scaffold implementation; `packages/delivery-wiki-cli/` and `delivery-wiki-starter.zip` are built/verified from it and never fork its behavior.
- **Credential-free default CI:** Ordinary `ci.yml` and `npm test` remain 100% offline and credential-free; release publishing runs only on explicit version tags (`v*.*.*`) with minimal GitHub Actions permissions (`contents: write`, `id-token: write` only on the npm publish job).
- **Single-source docs without breaking skill portability:** Deduplicating repository guides must preserve standalone portability of the packaged `skills/delivery-operations/wiki-delivery-sync/` skill (no broken links outside the package) and keep all test-verified companion version pins and canonical launch examples intact.
- **No unverified claims:** Documentation must clearly distinguish local build/test verification from live npm publication and GitHub Release publication until actually published.

## Non-Goals
- No Homebrew tap (`brew install`) or Scoop/Winget manifest in this change (can be a separate follow-up once versioned GitHub Releases are live).
- No modification to existing user vaults without explicit `upgrade --confirm` or `--establish-baseline --confirm-establishment`.
- No automatic GitHub issue creation, remote repo edits, or `git push` during bootstrap.

## Done Looks Like
- `npm run build` outputs `install.sh`, `install.ps1`, `delivery-wiki-starter.zip`, and updated checksums into the static distribution without breaking existing `.well-known/skills/` or Claude ZIP artifacts.
- `packages/delivery-wiki-cli/` packs cleanly (`npm pack --dry-run`) and passes offline end-to-end tests matching `install.sh` output byte-for-byte on a fresh scratch vault.
- `scripts/build-release-notes.mjs` generates deterministic, comprehensive Markdown release notes verified by unit tests, and `.github/workflows/release.yml` validates cleanly.
- `README.md` has a clear, easy-to-start section with copy-pasteable `curl`, `irm | iex`, and `npx` bootstrap steps (plus the download-and-inspect option); `docs/getting-started.md`, `docs/delivery-operations.md`, and the `wiki-delivery-sync` skill/runbook are overhauled with duplicated bootstrap/upgrade content removed in favor of single-owner canonical links (with wiki-side `README.md` / `concepts/getting-started.md` / runbooks flagged for post-ship wiki closeout).
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass.
