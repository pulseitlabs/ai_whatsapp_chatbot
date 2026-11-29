# Paperclip VPS Deployment Runbook (Prepared, Not Yet Executed)
Last checked: 2026-11-29
Target: Ubuntu 24.04 LTS; Simafri's advertised 1 vCPU / 2 GB / 20 GB is the current conditional minimum candidate; 4 GB RAM is preferred for headroom. Infrastructure templates and read-only checks are in `infra/`.

## Current gate
Simafri VPS for Students is the preferred conditional candidate: its official offer advertises 1 vCPU, 2 GB RAM, 20 GB mirrored NVMe, root SSH, nightly encrypted off-host backups (seven days), HTTPS and anti-DDoS, free for 10 months, subject to stock. Eligibility requires either a partner school or an approved GitHub Student Developer Pack. The user's GitHub Education application is pending; no VPS is allocated and no deployment has started. See `docs/decisions/simafri-candidate-confirmed-conditional.md`.

No host is approved yet. Do not provision on GratisVPS, FreeVPS.edu.pl, or another unverified host. The host must first pass provider/terms review and actually issue working root SSH access. Never enter a primary account password or reuse an existing password on a hosting site.

## Paperclip official requirements
- Node.js 24.11.0 or newer.
- pnpm 9 or newer (verify the exact supported release at deployment time).
- Paperclip's official VPS guide says 1 vCPU / 2 GB RAM is enough to get started.
- Use a dedicated unprivileged `paperclip` Linux user. Do not run Paperclip/PostgreSQL as root.
- Keep Paperclip bound to 127.0.0.1:3100. Never expose port 3100 publicly.
- Internet-facing deployment requires authenticated mode, a canonical HTTPS URL, allowed hostnames, reverse proxy and TLS.
- Keep the Paperclip secrets master key and database backups safe. Losing the master key makes stored secrets inaccessible.
- Paperclip is the control plane, not an AI model provider. No agent can do useful inference until a compliant, free model/runtime is separately configured.

Official docs:
- https://docs.paperclip.ing/guides/getting-started/installation/
- https://github.com/paperclipai/paperclip

## Provisioning checklist (after a host passes approval)
1. Choose Ubuntu 24.04 LTS, Linux/KVM if available, and a region with good connectivity to India.
2. Confirm allocated vCPU/RAM/disk using `lscpu`, `free -h`, `df -h`; do not rely only on checkout labels.
3. Confirm root SSH works, outbound HTTPS works, inbound 22/80/443 are configurable, and reboot preserves disk contents.
4. Create a dedicated sudo-capable admin and a separate system user named `paperclip`.
5. Patch Ubuntu; enable unattended security updates, UFW, SSH key authentication and fail2ban. Disable password SSH after confirming key login works.
6. Add a modest swap file only as an OOM safety net (not a substitute for RAM); monitor actual memory pressure.
7. Install Node.js 24.x explicitly (minimum 24.11.0) and pnpm 9+; verify versions. The Paperclip VPS guide's NodeSource `setup_20.x` line is inconsistent with its own stated requirement. Use NodeSource `setup_24.x`, not `setup_20.x`.
8. Install Paperclip using the current official managed installer or official onboarding path. Select the authenticated deployment mode deliberately; do not blindly pass `--yes`, because the current CLI reference says it forces trusted-local defaults unless a supported bind preset is supplied.
9. Configure authenticated public deployment with a confirmed hostname, HTTPS and reverse proxy; never expose port 3100. Simafri advertises HTTPS, but its exact hostname/custom-domain arrangement must be confirmed after allocation. Do not assume a free personal VPN tier is permitted for business workloads; verify the provider's terms before using any private overlay.
10. Configure systemd with restart-on-failure, logs and boot enablement using the reviewed template in `infra/systemd/`.
11. Create encrypted off-host backups of the complete Paperclip instance data and matching secrets master key. A database dump alone is incomplete. Follow `infra/backup/backup-and-restore.md` and test a restore to a separate empty location.
12. Run `bash infra/scripts/preflight-ubuntu.sh` before installation and `bash infra/scripts/health-check.sh` after startup. Add independent uptime checks and monitor RAM, disk, CPU, process health and backup success.
13. Run a 7–14 day soak test before creating the real parent-firm workspace or storing sensitive business data.

