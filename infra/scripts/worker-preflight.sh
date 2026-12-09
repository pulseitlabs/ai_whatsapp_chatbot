#!/usr/bin/env bash
set -euo pipefail

if [[ "$(id -u)" -ne 0 ]]; then
  echo "Run as root: sudo bash infra/scripts/worker-preflight.sh" >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 22+ is required. Install it from the official Node.js distribution first." >&2
  exit 1
fi

node -e 'const major=Number(process.versions.node.split(".")[0]); if (major < 22) process.exit(1);'
if [[ $? -ne 0 ]]; then
  echo "Node.js 22 or newer is required; found $(node --version)." >&2
  exit 1
fi

if [[ ! -f /etc/centralfirm/worker.env ]]; then
  echo "Missing /etc/centralfirm/worker.env. Create it from infra/worker-reference/worker.env.example." >&2
  exit 1
fi

if ! grep -Eq '^WORKER_SHARED_SECRET=.{32,}$' /etc/centralfirm/worker.env; then
  echo "WORKER_SHARED_SECRET must be a unique random value of at least 32 characters." >&2
  exit 1
fi

echo "Worker host preflight passed. This does not register or expose the worker."
