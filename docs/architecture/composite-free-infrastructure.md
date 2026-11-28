# Composite Free Infrastructure Assessment

Date: 2026-11-28
Status: Research/design only. No provider account has been created and no service has been deployed.

## Executive decision

Do not pretend that several free SaaS products can be glued together into a persistent Linux VPS. They cannot provide a shared operating system, Node.js process, filesystem, process supervisor, or Paperclip runtime.

A useful zero-cost *distributed backend* can be assembled from separate services, but it is a different architecture from a Paperclip host. It can provide an always-addressable API, durable database, object storage, scheduled jobs, and asynchronous queues within free quotas. It cannot currently satisfy the requirement to run the self-hosted Paperclip application itself.

Therefore:
1. Keep the Paperclip deployment gate CLOSED.
2. Design and optionally build a separate serverless support layer only if it does not replace Paperclip as the intended HQ.
3. Never describe this as a completed 24/7 Paperclip server.
4. No paid usage, card-backed trial, or automatic billing is allowed. Configure hard spend controls wherever offered; do not add a payment method.

## Candidate component layout (all independent free services)

| Layer | Candidate | What it can do | Important limitation |
|---|---|---|---|
| Public API / lightweight control endpoints | Cloudflare Workers Free | Always-addressable request handlers; up to 100,000 requests/day, 128 MB memory, 10 ms CPU per invocation | Not a general Linux host; short CPU budget; cannot run Paperclip as a persistent Node process |
| Primary small relational state | Cloudflare D1 Free | Durable SQL state; up to 10 databases, 5 GB total storage, 5 million rows read/day, 100,000 rows written/day | Daily quota exhaustion causes query failures; each database is single-threaded |
| Durable object/file storage | Cloudflare R2 Free | Up to 10 GB-month, 1 million Class A and 10 million Class B operations/month, no egress charge | Object storage, not a mounted POSIX filesystem; quota overages can cost money |
| Background task handoff | Cloudflare Queues Free | Asynchronous task delivery and retries | Free-plan message retention is 24 hours; queue is not a continuously running worker |
| Scheduled wake-ups | Cloudflare Cron Triggers | Scheduled Worker invocations | Executes bounded serverless jobs, not persistent daemons; free plan has a small cron-trigger allowance |
| Secondary relational copy / optional recovery target | Neon Free | Postgres; 1 GB per project and 100 CU-hours/month per project | Compute scales to zero after inactivity; not a continuously available database |
| Optional secondary app database | Supabase Free | Postgres, auth and storage; 500 MB DB, 1 GB file storage | Projects can pause after low activity over 7 days; not a high-availability standby |
| Source/configuration history | Existing GitHub repository | Versioned code, reviewed config and deployment history | Not runtime storage or a server; scheduled Actions may be delayed and public-repo schedules can be disabled after 60 days without activity |

## Recommended topology if a serverless support layer is built

- Cloudflare Worker: public API gateway and authenticated control endpoints.
- D1: canonical small operational records (jobs, status, event ledger, configuration versions).
- Queues: hand off long-running work to bounded consumers; consumers must be idempotent.
- R2: encrypted/exported snapshots and non-secret artefacts. Never place API keys or credentials in public buckets.
- Neon: optional periodic logical backup/replica target, not synchronous failover and not assumed always awake.
- GitHub: source of truth for reviewed code and infrastructure definitions, never for secrets.
- Scheduled health checks: verify each component, quota headroom, backup freshness and restoreability; alert on failures.

Do not split a single database transaction across D1, Neon and Supabase. Do not claim automatic failover unless it is implemented and restore/failover tests pass. Cross-provider replication is asynchronous and can lose recent writes during an outage.

## Reliability controls required before calling it dependable

1. Explicit service ownership and data classification.
2. Authentication on every non-public endpoint; least-privilege service credentials.
3. Secrets stored only in provider secret stores; never in Git or Worker source.
4. Idempotency keys, retry limits, dead-letter handling and duplicate-event protection.
5. Daily encrypted exports where quotas permit; retain multiple generations.
6. Regular restore drills into a separate test database.
7. Health checks for API, database, queue backlog, storage and scheduled jobs.
8. Quota alarms before limits; fail closed rather than silently dropping tasks.
9. Documented provider outage and recovery procedure.
10. No single free provider should be described as an SLA-backed production guarantee.

## Why this still does not unlock Paperclip

Paperclip is a self-hosted application requiring a supported Node.js runtime and persistent host-side services/state. Workers, D1, R2, Queues and scheduled functions are separate managed primitives, not a Linux machine. A Paperclip deployment needs a compatible persistent server/runtime; the serverless topology above cannot be mounted together into one VM.

Paperclip reference: https://github.com/paperclipai/paperclip
Official install guide: https://github.com/paperclipai/paperclip-docs/blob/main/docs/guides/getting-started/installation.md

## Verification sources

- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare D1 limits: https://developers.cloudflare.com/d1/platform/limits/
- Cloudflare D1 pricing/free quotas: https://developers.cloudflare.com/d1/platform/pricing/
- Cloudflare R2 pricing/free quotas: https://developers.cloudflare.com/r2/pricing/
- Cloudflare Queues limits: https://developers.cloudflare.com/queues/platform/limits/
- Cloudflare Cron Triggers: https://developers.cloudflare.com/workers/configuration/cron-triggers/
- Neon free-plan quotas and scale-to-zero: https://neon.com/blog/how-to-make-the-most-of-neons-free-plan
- Supabase free-plan pausing: https://supabase.com/docs/guides/platform/free-project-pausing
- GitHub Actions billing: https://docs.github.com/en/actions/concepts/billing-and-usage
- GitHub scheduled-workflow limitations: https://docs.github.com/en/actions/how-tos/troubleshoot-workflows

## Go/no-go

- Composite serverless support backend: technically feasible within published free quotas, but not deployed or load-tested.
- Reliable persistent Linux server: NOT FOUND under the strict $0, no-card, no-guardian, no-sleep requirements.
- Paperclip on the composite serverless stack: NOT COMPATIBLE.
- Production approval: NO, pending a genuinely compatible persistent host and free inference/runtime.
