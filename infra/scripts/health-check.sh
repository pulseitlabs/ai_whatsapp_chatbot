#!/usr/bin/env bash
# Local checks for a deployed Paperclip instance.
set -Eeuo pipefail

BASE_URL="${PAPERCLIP_LOCAL_URL:-http://127.0.0.1:3100}"
SERVICE="${PAPERCLIP_SERVICE_NAME:-paperclip}"
failed=0

check() {
  local label="$1"; shift
  if "$@"; then printf 'PASS  %s\n' "$label"; else printf 'FAIL  %s\n' "$label"; failed=$((failed+1)); fi
}

if command -v systemctl >/dev/null 2>&1; then
  check "systemd service $SERVICE is active" systemctl is-active --quiet "$SERVICE"
else
  printf 'WARN  systemctl unavailable; service state not checked.\n'
fi

if command -v curl >/dev/null 2>&1; then
  check "Paperclip liveness endpoint responds" curl -fsS --max-time 8 "$BASE_URL/api/liveness" -o /dev/null
  check "Paperclip database health endpoint responds" curl -fsS --max-time 12 "$BASE_URL/api/health" -o /dev/null
else
  printf 'FAIL  curl is missing.\n'
  failed=$((failed+1))
fi

if command -v df >/dev/null 2>&1; then
  df -h /
fi
if command -v free >/dev/null 2>&1; then
  free -h
fi

if [[ "$failed" -gt 0 ]]; then
  printf '\nRESULT: %s check(s) failed. Inspect: sudo journalctl -u %s -n 200 --no-pager\n' "$failed" "$SERVICE"
  exit 1
fi
printf '\nRESULT: service and HTTP health checks passed. This does not prove backup restore or 24/7 uptime.\n'
