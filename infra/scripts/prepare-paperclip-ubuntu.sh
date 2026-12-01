#!/usr/bin/env bash
# Prepare a fresh Ubuntu VPS for Paperclip. Does not create a company,
# start agents, configure an LLM, open firewall ports, or enable paid services.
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
  echo "This installer supports Ubuntu only; detected ${PRETTY_NAME:-unknown}." >&2
  exit 1
fi
case "${VERSION_ID:-}" in
  22.04|24.04|26.04) ;;
  *) echo "Unsupported Ubuntu release: ${VERSION_ID:-unknown}. Use a supported LTS release." >&2; exit 1 ;;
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

# Paperclip requires Node 24.11.0+. Use the matching NodeSource major line;
# never use the stale Node 20 setup command found in older guide revisions.
tmp_script="$(mktemp)"
trap 'rm -f "$tmp_script"' EXIT
curl -fsSL https://deb.nodesource.com/setup_24.x -o "$tmp_script"
bash "$tmp_script"
apt-get install -y nodejs

node -e '
const [major,minor,patch]=process.versions.node.split(".").map(Number);
if (major<24 || (major===24 && (minor<11 || (minor===11 && patch<0)))) {
  console.error("Node.js 24.11.0 or newer is required; found "+process.versions.node);
  process.exit(1);
}
'
npm install --global corepack
corepack enable
corepack prepare pnpm@latest --activate
pnpm --version

if ! id paperclip >/dev/null 2>&1; then
  useradd --system --create-home --home-dir /home/paperclip --shell /bin/bash paperclip
fi
install -d -o paperclip -g paperclip -m 0750 /home/paperclip
install -d -o paperclip -g paperclip -m 0750 /home/paperclip/.local

# Managed install pins a verified Paperclip CLI payload and supports rollback.
runuser -u paperclip -- env HOME=/home/paperclip PATH="/usr/local/bin:/usr/bin:/bin" \
  bash -lc 'npx --yes paperclipai install'
test -x /home/paperclip/.local/bin/paperclipai
runuser -u paperclip -- env HOME=/home/paperclip PATH="/home/paperclip/.local/bin:/usr/local/bin:/usr/bin:/bin" \
  /home/paperclip/.local/bin/paperclipai --version

echo
echo "PREPARATION COMPLETE."
echo "No Paperclip instance, company, agent, model, API key, or paid service was activated."
echo "Next: sudo -iu paperclip"
echo "Then complete the interactive authenticated/public onboarding using the approved HTTPS hostname."
echo "After onboarding: paperclipai service install"
echo "Finally, as root: loginctl enable-linger paperclip"
echo "Do not expose port 3100; configure Nginx + HTTPS on ports 80/443 before public access."
