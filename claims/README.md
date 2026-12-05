# Claims ledger

Append-only ledger of brief claim records for cross-machine custody.
Records live at `claims/<change_id>/<epoch>-<nonce>-<seq>.json`.

This branch is protected by the repository ruleset `claims-append-only`:
force pushes and branch deletion are rejected, fast-forward appends are allowed,
and no required status checks or pull requests are configured.

No claim records exist yet. `claims/_probe/` holds the 2026-12-05 verification
artifacts (append, force-push, delete and two-writer race tests).

Scaffold for change `git-native-brief-claim-leases-01m93fxrfkz8b1327ha68m41ck`.
