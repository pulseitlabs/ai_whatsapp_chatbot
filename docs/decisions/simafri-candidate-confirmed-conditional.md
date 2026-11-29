# Simafri Student VPS — Conditional Preferred Host

Last verified: 2026-11-29  
Status: preferred conditional candidate; no VPS allocated yet.

## Current official offer details
Simafri's official student offer currently advertises:
- VPS Pro 1: 1 vCPU, 2 GB RAM, 20 GB mirrored NVMe.
- Root SSH access.
- Nightly encrypted off-host backups with seven days of history.
- Anti-DDoS filtering, availability monitoring, HTTPS, and Full-Stack Assistance.
- Free for 10 months, subject to limited stock.
- Eligibility through either a school partnered with Fondation Simafri or a verified GitHub Student Developer Pack.

Official offer: https://www.simafri.com/en/free-vps-for-students/

## Project fit
The advertised 1 vCPU / 2 GB meets Paperclip's published minimum starting point, but it is a tight configuration. Do not run local model inference on this VPS. Keep the deployment lean and monitor memory, disk, and process restarts. Actual allocated resources must be checked after provisioning.

## Current user route
The user has submitted a GitHub Education student application on 2026-11-29. The account page showed the application as pending review. This is not approval and does not yet establish Pack eligibility.

If GitHub approves the Student Developer Pack:
1. Submit the Simafri student VPS request using the GitHub username.
2. Wait for Fondation Simafri to confirm eligibility and availability.
3. Only after VPS allocation, add a public SSH key in the Simafri client area.
4. Verify the issued OS, vCPU, RAM, disk, network, SSH access, terms, and backup/restore process before deployment.

## Ten-month expiry control
The offer is not permanent free hosting. Simafri says it contacts the recipient 30 days before the gift ends; the user may continue at the regular rate or receive their data back. The project must not auto-renew or incur charges. Schedule an export/migration decision at least 45 days before expiry once a VPS is actually allocated.

## Decision
Keep Simafri as the first-choice conditional VPS candidate while GitHub Education is pending. Do not sign up for paid renewal, enter payment details, or assume stock is reserved. Do not place production/customer data on the VPS until the technical and security acceptance tests pass.
