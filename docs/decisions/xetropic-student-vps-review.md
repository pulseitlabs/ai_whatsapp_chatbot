# Hosting Candidate Review — Xetropic Student Always Free VPS

Review date: 2026-11-28
Status: CONDITIONAL TEST CANDIDATE — NOT PRODUCTION APPROVED

## Offer

Xetropic advertises an Always Free student bundle for students aged 14+:
- 1 vCPU
- 2 GB RAM
- 30 GB disk
- Ubuntu 24.04 LTS
- Full root access
- No payment card or fee
- Student proof required (ID card, enrolment letter, or school portal page showing name, DOB, institution, student number, and validity)

Official offer: https://www.xetropic.online/always-free

## Fit for Paperclip

The advertised 1 vCPU / 2 GB RAM meets the documented starting baseline, but leaves little headroom for database, agent workers, builds, and monitoring. Paperclip's actual memory use must be measured before considering production.

## Risks / unresolved checks

1. The student offer says "lifetime" only for as long as Xetropic operates; this is not a contractual uptime guarantee.
2. The published Terms of Service (last updated 2026-10-31) describe services as "as-is" and "as-available", disclaim liability for downtime/data loss, and place external backups on the customer. No uptime SLA is stated for the free student VPS.
3. The student offer page says proof is read once and discarded, with a hash of institution/student number and birth year retained. Verify privacy policy and actual data handling before upload.
4. Public information does not establish free-tier hardware reservation, CPU contention, incident response, restore testing, or service continuity.
5. Need verify account signup, student-proof acceptance for an Indian Class 10 student, actual VM allocation, root access, outbound connectivity, Docker/systemd, and reboot persistence.
6. The terms and advertised offer are provider claims, not independent reliability evidence.

## Decision

- Do not deploy the production Paperclip HQ or store business secrets on this VPS yet.
- It may be used as a non-sensitive technical test environment only after the user independently reviews the provider and accepts the reliability/privacy trade-offs.
- Before production approval, run a 7–14 day soak test: continuous uptime checks, reboot tests, disk persistence checks, memory/CPU measurements under Paperclip load, backup-and-restore test, and provider support response test.
- Keep offsite encrypted backups regardless of provider claims.
- If any test fails, reject it and continue searching.

## Related sources

- Offer: https://www.xetropic.online/always-free
- Terms: https://new.xetropic.online/terms
- Locations: https://xetropic.online/locations
