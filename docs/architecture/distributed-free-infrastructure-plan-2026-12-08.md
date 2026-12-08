# CentralFirm Distributed Infrastructure Plan

**Research date:** 8 December 2026  
**Status:** Architecture decision and provider qualification; no account provisioning or deployment performed.

## Executive decision

A genuinely reliable, always-on Paperclip HQ cannot currently be assembled from the identified free/no-card services. Several free providers can form a useful distributed *support layer*, but they do not combine into one Linux VPS and do not remove the need for a persistent host for Paperclip.

Do not label the design below as production-ready or 24/7 Paperclip hosting. The correct plan is a hybrid architecture with a strict gate: use serverless services for always-addressable control/dispatch and durable records; add independent compute workers only after a host passes terms, persistence, age eligibility and recovery checks.

## Recommended target topology

```text
                   CENTRALFIRM / FOUNDER
                            |
                  Cloudflare DNS / Edge
                            |
             Authenticated Control API (Worker)
                            |
                 Durable Task Queue (Queues)
                            |
                 Task Ledger / State (D1)
                            |
            +---------------+----------------+
            |               |                |
       Worker Host A   Worker Host B    Serverless Jobs
       (qualified VPS) (qualified VPS)  (Cloudflare)
            |               |                |
            +---------------+----------------+
                            |
                Paperclip HQ (persistent host)
                            |
                 PostgreSQL + durable volume
                            |
                    Backup/export layer
                            |
                      R2 / Tigris
```

Important: Paperclip HQ is still a distinct persistent workload. Cloudflare Workers, Queues and D1 cannot be combined into a shared Linux machine or run the self-hosted Paperclip process. The diagram is a target topology, not a deployed system.

## Provider decisions

### Edge, dispatch and lightweight automation

| Provider | Use | Verified constraints | Decision |
|---|---|---|---|
| Cloudflare Workers Free | Authenticated API gateway, webhook receiver, lightweight routing | 100,000 requests/day, 10 ms CPU/request, 128 MB memory, 5 Cron Triggers | Primary edge layer; not a VPS |
| Cloudflare Queues Free | Asynchronous task handoff and retry | Free retention is 24 hours; consumers have bounded execution | Primary queue candidate; require idempotency and dead-letter/replay plan |
| Cloudflare D1 Free | Small operational ledger and coordination metadata | 5 GB total; 5M rows read/day and 100K rows written/day | Edge-side ledger only; not Paperclip's PostgreSQL replacement |
| Cloudflare R2 Free | Encrypted backup objects and artefacts | 10 GB-month; 1M Class A and 10M Class B operations/month; no egress charge | Primary object-backup candidate, with separate second copy |
| Make Free | Low-volume SaaS connectors and notification glue | 1,000 credits/month; every module action consumes credits; scenarios stop when credits are exhausted | Optional only; never core orchestration or sole queue |
| CrewAI OSS | Python multi-agent workflows on a qualified worker host | Framework is open source, but model inference and compute are separate costs/resources | Use only after a real Python host and free/approved inference are available |

Sources: Cloudflare Workers limits https://developers.cloudflare.com/workers/platform/limits/ ; Queues https://developers.cloudflare.com/queues/platform/limits/ ; D1 https://developers.cloudflare.com/d1/platform/pricing/ ; R2 https://developers.cloudflare.com/r2/pricing/ ; Make https://www.make.com/pricing ; CrewAI https://github.com/crewAIInc/crewAI

### Compute and application hosting

| Provider | Published offer / issue | Decision |
|---|---|---|
| BiniHost | Current site advertises Fleet compute free for 90 days in its plan matrix, while page hero says 12 months free; managed PostgreSQL/Redis and block volumes are marked coming soon. Ensign static hosting is free forever. | Use Ensign for static docs/dashboard only. Do not rely on Fleet as permanent HQ until conflicting term and renewal are clarified. |
| blitz.cloud | Free: 5 apps, 512 MB shared reserved memory, 10 GB storage, one managed DB, 7 nightly DB backups. Addressed apps sleep after 30 min; background workers stop after 24 hours without account activity. | Useful for experiments and low-priority workers, not always-on HQ or critical dispatch. |
| Railway Free | $1/month usage credit and low resource allowances. | Small experiments only; not a reliable always-on core. |
| Render Free | Web services sleep; filesystem is ephemeral; free PostgreSQL expires. | Static/demo workloads only. |
| Deno Deploy | Beta; 512 MB application memory; no uptime guarantees during initial public beta. | Not critical infrastructure. |
| Enzonic Cloud | Previously reviewed: advertises 2 GB / 2-vCPU free Linux VPS, but discloses home-hosted nodes, power/internet outages and inactivity deallocation. | Only plausible VPS candidate to investigate further; not approved for sole HQ. |
| Simafri | No-card VPS offer exists, but user's earlier eligibility research did not establish a qualifying school-student route. | Do not assume eligibility; no account application without verified terms. |
| Oracle / Google Cloud / AWS trials | Payment verification, billing or trial constraints conflict with strict no-card/no-spend requirements. | Excluded under current policy. |

