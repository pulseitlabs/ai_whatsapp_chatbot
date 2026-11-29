#!/usr/bin/env bash
# Read-only preflight for a prospective Paperclip VPS.
# Run after obtaining SSH access, before installing Paperclip.
set -Eeuo pipefail

pass=0
warn=0
fail=0

ok()   { printf 'PASS  %s\n' "$1"; pass=$((pass+1)); }
note() { printf 'INFO  %s\n' "$1"; }
warning(){ printf 'WARN  %s\n' "$1"; warn=$((warn+1)); }
bad()  { printf 'FAIL  %s\n' "$1"; fail=$((fail+1)); }

if [[ "$(uname -s)" != "Linux" ]]; then
  bad "Host is not Linux."
else
  ok "Linux kernel detected."
fi

if [[ -r /etc/os-release ]]; then
  . /etc/os-release
  note "OS: ${PRETTY_NAME:-unknown}"
  case "${ID:-}" in
    ubuntu|debian) ok "Ubuntu/Debian family detected." ;;
    *) warning "Not Ubuntu/Debian. Confirm Paperclip and hardening commands for this distro." ;;
  esac
else
  warning "Cannot read /etc/os-release."
fi

cpu="$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo 0)"
if [[ "$cpu" -ge 1 ]]; then ok "CPU cores visible: $cpu"; else bad "No usable CPU core reported."; fi

mem_kb="$(awk '/MemTotal:/ {print $2}' /proc/meminfo 2>/dev/null || echo 0)"
mem_gib="$(awk -v k="$mem_kb" 'BEGIN {printf "%.2f", k/1048576}')"
if [[ "$mem_kb" -ge 1800000 ]]; then
  ok "Memory visible: ${mem_gib} GiB (meets approximate 2 GB advertised class; monitor headroom)."
else
  bad "Only ${mem_gib} GiB RAM visible; Paperclip starting target is 2 GB."
fi

root_avail_kb="$(df -Pk / | awk 'NR==2 {print $4}')"
root_avail_gib="$(awk -v k="$root_avail_kb" 'BEGIN {printf "%.2f", k/1048576}')"
if [[ "$root_avail_kb" -ge 8388608 ]]; then
  ok "Free root filesystem space: ${root_avail_gib} GiB."
else
  bad "Less than 8 GiB free on root filesystem (${root_avail_gib} GiB)."
fi

if command -v systemctl >/dev/null 2>&1 && [[ "$(ps -p 1 -o comm= 2>/dev/null | tr -d ' ')" == "systemd" ]]; then
  ok "systemd is PID 1."
else
  bad "systemd is not available as PID 1; persistent service setup is not verified."
fi

for cmd in curl tar gzip ss; do
  if command -v "$cmd" >/dev/null 2>&1; then ok "$cmd is installed."; else warning "$cmd is missing."; fi
done

if command -v node >/dev/null 2>&1; then
  node_v="$(node -p 'process.versions.node' 2>/dev/null || echo 0)"
  if node -e 'process.exit(require("node:process").versions.node.split(".").map(Number).reduce((a,n,i)=>a || (n > [24,11,0][i] ? 1 : n < [24,11,0][i] ? -1 : 0),0) < 0 ? 1 : 0)' 2>/dev/null; then
    ok "Node.js $node_v meets the 24.11.0 minimum."
  else
    bad "Node.js $node_v is below the required 24.11.0 minimum."
  fi
else
  warning "Node.js is not installed yet (expected before Paperclip installation)."
fi

if command -v pnpm >/dev/null 2>&1; then
  pnpm_v="$(pnpm --version 2>/dev/null || echo unknown)"
  ok "pnpm is installed: $pnpm_v (confirm current Paperclip minimum/version at deployment time)."
else
  warning "pnpm is not installed yet."
fi

if getent hosts registry.npmjs.org >/dev/null 2>&1; then
  ok "DNS resolution for npm registry works."
else
  bad "Cannot resolve registry.npmjs.org."
fi

if command -v curl >/dev/null 2>&1 && curl -fsSI --max-time 10 https://registry.npmjs.org/ >/dev/null 2>&1; then
  ok "Outbound HTTPS to npm registry works."
else
  bad "Outbound HTTPS to npm registry failed."
fi

if id paperclip >/dev/null 2>&1; then
  ok "Dedicated paperclip service user exists."
else
  note "Dedicated paperclip user has not been created yet."
fi

printf '\nSummary: %s passed, %s warnings, %s failed.\n' "$pass" "$warn" "$fail"
if [[ "$fail" -gt 0 ]]; then
  printf 'RESULT: NOT READY. Resolve every failure before installing Paperclip.\n'
  exit 1
fi
printf 'RESULT: BASIC HOST CHECKS PASSED. This does not replace provider, security, backup/restore, or uptime acceptance tests.\n'
