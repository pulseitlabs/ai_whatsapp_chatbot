# Free Compute Candidates — Fresh Review (2026-11-29)
Project constraints: ₹0, no payment card, no parent/guardian/card verification, persistent Linux VM, Paperclip baseline ~1 vCPU / 2 GB RAM, reliable enough for a business HQ.

## Summary

No fully verified, low-risk production host currently passes every constraint. The strongest leads are conditional and require either school eligibility or privacy/reliability compromises.

| Candidate | Advertised compute | Free / signup | Important catch | Current verdict |
|---|---:|---|---|---|
| Simafri VPS for Students | 1 vCPU, 2 GB RAM, 20 GB NVMe | Free 10 months; no card claim on offer page | Only students at partner schools or holders of GitHub Student Developer Pack; limited stock. Nightly encrypted backups, 7-day retention, DDoS protection, HTTPS and support are advertised. | Best quality lead if eligibility is met; school partnership not confirmed. |
| Xetropic student VPS | 1 vCPU, 2 GB RAM, 30 GB | ₹0, no card, age 14+ | Requires photo/screenshot of school proof showing name, DOB, institution, student number and validity; public infra disclosure previously found self-hosted home nodes, over-allocation/inactivity reclaim risk, no proven SLA. | Candidate only if privacy/reliability review passes; do not upload school ID yet. |
| GratisVPS | 2 vCPU, 2 GB, 40 GB | Advertised 1 year, email only | Trustpilot 1.8/5 with activation/blocking/ad-loop complaints; independent reviews question delivery/support and operator transparency. | Rejected for this project pending independently verified successful provisioning. |
| FreeVPS.edu.pl | Advertised 4 cores, 4 GB, 4 TB | Student verification, no card claimed | Trustpilot 2.0/5; Gridinsoft reports insufficient evidence to confirm safety and hidden owner identity; provider claims not independently verified. | Reject; do not submit student documents. |
| EUserv VS2-free | 1 core @1GHz, 1 GB RAM, 10 GB HDD | Free; manual monthly renewal | Linux container, IPv6-only (no included IPv4), 1 Mbps after 1 TB, manual monthly renewal; below Paperclip baseline. | Not suitable as main Paperclip host. |
| InstaBox | 4 vCPU, 8 GiB, 20 GiB persistent disk | Free one-machine sandbox | Auto-pauses after 30 minutes idle; 120-minute session cap (may extend to 480); card requirement unclear. | Useful for bursty setup/build tasks, not 24/7 Paperclip HQ. |
| Azure for Students Starter | App Service / Functions / MySQL etc. | No card; outside US age minimum 16 | Not a general Linux VM; Azure for Students with VM credits requires 18+ and full-time college/university enrollment. | Useful auxiliary services, not main Paperclip host for this Class 10 user. |

## Most promising next path

1. Check whether the user's school is already a Simafri partner. The provider says school administration can request a partnership; this requires school involvement and is not assumed available.
2. If not, keep searching for a no-card VM from an identifiable operator with independently evidenced provisioning and backup/restore.
3. Treat Xetropic as a secondary possibility only after reviewing its privacy policy and infrastructure disclosure; do not upload school proof before the user reviews and explicitly approves it.
4. Use InstaBox only for temporary build/test work; its idle pause makes it unsuitable for a persistent always-on server.
5. Do not create GratisVPS or FreeVPS.edu.pl accounts for this project on current evidence.

## Sources

- Simafri student offer: https://www.simafri.com/en/free-vps-for-students/
- Simafri official company background: https://www.simafri.com/en/
- Simafri backups: https://docs.simafri.com/en/vps-pro/sauvegardes/
- Xetropic offer: https://www.xetropic.online/always-free
- GratisVPS Trustpilot: https://www.trustpilot.com/review/gratisvps.net
- GratisVPS independent review: https://sekin.in/gratisvps-review-is-its-free-vps-reliable-or-worth-the-risk/
- FreeVPS.edu.pl Trustpilot: https://www.trustpilot.com/review/freevps.edu.pl
- FreeVPS.edu.pl Gridinsoft: https://gridinsoft.com/online-virus-scanner/url/freevps-edu-pl
- EUserv official: https://www.euserv.com/en/virtual-private-server/root-vserver/v2/vs2-free.php
- InstaBox: https://instabox.sh/pricing
- Microsoft Azure for Students eligibility: https://learn.microsoft.com/azure/education-hub/about-azure-for-students
- Microsoft Azure for Students Starter: https://learn.microsoft.com/en-us/azure/education-hub/faq

## Paperclip readiness

The secure deployment runbook is at `docs/runbooks/paperclip-vps-deployment-ready.md`. Do not deploy until a host passes the acceptance tests and the separate free AI model/runtime gate is solved.
