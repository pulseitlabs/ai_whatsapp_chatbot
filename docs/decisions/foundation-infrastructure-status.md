# Foundation & Infrastructure — Status Ledger

Last reviewed: 2026-11-29  
Status: **NOT DEPLOYED — host and account-level prerequisites remain blocked.**

## Scope

This ledger tracks Stage 1 only: a persistent, secure, recoverable Paperclip HQ reachable from the Owner's Android phone. Paperclip remains mandatory. GitHub is source control and documentation, not the runtime host.

## Completed preparation

- [x] Target architecture and strict hosting gate documented.
- [x] Paperclip deployment runbook prepared.
- [x] Current official Paperclip requirements checked: Node.js 24.11.0+, pnpm 9+, starting footprint 1 vCPU / 2 GB RAM.
- [x] Official deployment mode checked: authenticated + public for a public HTTPS deployment.
- [x] Official health endpoints identified: `/api/liveness` and `/api/health`.
- [x] Dedicated non-root service account and loopback-only Paperclip listener specified.
- [x] Nginx and systemd templates added under `infra/`.
- [x] Read-only host preflight and health-check scripts added under `infra/scripts/`.
- [x] Backup/restore requirements documented, including the database, uploads, agent files, environment and matching secrets key.
- [x] A vendor clarification email draft prepared for Simafri (not sent); it asks about payment/card requirements, automatic renewal, HTTPS/domain, business-use eligibility, backup restore, export, age/guardian requirements and stock.

## Blocked / not completed

- [ ] GitHub Education approval. Last known state: application pending; must be checked in the user's GitHub Education account.
- [ ] Simafri student VPS request. Requires GitHub Student Developer Pack approval or a partner-school confirmation; limited stock.
- [ ] Actual VPS allocation and SSH access.
- [ ] Verify actual vCPU, RAM, disk, OS, public IP, reboot persistence, and terms.
- [ ] Confirm the provider's HTTPS hostname/custom-domain requirements and backup restore process using the prepared vendor email draft.
- [ ] Confirm no card, paid renewal, or automatic charge is required.
- [ ] Select a durable off-host backup destination and test restoration.
- [ ] Deploy Paperclip in authenticated mode.
- [ ] Verify Android dashboard access, authentication, HTTPS, reboot recovery and 7–14 day uptime.

## Current hosting lead

Simafri Student VPS is the preferred conditional lead, not an approved production host. The official offer advertises VPS Pro 1 (1 vCPU, 2 GB ECC RAM, 20 GB mirrored NVMe), root SSH, nightly encrypted off-host backups with seven days of history, anti-DDoS, availability monitoring, HTTPS, and a 10-month free term subject to stock. The offer is not permanent free hosting.

Official offer: https://www.simafri.com/en/free-vps-for-students/

The user's GitHub Education application was last reported as pending. No VPS is allocated. Do not describe the host as provisioned or Paperclip as deployed.

## Deployment acceptance gate

The Stage 1 infrastructure gate remains closed until every item passes:

1. Provider and eligibility verified; no card or payment required.
2. Actual VM allocation meets at least 1 vCPU / 2 GB RAM and has sufficient persistent disk.
3. SSH key login works; password SSH is disabled only after key login is tested.
4. Security updates, firewall, non-root service account and least-privilege access configured.
5. Paperclip uses authenticated mode; no unauthenticated public access.
6. Paperclip listens on loopback port 3100 only; public access is HTTPS through the approved front door.
7. Database, storage, company/agent files and secrets key persist through reboot.
8. Off-host encrypted backup exists and a full restore test succeeds.
9. Android dashboard works over the secure URL.
10. Service recovers after reboot and survives a 7–14 day monitored soak test.
11. No paid AI provider, paid hosting, paid renewal or unexpected charge is enabled.

## Next action requiring the account owner

Check the GitHub Education application status. If approved, request the Simafri student VPS and wait for actual allocation. This is an account-owner action; no agent or GitHub repository integration can approve the student's eligibility or provision the VPS without the required account-side steps.

## Prepared files

- `infra/README.md`
- `infra/paperclip.env.template`
- `infra/scripts/preflight-ubuntu.sh`
- `infra/scripts/health-check.sh`
- `infra/systemd/paperclip.service.template`
- `infra/nginx/paperclip.conf.template`
- `infra/backup/backup-and-restore.md`
- `docs/runbooks/paperclip-vps-deployment-ready.md`

## Official technical references checked

- Paperclip installation: https://docs.paperclip.ing/guides/getting-started/installation/
- Paperclip deployment modes: https://docs.paperclip.ing/reference/deploy/deployment-modes/
- Paperclip database: https://docs.paperclip.ing/reference/deploy/database/
- Paperclip storage: https://docs.paperclip.ing/reference/deploy/storage/
- Paperclip CLI setup and database backup: https://docs.paperclip.ing/reference/cli/setup-commands/
