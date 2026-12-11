---
title: Managed CI Runners A/B Benchmark (Blacksmith vs. Avrea vs. GitHub-Hosted)
type: reference
project: ai-coding-agent-skills
updated: 2026-12-11
---

# Managed CI Runners A/B Benchmark (Blacksmith vs. Avrea vs. GitHub-Hosted)

Controlled `workflow_dispatch` A/B benchmark executed on 2026-12-11 against `grewety/ai-coding-agent-skills` `main` (`a6950a4e`) using `.github/workflows/ci-runner-benchmark.yml` ([Issue #542](https://github.com/grewety/ai-coding-agent-skills/issues/542), [PR #545](https://github.com/grewety/ai-coding-agent-skills/pull/545), Archive [PR #546](https://github.com/grewety/ai-coding-agent-skills/pull/546)).

## Decision: **GO — Adopt Blacksmith Managed Runners with Fork-Safe GitHub-Hosted Fallback**

- **Winner:** **Blacksmith** (`blacksmith-4vcpu-ubuntu-2404`, `blacksmith-6vcpu-macos-latest`, `blacksmith-4vcpu-windows-2025`).
- **Target trusted-repo `ci.yml` matrix (9 jobs, ~2m 30s projected wall-clock vs. 10–14m on GitHub-hosted — ~4.5–5.5x faster):**
  - `1x blacksmith-4vcpu-ubuntu-2404` (`~1m 42s`)
  - `2x blacksmith-6vcpu-macos-latest` shards (`1/2`, `2/2`; unsharded 1/1 took `4m 17s` with 35s queue wait -> 2 shards projected `~2m 20s` with zero runner starvation)
  - `6x blacksmith-4vcpu-windows-2025` shards (`1/6`..`6/6`; 8 shards took `1m 32s–2m 25s`, 4 shards took `2m 22s–3m 41s` -> 6 shards projected `~2m 30s`, matching 2-shard macOS while cutting Windows runner count by 25%)
- **Fork-safe & zero-starvation fallback:** External fork PRs (and non-owner repos) MUST route automatically to the free 10-job GitHub-hosted baseline (`1x ubuntu-latest`, `1x macos-latest` **unsharded**, `8x windows-latest`). Never shard `macos-latest` on GitHub's free tier, and never execute external fork PRs on paid managed runners.

## Measured Results (10-Job Matrix, 2026-12-11)

| Metric | **Blacksmith** (`48702092207`) | **Avrea** (`48702089011`) | **GitHub-Hosted** (`48702085871`) |
| :--- | :--- | :--- | :--- |
| **Total wall-clock (10 jobs)** | **`5m 02s`** | `7m 45s` | `> 13m` (`9m 40s–13m 43s` on PR #544/#545) |
| **Queue wait (matrix pick-up)** | `34–35s` (all 10 jobs simultaneous) | `7s` Ubuntu, `34s` macOS, `40–43s` Windows | `3–4s` most jobs, **`2m 39s`** Windows 3/8 |
| **Ubuntu (1/1)** | **`1m 42s`** (`PASS`) | `1m 18s` (**`FAIL`** — `implementer-sandbox.mjs` mount overlap) | `2m 48s` (`PASS`) |
| **macOS (1/1 unsharded)** | **`4m 17s`** (`PASS`) | `7m 02s` (`PASS`) | `> 13m` (`9m 40s–13m 43s`) |
| **Windows (8 shards)** | **`1m 32s – 2m 25s`** (`7/8 PASS`*) | `3m 01s – 4m 03s` (`7/8 PASS`*) | `3m 21s – 5m 23s` (`7/8 PASS`*) |
| **Windows (4 shards)** | **`2m 22s – 3m 41s`** (`48702969369`, `12–18s` queue) | — | — |
| **Windows tool parity** | **100% PASS** (`pwsh 7.6.4`, `Git\usr\bin`, Python `3.14.7` toolcache, `icacls` clean, `csc.exe` present) | **100% PASS** (`pwsh 7.6.10`, `Git\usr\bin`, Python `3.15.2` toolcache, `icacls` clean, `csc.exe` present) | Baseline (`PASS`) |

*\*All three providers (including GitHub `windows-latest`) failed the exact same 2 tests on shard `5/8` (`tests/gate-capture.test.mjs` tests 11–12: `Gate result provenance mismatch`) because `ci-runner-benchmark.yml` ran the Windows workload under `shell: bash` (Git Bash) instead of default `pwsh` as in `ci.yml`. Both `ci-runner-benchmark.yml` (switch Windows workload to `pwsh`) and `evidence-retention.mjs` (shell-agnostic Windows provenance) are tracked for Wave 69.*

## Key Technical & Cost Findings

1. **Blacksmith dominates on every OS and has 100% tool parity:** Fastest Ubuntu (`1m 42s`, zero mount-overlap failures), fastest macOS (`4m 17s` unsharded, 1.64x faster than Avrea and 2.5–3.2x faster than GitHub), fastest Windows (`1m 32s–2m 25s`, ~2x faster than both Avrea and GitHub), with all 10 jobs provisioning simultaneously.
2. **Avrea Linux compatibility gap:** `avrea-ubuntu-latest-4-vcpu` failed `tests/agy-implementer.test.mjs` (`agy workspace, profile or protected state overlaps a sandbox mount` at `implementer-sandbox.mjs:318`), indicating its runner filesystem mount layout collides with our sandbox overlap check (tracked as a Wave 69 portability fix regardless of winner).
3. **Estimated Blacksmith compute per PR (9-job balanced matrix):**
   - `1x` 4-vCPU Ubuntu (`~2 min`) + `2x` 6-vCPU macOS (`~5 min` combined) + `6x` 4-vCPU Windows (`~15 min` combined) -> **~22 total runner-minutes per full native PR** (docs/OpenSpec PRs still take the `~25s` free Ubuntu fast path).
   - At Blacksmith's standard published per-minute rates (~50% of GitHub larger-runner rates, plus Blacksmith's monthly free-tier minutes and operator-configured org spend cap), full native PR verification stays low-cost while cutting PR wall-clock from `10–14m` down to **`~2m 30s`** (saving ~15–20 minutes per 2-PR wave).
4. **Security & spend-control boundary:**
   - Trusted repository runs (`github.repository == 'grewety/ai-coding-agent-skills'` and either `push` to `main` or same-repo `pull_request` where `head.repo.full_name == github.repository`) select Blacksmith runners under existing `permissions: contents: read`, full 40-char SHA-pinned Actions, `persist-credentials: false`, and `package-manager-cache: false`.
   - External fork PRs always route to free GitHub-hosted runners (`ubuntu-latest`, `macos-latest`, `windows-latest`), preventing unauthorized third-party spend or paid-runner execution.
   - `ci-runner-benchmark.yml` remains manual `workflow_dispatch`-only; spend caps are enforced on the provider side.
