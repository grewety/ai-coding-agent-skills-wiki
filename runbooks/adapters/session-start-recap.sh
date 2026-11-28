#!/usr/bin/env sh
# Optional, zero-daemon SessionStart hook template.
# Injects a compact, token-capped vault recap into harnesses that support SessionStart hooks.
# Silent-on-failure and timeout-guarded; degrades cleanly to the manual 1-line TRAIN.md resume prompt.

WIKI_ROOT="${WIKI_ROOT:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
WIKI_SCRIPT="$WIKI_ROOT/scripts/wiki.mjs"
TIMEOUT_SECS="${WIKI_RECAP_TIMEOUT:-3}"
PROJECT="${1:-${WIKI_RECAP_PROJECT:-}}"
MAX_CHARS="${WIKI_RECAP_MAX_CHARS:-}"

[ -f "$WIKI_SCRIPT" ] || exit 0
command -v node >/dev/null 2>&1 || exit 0

set -- node "$WIKI_SCRIPT" recap --root "$WIKI_ROOT"
if [ -n "$PROJECT" ]; then
  set -- "$@" --project "$PROJECT"
fi
if [ -n "$MAX_CHARS" ]; then
  set -- "$@" --max-chars "$MAX_CHARS"
fi

if command -v timeout >/dev/null 2>&1; then
  timeout "$TIMEOUT_SECS" "$@" 2>/dev/null || true
elif command -v gtimeout >/dev/null 2>&1; then
  gtimeout "$TIMEOUT_SECS" "$@" 2>/dev/null || true
else
  "$@" 2>/dev/null || true
fi

exit 0
