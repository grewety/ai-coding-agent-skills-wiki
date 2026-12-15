---
title: Change Brief — External OpenSpec Store Custody in openspec-delivery
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-external-store-custody
change_id: openspec-delivery-external-store-custody-01m9ppadczt3qcyqteembbwysb
github_issue: 891
lane: shipped
status: shipped
stage: pr-checks
prs: "895, 896"
next_action: "Watching PR #895 required CI & Aikido checks on bbfd3750"
worktree_head: bbfd3750ffe3f86e8f1da61a64a3145aece8a24f
priority: 78
depends_on: none
scope_paths: skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/software-development/openspec-delivery/references/integration.md, skills/software-development/openspec-delivery/references/workspace.md, skills/software-development/openspec-delivery/scripts/change-guard.mjs, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/scripts/delivery-policy.mjs, skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs, skills/software-development/openspec-delivery/scripts/protected-finish.mjs, skills/software-development/openspec-delivery/scripts/records-maintenance.mjs, docs/openspec-workflow.md, docs/claude-installation.md, docs/openspec-installation.md, docs/worker-runtime.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, skills/software-development/AGENTS.md, tests/change-guard.test.mjs, tests/openspec-delivery.test.mjs, tests/openspec-integration.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: openspec-integration, openspec-planning-and-freeze, openspec-protected-finish, lossless-closeout-evidence
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 5184c273bbbde4127abb6310c7135eb5ecb28be3
receipt_sha256: edf37d98c19b405613ec6cd2d9098e27d7672c21
summary: "Implemented two-root external OpenSpec store custody across change-guard, delivery-preflight, delivery-cli, records-maintenance, and protected-finish in openspec-delivery 1.25.0"
---

# Change Brief: External OpenSpec Store Custody in openspec-delivery

## Goal

Design and implement two-root external OpenSpec store custody in `openspec-delivery` so full `propose -> freeze -> execute -> finish` cryptographic planning, admission, and archive gates can operate when `codeRepo` (e.g. a forked foreign project) contains zero `openspec/` or `AGENTS.md` files and all OpenSpec state lives in a separate Git-backed `openspecStore` repository.

## Problem Statement

Currently `openspec-delivery` (`change-guard.mjs`, `delivery-preflight.mjs`, `delivery-policy.mjs`, `records-maintenance.mjs`, `protected-finish.mjs`) assumes `openspec/changes/<change_id>/`, `openspec/specs/`, `openspec/config.yaml`, and `AGENTS.md` live in the same Git tree as the product code. For a zero-footprint external-store fork, code commits live in `codeRepo` while plan, task, spec, and archive commits live in `openspecStore`.

## Scope

1. Define the split-custody identity and receipt model binding both `(codeRepo, codeParentSha, codeHeadSha)` and `(openspecStore, storeParentSha, storePlanSha, planDigest)`.
2. Support optional `--openspec-store <path>` / `--store-plan <sha>` selectors across `change-guard.mjs`, `delivery-cli.mjs`, `delivery-preflight.mjs`, `records-maintenance.mjs`, and `protected-finish.mjs`, including default contributor policy when the foreign `codeRepo` has no `AGENTS.md` or `openspec/config.yaml`.
3. Update `openspec-integration`, `openspec-planning-and-freeze`, `openspec-protected-finish`, and `lossless-closeout-evidence` specs plus offline regression tests.

## Hard Invariants

- Single-repo projects (including `grewety/ai-coding-agent-skills`) retain identical strict single-parent custody and contract checks when `--openspec-store` is omitted.
- Never weaken `planDigest`, archive immutability, or `receipt.json` verification guarantees; fail closed on missing store commits or mismatched store/code bindings.
- Zero files (`openspec/`, `AGENTS.md`, `_meta/`) are required or written in `codeRepo`.

## Non-Goals

- Supporting non-Git external folders for cryptographic `protected-finish` custody (Git-backed stores only for Layer 2).

## Done Looks Like

- `openspec-delivery` end-to-end tests verify freeze, execution candidate validation, archive, and receipt generation across a clean `codeRepo` + separate Git-backed `openspecStore`.