## Paperclip official VPS deployment details
The current official guide describes:
- Dedicated user: `sudo useradd --system --create-home --shell /bin/bash paperclip`
- Switch user: `sudo -iu paperclip`
- Node 24.11+ and pnpm 9+
- Public deployment variables:
  - `PAPERCLIP_DEPLOYMENT_MODE=authenticated`
  - `PAPERCLIP_DEPLOYMENT_EXPOSURE=public`
  - `PAPERCLIP_AUTH_PUBLIC_BASE_URL=https://<your-hostname>`
  - `PAPERCLIP_ALLOWED_HOSTNAMES=<your-hostname>`
- `npx paperclipai onboard` with the authenticated + public deployment choices selected deliberately; do not blindly use `--yes` because current CLI documentation says it forces trusted-local defaults unless a supported bind preset is supplied.
- Node.js 24.11.0+; the VPS guide's NodeSource `setup_20.x` line is stale/inconsistent, so use the explicit NodeSource `setup_24.x` line and verify the installed version.
- systemd service with `Restart=on-failure`
- Nginx reverse proxy to `127.0.0.1:3100`, TLS through Let's Encrypt.
Do not copy example domain names literally. The current Paperclip CLI setup reference and VPS guide have some conflicting onboarding defaults; choose authenticated + public interactively, then run `paperclipai doctor` and inspect the effective config before exposing the service. Official docs: https://docs.paperclip.ing/guides/getting-started/installation/ and https://docs.paperclip.ing/reference/cli/setup-commands/.

## Acceptance tests (all must pass)
- [ ] VM allocation matches promised resources.
- [ ] Reboot test: OS and Paperclip return without manual intervention.
- [ ] 7–14 day uptime monitoring has no unexplained repeated downtime.
- [ ] Paperclip health check works after reboot.
- [ ] RAM headroom remains; no repeated OOM kills or swap thrashing.
- [ ] Disk and DB survive forced restart.
- [ ] Backup exists off-host, encrypted, and restore is proven.
- [ ] HTTPS/authentication works; port 3100 is not public.
- [ ] Provider's HTTPS hostname/custom-domain arrangement is confirmed in writing; no paid domain or certificate dependency is silently introduced.
- [ ] Support responds to a test ticket within a reasonable time.
- [ ] Provider's terms permit this workload and allow data export/migration.
- [ ] No card, paid add-on, forced ad click, or surprise verification is required.
- [ ] AI model/runtime is independently confirmed ₹0 and within user governance rules.

## Stop conditions
Stop and reject the host if it requires payment/card/guardian verification, forced ad-clicks, unknown downloads, broad personal documents without a justified privacy basis, public unauthenticated Paperclip, or terms allowing instant deletion without export. Do not weaken the financial firewall to make deployment appear complete.


## Prepared infrastructure files

- `infra/README.md` — deployment architecture and hard stop rules.
- `infra/paperclip.env.template` — authenticated public deployment environment template.
- `infra/scripts/preflight-ubuntu.sh` — read-only host checks.
- `infra/scripts/health-check.sh` — service, liveness and database readiness checks.
- `infra/systemd/paperclip.service.template` — persistent service template.
- `infra/nginx/paperclip.conf.template` — reverse-proxy template.
- `infra/backup/backup-and-restore.md` — complete backup-set and restore requirements.

These are prepared templates, not executed deployment steps. Review paths and host-specific values only after a real VPS is allocated. Shell syntax for both supplied check scripts was validated; runtime behavior still needs testing on the actual VPS.
