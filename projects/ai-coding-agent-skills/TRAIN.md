---
title: Release Train — ai-coding-agent-skills
type: train
updated: 2026-11-28
---

# Release Train

> [!tip] Resume Supervisor
> Act as Supervisor for projects/ai-coding-agent-skills per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.

Directory-based delivery board rendered via [Obsidian Dataview](https://github.com/blacksmithgu/obsidian-dataview) (terminal view: `node scripts/wiki.mjs view --project ai-coding-agent-skills`). Per-change live state (`status`, `stage`, `github_issue`, `prs`, `next_action`) lives directly inside each brief's frontmatter. Use `node scripts/wiki.mjs brief-new`, `brief-move`, and `brief-ship` (`git mv` across lanes without renaming `<change_id>.md`).

## Now (In Flight)

```dataview
TABLE WITHOUT ID
  file.link AS "Brief",
  status AS "Status",
  stage AS "Stage",
  github_issue AS "Issue",
  prs AS "PRs",
  next_action AS "Next Action",
  updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/now"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Next (Ready to Propose)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", github_issue AS "Issue", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/next"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Later (Candidate Backlog)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/later"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Parked (Deferred / Optional)

```dataview
TABLE WITHOUT ID file.link AS "Brief", status AS "Status", updated AS "Updated"
FROM "projects/ai-coding-agent-skills/briefs/parked"
WHERE type = "brief"
SORT updated DESC, file.name ASC
```

## Shipped

```dataview
TABLE WITHOUT ID
  shipped_date AS "Date",
  file.link AS "Change",
  github_issue AS "Issue",
  prs AS "PRs",
  shipped_commit AS "Commit",
  receipt_sha256 AS "Receipt",
  summary AS "Summary"
FROM "projects/ai-coding-agent-skills/briefs/shipped"
WHERE type = "brief"
SORT shipped_date DESC, file.name DESC
```

### Pre-Wiki Historical Releases (Static Archive)

| Date | Full Change Name (`<slug>-<ulid>`) | Issue | PRs | Main Commit | Receipt SHA-256 (prefix) | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-11-27 | *(hotfix series)* | — | [#78](https://github.com/grewety/ai-coding-agent-skills/pull/78)–[#83](https://github.com/grewety/ai-coding-agent-skills/pull/83) | `c02a4f3` | — | Direct-CLI stream audit: builtin plugins, invalid-native-output reason, advisory stripping, zero-preamble receipt prompt |
| 2026-11-27 | `direct-cli-reviewer-simplification-01m8deqc2446agfqswc0cb0gex` | [#74](https://github.com/grewety/ai-coding-agent-skills/issues/74) | [#75](https://github.com/grewety/ai-coding-agent-skills/pull/75), [#76](https://github.com/grewety/ai-coding-agent-skills/pull/76) | `9ae0bb27` | `a605a5fc` | Removed Tier A/B OS containment; single cross-platform Direct-CLI Independent Reviewer across Linux/Windows/macOS for all 8 CLI clients |
| 2026-11-27 | `tiered-cross-platform-os-containment-01m8cnxjetveec864xxmbp7vyb` | [#71](https://github.com/grewety/ai-coding-agent-skills/issues/71) | [#72](https://github.com/grewety/ai-coding-agent-skills/pull/72), [#73](https://github.com/grewety/ai-coding-agent-skills/pull/73) | `7c3fbec2` | `351b9d8d` | Tier A/B OS containment seam, `timeoutMs` 600s, `openspec-delivery` `1.11.0`, `autonomous-implementation-review` `0.25.0` |
| 2026-11-26 | `tier1-non-claude-contained-reviewer-01m8by1bvkhr053edzgtt5t0cm` | [#68](https://github.com/grewety/ai-coding-agent-skills/issues/68) | [#69](https://github.com/grewety/ai-coding-agent-skills/pull/69), [#70](https://github.com/grewety/ai-coding-agent-skills/pull/70) | `39606f64` | `27b5d9a6` | Staged `pi 1.5.2` adapter, `grok 1.0.92` discovery fix, timing-safe IPC barrier |
| 2026-11-26 | `testing-overhaul-and-low-touch-friction-01m8b4nava84t4qbzm550nwy5n` | [#65](https://github.com/grewety/ai-coding-agent-skills/issues/65) | [#66](https://github.com/grewety/ai-coding-agent-skills/pull/66), [#67](https://github.com/grewety/ai-coding-agent-skills/pull/67) | `5cc3f27b` | `605a743a` | Sharded test runner (`99s → 40s`), 30m timeout + continuation, concurrent packets, bundled finish credits |
| 2026-11-26 | `configurable-worker-and-reviewer-backends-01m8a1cfak28znhgw126kzxye4` | [#62](https://github.com/grewety/ai-coding-agent-skills/issues/62) | [#63](https://github.com/grewety/ai-coding-agent-skills/pull/63), [#64](https://github.com/grewety/ai-coding-agent-skills/pull/64) | `2b548303` | `b3395c9b` | Unified 4-role config schema, `detect-agents.mjs`, interactive `setup.mjs`, detached-clone harness |
| 2026-11-25 | `low-touch-autonomous-delivery-01m88zpkktr16z02dh3wne3ppy` | [#59](https://github.com/grewety/ai-coding-agent-skills/issues/59) | [#60](https://github.com/grewety/ai-coding-agent-skills/pull/60), [#61](https://github.com/grewety/ai-coding-agent-skills/pull/61) | `07ba0143` | `b78765e7` | Low-touch bounded auto-approved review ledger, checkbox-only child admission, visual operator tutorial |
| 2026-11-25 | `streamlined-operator-workflow-01m87kje8xgc5ge1nbydbf2pej` | [#56](https://github.com/grewety/ai-coding-agent-skills/issues/56) | [#57](https://github.com/grewety/ai-coding-agent-skills/pull/57), [#58](https://github.com/grewety/ai-coding-agent-skills/pull/58) | `870cb731` | `9d198795` | `propose-to-freeze`, short approval cards, Next-Step Footer, bounded PR check waits, `sync-skills` |
| 2026-11-24 | `ci-supply-chain-hardening-01m877dyscckvrfc4jvqxv5f01` | [#32](https://github.com/grewety/ai-coding-agent-skills/issues/32) | [#54](https://github.com/grewety/ai-coding-agent-skills/pull/54), [#55](https://github.com/grewety/ai-coding-agent-skills/pull/55) | `eb4a23c6` | `85c9fe5a` | SHA-pinned GitHub Actions, `persist-credentials: false`, workflow supply-chain guard tests |
| 2026-11-24 | `exclusive-worker-runtime-01m84dt53xh6x16nwwqebacz8m` | [#49](https://github.com/grewety/ai-coding-agent-skills/issues/49) | [#50](https://github.com/grewety/ai-coding-agent-skills/pull/50), [#52](https://github.com/grewety/ai-coding-agent-skills/pull/52), [#53](https://github.com/grewety/ai-coding-agent-skills/pull/53) | `772150e7` | `67511953` | `run-implementer.mjs` exclusive claims & crash recovery, `review-candidate.mjs` `0.20.0` |
| 2026-11-23 | `goal-oriented-delivery-01m83rmrajvyr504ehszs5yrkc` | [#46](https://github.com/grewety/ai-coding-agent-skills/issues/46) | [#47](https://github.com/grewety/ai-coding-agent-skills/pull/47), [#48](https://github.com/grewety/ai-coding-agent-skills/pull/48) | `97a9f0af` | `017804e6` | Goal-First delivery default, Goal-Drift checkpoints, deterministic delivery/evidence CLIs |
| 2026-11-23 | `one-command-claude-reviewer-01m82evmy1f3ep1nbnfeqjz70v` | [#43](https://github.com/grewety/ai-coding-agent-skills/issues/43) | [#44](https://github.com/grewety/ai-coding-agent-skills/pull/44), [#45](https://github.com/grewety/ai-coding-agent-skills/pull/45) | `147f34bc` | `8fd25fba` | Packaged `review-candidate.mjs` with strict `BEGIN_REVIEW_RECEIPT` verification |
| 2026-11-22 | `upgrade-openspec-2-1-prerequisites-01m7zmrab0nw5t3fpmd0sm9tyw` | [#37](https://github.com/grewety/ai-coding-agent-skills/issues/37) | [#41](https://github.com/grewety/ai-coding-agent-skills/pull/41), [#42](https://github.com/grewety/ai-coding-agent-skills/pull/42) | `89476c06` | `dd05e88a` | OpenSpec `2.1.1` compatibility, Node `>=22.20.0`, 7-workflow noninteractive setup |
| 2026-11-22 | `planning-gate-convergence-01m81n2ejqxmh656nxgppy5dne` | [#38](https://github.com/grewety/ai-coding-agent-skills/issues/38) | [#39](https://github.com/grewety/ai-coding-agent-skills/pull/39), [#40](https://github.com/grewety/ai-coding-agent-skills/pull/40) | `20a96ea7` | `7c36e690` | `charter-v1` planning convergence and bounded 3-cycle planning review gate |
| 2026-11-21 | `transfer-repository-to-grewety-01m7wcqhgdd3ntk1bpww84a4sf` | [#25](https://github.com/grewety/ai-coding-agent-skills/issues/25) | [#31](https://github.com/grewety/ai-coding-agent-skills/pull/31) | `27a126d8` | — | Repository and Pages transfer to `grewety/ai-coding-agent-skills` |
