---
title: herdr-openspec-delivery-radar — Project Profile
type: project
repo: forgegod/herdr-openspec-delivery-radar
repository: forgegod/herdr-openspec-delivery-radar
project_key: herdr-openspec-delivery-radar
repo_visibility: public
openspec_mode: external-store
openspec_store: herdr-openspec-delivery-radar-openspec
trusted_approvers: forgegod:574518
updated: 2026-12-28
---

# `forgegod/herdr-openspec-delivery-radar`

[Train](TRAIN.md) · [Vault home](../../index.md)

- **Repository:** [`forgegod/herdr-openspec-delivery-radar`](https://github.com/forgegod/herdr-openspec-delivery-radar) (Apache-2.0 fork of [`JinJieBeWater/herdr-t3-inbox`](https://github.com/JinJieBeWater/herdr-t3-inbox))
- **Runtime Target:** `herdr-app` (GPUI-kit JS mod on top of `herdr-core` / `hc`, Windows + WSL2 + macOS + Linux)
- **OpenSpec Storage:** External OpenSpec store (`herdr-openspec-delivery-radar-openspec`) so the public `herdr-mod` repository stays free of `openspec/` planning files and stays cleanly diffable against upstream `JinJieBeWater/herdr-t3-inbox`.
- **Local Paths & Bindings:** Stored privately in gitignored `_meta/local.md`.

## Verification Gates

- Unit & layout behavior tests: `node --test mods/t3-inbox/check-inbox.cjs` (or updated mod directory path after rebrand)
- Host mod check (on desktop host running `herdr-app`): `herdr-app check <mod-dir>`
- Public-repo hygiene: zero machine-local absolute paths, usernames, or private vault paths in tracked repo files; preserve Apache-2.0 attribution and `RECIPE.md` / `preview.png` contract for `herdr.dev/mods`.
