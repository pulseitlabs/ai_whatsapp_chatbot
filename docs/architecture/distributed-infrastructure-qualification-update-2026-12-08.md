# Distributed Infrastructure Qualification Update — 8 December 2026

Status: research and architecture qualification only. No provider account has been created, no VM has been provisioned, and no live cluster is operating.

## 1. New official provider evidence: Xetropic student VPS

Official page: https://www.xetropic.online/always-free

The provider currently advertises an always-free student bundle for students aged 14+, with automated date-of-birth checking and student-proof upload. The advertised VPS is:
- 1 vCPU, 2 GB RAM, 30 GB disk
- Ubuntu 24.04 LTS
- Full root access
- No payment/card, no expiry while the provider continues operating

Assessment:
- Eligibility appears compatible with a 16-year-old student according to the provider's own stated 14+ threshold; actual eligibility and accepted student proof must be checked by the user directly, without bypassing checks.
- This is a promising worker/pilot VPS candidate and potentially a small Paperclip test host.
- It is NOT production-approved. The page alone does not establish uptime SLA, backup/restore guarantees, data persistence guarantees, support response, reclaim/termination policy, security posture, or long-term provider continuity.
- Do not put business/customer data or the only copy of project state on it. Do not assume "always free" means guaranteed service continuity.
- Before any signup or upload of school proof, review the provider's privacy policy, terms, retention/deletion policy, acceptable-use policy, and support/abuse process. No school document should be uploaded until those are understood and the user has decided it is appropriate.

## 2. Cloudflare free-tier operating limits confirmed

Official sources:
- Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Queues limits: https://developers.cloudflare.com/queues/platform/limits/

Current documented free-tier constraints include:
- Workers: 100,000 requests/day, 10 ms CPU time per invocation, 128 MB memory.
- Queues: 10,000 operations/day on Free; 24-hour message retention on Free; max message size 128 KB; up to 100 retries.
Implication: Cloudflare is suitable for bounded request validation, dispatch, lightweight callbacks, and queue handoff. It is not a replacement for persistent VPS compute or long-running AI agents. The durable source of truth must live outside the queue, and queued work must be designed to survive queue expiry/quota exhaustion.

## 3. Paperclip deployment/database clarification

Official docs:
- Docker deployment: https://docs.paperclip.ing/reference/deploy/docker/
- Database configuration: https://docs.paperclip.ing/reference/deploy/database/
- VPS deployment guide: https://docs.paperclip.ing/how-to/deploy-to-vps-or-fly/

Paperclip Docker quickstart persists its embedded PostgreSQL data, uploads, local secrets key, and agent workspace under the mounted persistent data directory. Therefore, an external PostgreSQL service is not an absolute technical requirement for every single-host deployment. However, Paperclip's database guide positions embedded PostgreSQL for local development/one-command installs and hosted PostgreSQL for production/shared deployments. A robust deployment should either:
1. use a persistent, backed-up host volume with a tested restore procedure for the embedded database; or
2. use a compatible external PostgreSQL service and separately persist Paperclip's home/storage/secrets.

Do not split database and file storage across providers until consistency and restore procedures are tested.

## 4. Current proposed cluster boundaries

- HQ: one persistent Paperclip control plane; still unresolved because no cloud host has passed the reliability gate.
- W1/W2: independent Linux worker VMs (Xetropic is now a candidate, not approved); workers receive bounded jobs and report signed results.
- Edge: Cloudflare Workers for auth/routing/light callbacks.
- Queue: Cloudflare Queues only as transient delivery/retry transport; D1 or another durable database must own idempotency/task state.
- Durable state: PostgreSQL plus Paperclip home/storage, with encrypted independent backups.
- AI execution: CrewAI only on a qualified worker; model inference is a separate cost/age/terms gate. Make remains optional glue, not the central orchestrator.

No CPU/RAM pooling is implied: each VPS remains independent. Distributed workers add parallel capacity but do not remove the HQ/database/backup single points of failure.

## 5. Go/no-go status

| Component | Status | Reason |
|---|---|---|
| Cloudflare Workers | Candidate for edge | Official free limits known; bounded tasks only |
| Cloudflare Queues | Candidate for handoff | 24h retention and 10k ops/day on Free |
| Xetropic VPS | New candidate | Advertised specs and 14+ student threshold; reliability and data terms not qualified |
| Paperclip HQ | Blocked | No provider passed persistence/reliability gate |
| PostgreSQL | Design decision pending | Embedded supported; production architecture still needs tested durable storage |
| Backups | Not deployed | Need two independent encrypted copies and restore drill |
| Worker pool | Not deployed | No provisioned worker or authenticated dispatch integration |

## 6. Immediate work order

1. Complete legal/terms/privacy/reliability review of Xetropic; do not upload student proof until acceptable.
2. Qualify a second independent worker provider using the same strict gate.
3. Select HQ only after checking persistent disk, backup, support, age eligibility, billing, and termination terms.
4. Implement a durable task ledger and signed worker protocol after the host path is known.
5. Deploy a pilot with synthetic data, run failure/replay/quota tests, and complete restore drills.
6. Only then call the system operational.

Owner constraints remain binding: ₹0, no payment card, no paid conversion, no guardian/age-rule bypass, no secrets in GitHub/Notion, and no customer data before acceptance tests.