BiniHost: https://binihost.com/  
Blitz limits: https://blitz.cloud/docs/limits/  
Railway: https://docs.railway.com/pricing/free-plan  
Render: https://render.com/docs/free  
Deno limits: https://docs.deno.com/deploy/pricing_and_limits/  
Enzonic review: see docs/decisions/free-hosting-candidate-review.md  
Simafri: https://www.simafri.com/en/free-vps/

### Database and storage

| Service | Decision | Reason |
|---|---|---|
| Prisma Postgres Free | Preferred lightweight Postgres candidate for prototypes/low-volume metadata | 2 GB and 200K operations/month, no card; no free backups; idles scale to zero and queries stop at quota |
| Neon Free | Alternative Postgres / dev branch target | Scale-to-zero and usage limits; not an always-on standby |
| Supabase Free | Optional app backend | Pausing and small DB/storage limits |
| Tigris | Secondary object-store candidate | 5 GB Standard storage, monthly request allowance, no card to start and no egress charge |
| Cloudflare R2 | Preferred edge backup object store | 10 GB-month free allowance; no egress charge |
| Backblaze B2 | Additional backup candidate only after billing/age terms are checked | Do not make it the sole copy |

Prisma official limits: https://www.prisma.io/postgres/free-postgresql-hosting  
Tigris: https://www.tigrisdata.com/pricing/  
R2: https://developers.cloudflare.com/r2/pricing/

**Database rule:** Do not pretend Prisma, Neon and D1 are synchronous replicas. Choose one canonical database for each application. Use scheduled encrypted logical exports for independent recovery. Prisma Free has no managed backups, so it must not be the only durable copy of critical state.

## Workflow design

1. **Ingress:** Cloudflare Worker validates request authentication, schema, rate limits and idempotency key.
2. **Record:** Write a minimal task/event record to D1. Do not store credentials or sensitive personal data there.
3. **Dispatch:** Send a task envelope to Cloudflare Queues.
4. **Route:** Queue consumer selects a compatible registered worker based on capability, availability and quota. Worker heartbeats are advisory, not proof of uptime.
5. **Execute:** A qualified persistent worker runs CrewAI/Python or a normal deterministic workflow. Make may handle low-volume external SaaS steps only.
6. **Callback:** Worker returns signed result with task ID, attempt number and idempotency key.
7. **Commit:** Control API updates task state; duplicate callbacks are safely ignored.
8. **Retry:** Bounded exponential retries; poison tasks go to a dead-letter queue/manual review.
9. **Backup:** Export canonical DB and essential configuration on a schedule to R2 and a second independent destination. Encrypt before upload.
10. **Monitor:** Scheduled checks verify API, queue age, DB quota, storage quota, worker heartbeats and backup freshness. Alert on failures.

## Reliability rules

- No provider is assumed to have an SLA merely because it advertises free service.
- No sleep-prone service may be the only worker for urgent or customer-facing tasks.
- Queue messages are not the system of record; persist task state and support replay.
- Every worker must be stateless where possible; keep durable state in the canonical database/object store.
- Require TLS, per-worker credentials, least privilege, secret rotation and signed callbacks.
- Do not put secrets in GitHub, Notion, Make scenario text or source files.
- Set provider spend limits where available; do not add payment methods or enable automatic upgrades.
- Backups need at least two independent copies and a documented restore procedure.
- No automatic failover claim until failure and restore tests demonstrate it.
- No business/customer workload should depend on a free provider with unclear data retention or termination terms.

## Immediate execution order

1. Keep Paperclip production deployment blocked until a persistent host meets the mandatory gate.
2. Use Cloudflare as the proposed control/queue layer, subject to account eligibility and free-tier limits.
3. Qualify Enzonic as the next VPS candidate against live signup, age terms, persistence, deallocation, backups and network access. Do not provision until the owner has reviewed the terms.
4. Keep BiniHost static hosting for noncritical pages; clarify compute free duration before any worker trial.
5. Use Prisma Postgres only for noncritical pilot metadata until independent backups are configured; otherwise use D1 for small edge metadata.
6. Use R2 plus Tigris as independent object-storage copies only after encryption, account terms and quota checks.
7. Add CrewAI only on a qualified Python worker and with a verified free/approved LLM. Make is optional glue, not the core job engine.
8. After the host is approved, deploy Paperclip HQ, external PostgreSQL, durable volume and backups; only then connect the distributed workers.

## Current go/no-go

- Distributed support layer design: **feasible** within published quotas for light workloads.
- Persistent Paperclip HQ at ₹0 with no card and reliable 24/7 operation: **not yet solved**.
- BiniHost as permanent compute: **not approved** (free duration conflict / 90-day plan).
- Blitz.cloud as always-on compute: **not approved** (sleep and inactivity rules).
- Cloudflare as the edge/queue layer: **recommended**, not a VPS replacement.
- Production deployment: **not performed**. No account creation, card entry, terms acceptance or deployment is implied by this document.
