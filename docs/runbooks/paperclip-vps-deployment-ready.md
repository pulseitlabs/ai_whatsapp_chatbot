# Paperclip VPS Deployment Runbook (Prepared, Not Yet Executed)
Last checked: 2026-11-29
Target: Ubuntu 24.04 LTS; Simafri's advertised 1 vCPU / 2 GB / 20 GB is the current conditional minimum candidate; 4 GB RAM is preferred for headroom.

## Current gate
Simafri VPS for Students is the preferred conditional candidate: its official offer advertises 1 vCPU, 2 GB RAM, 20 GB mirrored NVMe, root SSH, nightly encrypted off-host backups (seven days), HTTPS and anti-DDoS, free for 10 months, subject to stock. Eligibility requires either a partner school or an approved GitHub Student Developer Pack. The user's GitHub Education application is pending; no VPS is allocated and no deployment has started. See `docs/decisions/simafri-candidate-confirmed-conditional.md`.

No host is approved yet. Do not provision on GratisVPS, FreeVPS.edu.pl, or another unverified host. The host must first pass provider/terms review and actually issue working root SSH access. Never enter a primary account password or reuse an existing password on a hosting site.

## Paperclip official requirements
- Node.js 24.11.0 or newer.
- pnpm 9.15 or newer (use the current official Paperclip installation guide at deployment time).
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
7. Install Node.js 24.11+ and pnpm 9.15+ using the current official Paperclip installation guide; verify versions. Do not use stale Node 20 installation commands.
8. Install Paperclip using the current official managed installer or official onboarding path. Current upstream docs show `npx paperclipai@latest onboard --yes`; use the managed install path for a persistent server, pin a tested release before production, and verify the exact instructions at deployment time.
9. Configure authenticated deployment. For public access, use a real domain, Nginx/Caddy and HTTPS; never expose port 3100. If no domain is available, use a private authenticated access path such as a verified private overlay network, not an unauthenticated public tunnel.
10. Configure systemd with restart-on-failure, logs, resource limits and boot enablement.
11. Create encrypted offsite backups of the complete Paperclip instance data and secrets master key. Test a restore to a separate empty location.
12. Add external uptime checks and alerts. Monitor RAM, swap, disk, CPU, process health and backup success.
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
- `npx paperclipai onboard --yes`
- systemd service with `Restart=on-failure`
- Nginx reverse proxy to `127.0.0.1:3100`, TLS through Let's Encrypt.
Do not copy example domain names literally. The official guide's exact instructions should be rechecked at deployment time.

## Acceptance tests (all must pass)
- [ ] VM allocation matches promised resources.
- [ ] Reboot test: OS and Paperclip return without manual intervention.
- [ ] 7–14 day uptime monitoring has no unexplained repeated downtime.
- [ ] Paperclip health check works after reboot.
- [ ] RAM headroom remains; no repeated OOM kills or swap thrashing.
- [ ] Disk and DB survive forced restart.
- [ ] Backup exists off-host, encrypted, and restore is proven.
- [ ] HTTPS/authentication works; port 3100 is not public.
- [ ] Support responds to a test ticket within a reasonable time.
- [ ] Provider's terms permit this workload and allow data export/migration.
- [ ] No card, paid add-on, forced ad click, or surprise verification is required.
- [ ] AI model/runtime is independently confirmed ₹0 and within user governance rules.

## Stop conditions
Stop and reject the host if it requires payment/card/guardian verification, forced ad-clicks, unknown downloads, broad personal documents without a justified privacy basis, public unauthenticated Paperclip, or terms allowing instant deletion without export. Do not weaken the financial firewall to make deployment appear complete.
