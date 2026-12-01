#!/usr/bin/env bash
# Prepare a fresh Ubuntu VPS with the managed Paperclip CLI.
# Preparation only: no onboarding, company, agents, model credentials, or paid services.
set -Eeuo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run as root: sudo bash infra/scripts/prepare-paperclip-ubuntu.sh" >&2
  exit 1
fi
if [[ ! -r /etc/os-release ]]; then
  echo "Cannot identify Linux distribution; stopping." >&2
  exit 1
fi
. /etc/os-release
if [[ "${ID:-}" != "ubuntu" ]]; then
  echo "Ubuntu required; detected ${PRETTY_NAME:-unknown}." >&2
  exit 1
fi
case "${VERSION_ID:-}" in
  22.04|24.04|26.04) ;;
  *) echo "Unsupported Ubuntu release: ${VERSION_ID:-unknown}." >&2; exit 1 ;;
esac

for cmd in curl apt-get getent runuser; do
  command -v "$cmd" >/dev/null || { echo "Missing required command: $cmd" >&2; exit 1; }
done
getent hosts registry.npmjs.org >/dev/null || { echo "DNS to npm registry unavailable." >&2; exit 1; }
curl -fsSI --max-time 15 https://registry.npmjs.org/ >/dev/null || {
  echo "Outbound HTTPS to npm registry unavailable." >&2; exit 1;
}

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git gnupg nginx certbot python3-certbot-nginx \
  ufw fail2ban unattended-upgrades

# Paperclip managed CLI requires Node.js 24.11.0 or newer.
tmp_script="$(mktemp)"
trap 'rm -f "$tmp_script"' EXIT
curl -fsSL https://deb.nodesource.com/setup_24.x -o "$tmp_script"
bash "$tmp_script"
apt-get install -y nodejs
node -e '
const [major,minor,patch]=process.versions.node.split(".").map(Number);
if (major<24 || (major===24 && (minor<11 || (minor===11 && patch<0)))) {
  console.error("Node.js 24.11.0 or newer required; found "+process.versions.node);
  process.exit(1);
}
'

if ! id paperclip >/dev/null 2>&1; then
  useradd --system --create-home --home-dir /home/paperclip --shell /bin/bash paperclip
fi
install -d -o paperclip -g paperclip -m 0750 /home/paperclip
install -d -o paperclip -g paperclip -m 0750 /home/paperclip/.local

# Official managed install: latest stable release, smoke-checked by its installer.
# The installed version is recorded; a fixed version can be selected after review.
npx_bin="$(command -v npx)"
runuser -u paperclip -- env HOME=/home/paperclip \
  PATH="/home/paperclip/.local/bin:$(dirname "$npx_bin"):/usr/local/bin:/usr/bin:/bin" \
  "$npx_bin" --yes paperclipai install

test -x /home/paperclip/.local/bin/paperclipai
version="$(runuser -u paperclip -- env HOME=/home/paperclip \
  PATH="/home/paperclip/.local/bin:/usr/local/bin:/usr/bin:/bin" \
  /home/paperclip/.local/bin/paperclipai --version)"
printf 'Installed managed Paperclip CLI version: %s\n' "$version"

echo
echo "PREPARATION COMPLETE."
echo "No Paperclip instance has been onboarded; no company, agent, model, API key, or paid service was activated."
echo "Next gate: confirm provider-issued hostname/DNS and approved public deployment settings."
echo "Then run authenticated + public onboarding as paperclip user; never expose port 3100."
echo "After onboarding, install and verify systemd, Nginx, HTTPS, firewall, and backups."
