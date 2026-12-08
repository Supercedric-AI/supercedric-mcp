#!/usr/bin/env bash
# Cedric from the shell, with an API key.
#
#   export CEDRIC_KEY=...
#   ./supercedric.sh tools                       # list the MCP tools
#   ./supercedric.sh call get_insights '{"days":7}'
#   ./supercedric.sh me                          # the account and its limits
#   ./supercedric.sh demos                       # your demos
#   ./supercedric.sh sessions 2026-12-01T00:00:00Z
#   ./supercedric.sh know YOUR_DEMO "From 1 January the Team plan is 49 euros."
set -euo pipefail

BASE="${CEDRIC_URL:-https://supercedric.com}"
AUTH="Authorization: Bearer ${CEDRIC_KEY:?set CEDRIC_KEY}"

mcp() {
  curl -sS -X POST "$BASE/mcp" -H "$AUTH" -H "Content-Type: application/json" -d "$1"
}

api() {
  curl -sS "$@" -H "$AUTH" -H "Content-Type: application/json"
}

case "${1:-}" in
  tools)
    mcp '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' ;;
  call)
    args="${3:-}"; [ -n "$args" ] || args='{}'
    mcp "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"$2\",\"arguments\":$args}}" ;;
  me)
    api "$BASE/api/v1/me" ;;
  demos)
    api "$BASE/api/v1/demos" ;;
  sessions)
    api -G "$BASE/api/v1/sessions" --data-urlencode "since=${2:-}" ;;
  know)
    # One line of text: backslashes and quotes are escaped for JSON.
    text="$(printf '%s' "$3" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')"
    api -X POST "$BASE/api/v1/demos/$2/knowledge" -d "{\"text\": \"$text\"}" ;;
  *)
    sed -n '2,10p' "$0"; exit 1 ;;
esac
