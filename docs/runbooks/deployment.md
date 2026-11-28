# Deployment Runbook

This is a controlled deployment template. Do not execute against a public server until the host passes `docs/decisions/hosting-gate.md`.

## Supported baseline from current Paperclip documentation

- Linux server, Ubuntu 22.04/24.04 LTS reference.
- Node.js 24.11 or newer.
- pnpm 9.15 or newer.
- Minimum starting footprint documented by Paperclip: 1 vCPU and 2 GB RAM.
- Paperclip onboarding: `npx paperclipai onboard --yes`.
- Server must run as a dedicated non-root service user.
- For public exposure: authenticated deployment, public base URL, allowed hostname, HTTPS reverse proxy and firewall.
- For private access: use a private-network bind (for example a tailnet) and authenticated mode.

## Before deployment

1. Verify host cost, card requirement, uptime/sleep policy, CPU/RAM, persistent disk and data export.
2. Verify Paperclip release and deployment instructions for that exact version.
3. Provision persistent storage and automated backups.
4. Create a dedicated service user.
5. Configure authentication and private exposure by default.
6. Set telemetry opt-out if desired: `DO_NOT_TRACK=1` or `PAPERCLIP_TELEMETRY_DISABLED=1`.
7. Keep credentials outside the repository.

## Post-deployment verification

- `paperclipai doctor` passes.
- `paperclipai service status` reports healthy service.
- Restart the service and verify the same data remains.
- Reboot the host and verify automatic service recovery.
- Restore a backup into a test instance.
- Confirm mobile dashboard access over HTTPS/private network.
- Verify no unauthorised paid provider is configured.
- Run a harmless test task and inspect the audit trail.

## Rollback

Before upgrades, capture a database backup, files backup and secrets master key backup. Pin the deployed Paperclip version. If an upgrade fails, restore the prior version and matching data backup; never discard the only known-good state.
