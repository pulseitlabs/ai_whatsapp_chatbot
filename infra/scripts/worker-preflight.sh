#!/usr/bin/env bash
set -euo pipefail

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Run as root: sudo bash infra/scripts/worker-preflight.sh <worker-id>" >&2
  exit 1
fi

worker_id="${1:-}"
if [[ ! "$worker_id" =~ ^[a-zA-Z0-9_-]{1,80}$ ]]; then
  echo "Usage: sudo bash infra/scripts/worker-preflight.sh <worker-id>" >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 22+ is required. Install it from the official Node.js distribution first." >&2
  exit 1
fi

if ! node -e 'const major=Number(process.versions.node.split(".")[0]); if (major < 22) process.exit(1);'; then
  echo "Node.js 22 or newer is required; found $(node --version)." >&2
  exit 1
fi

env_file="/etc/centralfirm/${worker_id}.env"
if [[ ! -f "$env_file" ]]; then
  echo "Missing $env_file. Create it from infra/worker-reference/worker.env.example." >&2
  exit 1
fi

if ! grep -Eq '^WORKER_SHARED_SECRET=.{32,}$' "$env_file" || grep -q '^WORKER_SHARED_SECRET=REPLACE_' "$env_file"; then
  echo "WORKER_SHARED_SECRET must be a unique random value of at least 32 characters; placeholder values are rejected." >&2
  exit 1
fi

echo "Worker host preflight passed for $worker_id. This does not register or expose the worker."
