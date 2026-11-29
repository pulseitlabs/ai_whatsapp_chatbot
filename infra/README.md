# Foundation Infrastructure Pack

Status: prepared templates only. No server has been provisioned and nothing here has been executed against a live host.

## Deployment decision

- Paperclip remains the mandatory parent-company HQ.
- The server must be a persistent Linux VPS, not a sleeping app service or serverless substitute.
- The current preferred lead is Simafri Student VPS, conditional on GitHub Student Developer Pack approval, available stock, and actual provisioning. Its offer is free for 10 months, not permanent.
- Do not accept paid renewal, add a payment method, or weaken the Owner's ₹0 rule.
- No production data until the actual VM and restore path pass acceptance tests.

## Recommended first deployment shape

- OS: Ubuntu 24.04 LTS (or another currently supported distro confirmed with the provider).
- Resources: at least 1 vCPU / 2 GB RAM; this is the Paperclip starting minimum, not generous headroom.
- Dedicated Linux user: `paperclip`; never run Paperclip or embedded PostgreSQL as root.
- Paperclip: authenticated + public mode behind HTTPS; loopback listener on port 3100.
- Reverse proxy: Nginx on 80/443; never expose 3100 publicly.
- Data: persistent `/home/paperclip/.paperclip` on durable disk.
- Backups: provider's off-host encrypted backup plus Paperclip database backup and a separate copy of the instance's storage/agent files/secrets key. A database dump alone is incomplete.
- Access: Android browser over HTTPS. Install as a PWA only after the secure URL works.

## Files in this pack

- `scripts/preflight-ubuntu.sh`: read-only host suitability checks; run with `bash infra/scripts/preflight-ubuntu.sh`.
- `scripts/health-check.sh`: local service and HTTP health checks; run with `bash infra/scripts/health-check.sh`.
- `systemd/paperclip.service.template`: system service template; review executable paths and hostname before installing.
- `nginx/paperclip.conf.template`: reverse-proxy template; replace the placeholder hostname.
- `paperclip.env.template`: authenticated deployment environment template.
- `backup/backup-and-restore.md`: complete disaster-recovery backup set and restore-test procedure.

## Hard stop rules

Stop before installation if:
1. The provider requires a card, paid trial, guardian action, forced ad interaction, or payment.
2. Actual CPU/RAM/disk differs materially from the approved offer.
3. Reboot does not preserve disk data.
4. Provider backup/restore terms are unclear or no independent export is possible.
5. Public HTTPS/authentication cannot be enforced.
6. Paperclip cannot run persistently under systemd.
7. Any step would incur a fee or start a paid renewal.

## Required manual inputs after a real VPS exists

- Actual public IP and provider-confirmed OS.
- SSH public key installed in provider console (private key stays private).
- DNS/hostname or provider-supported HTTPS hostname.
- Confirmation of HTTPS issuance/renewal and provider backup restore procedure.

Never put private SSH keys, passwords, API keys, recovery codes, or Paperclip secrets in this repository.
