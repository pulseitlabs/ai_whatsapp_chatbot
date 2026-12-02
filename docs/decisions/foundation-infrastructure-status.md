# Foundation & Infrastructure — Status Ledger

Last reviewed: 2026-12-02  
Status: **NOT DEPLOYED — GitHub Education verified; VPS allocation and provider checks remain blocked.**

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
- [x] GitHub Education student status verified in the Owner's account on 2026-11-30; benefits available through 2028-11-29 (Owner-provided screenshot).
- [x] Simafri clarification email sent asking whether a high-school student in India can apply, under-18/guardian rules, card/payment requirements, end-of-term renewal/charges and other obligations.
- [x] Ubuntu VPS preparation installer hardened to use Paperclip's official managed CLI installer and verify/report the installed CLI version.
- [x] Provider-neutral remote worker reference scaffold committed (HMAC request authentication, timestamp/expiry checks, bounded JSON envelope, in-process duplicate suppression, dry-run default).
- [x] Automated Node.js 24 test workflow added for the remote worker scaffold.

## Blocked / not completed

- [ ] Simafri student VPS request. GitHub Education is now verified; provider must confirm high-school/under-18 eligibility and all no-cost terms before any application or account commitment.
- [ ] Actual VPS allocation and SSH access.
- [ ] First CI run must pass; worker scaffold remains dry-run only and is not deployed.
- [ ] Verify actual vCPU, RAM, disk, OS, public IP, reboot persistence, and terms.
- [ ] Confirm the provider's HTTPS hostname/custom-domain requirements and backup restore process using the prepared vendor email draft.
- [ ] Confirm no card, paid renewal, or automatic charge is required.
- [ ] Select a durable off-host backup destination and test restoration.
- [ ] Deploy Paperclip in authenticated mode.
- [ ] Verify Android dashboard access, authentication, HTTPS, reboot recovery and 7–14 day uptime.

## Current hosting lead

Simafri Student VPS is the preferred conditional lead, not an approved production host. The official offer advertises VPS Pro 1 (1 vCPU, 2 GB ECC RAM, 20 GB mirrored NVMe), root SSH, nightly encrypted off-host backups with seven days of history, anti-DDoS, availability monitoring, HTTPS, and a 10-month free term subject to stock. The offer is not permanent free hosting.

Official offer: https://www.simafri.com/en/free-vps-for-students/

GitHub Education is now verified (Owner screenshot, 2026-11-30). Simafri remains only a conditional candidate. No VPS is allocated. Do not describe the host as provisioned or Paperclip as deployed.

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

## Distributed worker progress (2026-12-02)\n\nA provider-neutral worker reference implementation is now in `infra/worker-reference/`. It has HMAC-SHA256 request authentication, a five-minute timestamp window, task expiry validation, bounded request bodies, and duplicate suppression for the current process lifetime. Its default handler is explicitly dry-run and performs no model inference or external side effects. A GitHub Actions workflow runs its Node.js 24 tests. This is a code scaffold only: durable idempotency, HTTPS deployment, callback authentication, per-agent capability enforcement, provider qualification and real execution are still outstanding.\n\n## Current external blocker

Await Simafri's written response to the eligibility, age/guardian, payment and renewal questions. Do not submit an application or accept terms until the provider confirms the offer is available to this high-school student without payment, card requirement, automatic renewal or unapproved guardian/account obligations. Once confirmed, any required account-holder application/identity step is an Owner-only authorization; no agent can impersonate the account holder.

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
