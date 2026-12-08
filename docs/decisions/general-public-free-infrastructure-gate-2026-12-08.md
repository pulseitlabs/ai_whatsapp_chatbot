# General-Public Free Infrastructure Gate — 8 December 2026

Owner decision: exclude all student-only, education-only, GitHub Student Pack, school-ID and student-verification offers from infrastructure selection. Only offers open to ordinary members of the public may be considered. No signup, payment method, paid conversion, or account creation is authorised by this research.

## Decision summary

**No general-public free host reviewed in this pass qualifies as the always-on Paperclip HQ or a dependable long-running worker VM.** The combined architecture must therefore remain modular and must not pretend that serverless quotas are pooled VPS compute.

## Provider qualification

| Provider/service | General-public free offer | Critical limitations from official docs | Decision |
|---|---|---|---|
| Cloudflare Workers Free | Yes | 100,000 requests/day, 10 ms CPU per invocation, 128 MB memory. Not a Linux VM; no long-running agent process. | Keep for edge API/auth/routing only |
| Cloudflare Queues Free | Yes | Free quota/retention constraints; queue is delivery transport, not durable system of record. | Keep for bounded task handoff only |
| Deno Deploy Free | Yes | 512 MB max memory; initial public beta has no uptime guarantee. Not a general Linux VM. | Experiments/light stateless endpoints only |
| Render Free Web Service | Yes | Sleeps after 15 min without inbound traffic; ephemeral filesystem; no persistent disk or SSH; free Postgres expires after 30 days; service may restart. | Reject for HQ/worker |
| Koyeb Free Instance | Yes | 512 MB RAM, 0.1 vCPU, 2 GB SSD; not worker services; no volumes; scales to zero after 1 hour. | Reject for HQ/worker |
| Northflank Sandbox | Yes | Official docs explicitly require a valid payment method before creating resources; up to $20/month resources, not intended for production. | Reject under no-card/no-billing rule |
| Supabase Free | Yes | 500 MB DB; pauses after 1 week of low activity; no automatic backups/PITR on Free. | Optional pilot DB only, not sole durable database |
| Neon Free | Yes | Free serverless Postgres; usage/compute limits and scale-to-zero; not a compute host. | Optional pilot DB only after quota/backup check |

## Source links (official)

- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Queues limits: https://developers.cloudflare.com/queues/platform/limits/
- Deno Deploy pricing: https://deno.com/deploy/pricing
- Deno Deploy limits and beta uptime notice: https://docs.deno.com/deploy/pricing_and_limits/
- Render free services: https://render.com/docs/free
- Koyeb free instance limits: https://www.koyeb.com/docs/reference/instances
- Northflank pricing: https://northflank.com/pricing
- Northflank payment-method requirement: https://northflank.com/docs/v1/application/billing/pricing-on-northflank
- Supabase free pricing: https://supabase.com/pricing
- Supabase pausing: https://supabase.com/docs/guides/platform/free-project-pausing
- Neon pricing: https://neon.com/pricing

## Combined architecture that remains technically valid

1. Edge tier: Cloudflare Workers Free handles request validation, authentication, routing and small callbacks.
2. Queue tier: Cloudflare Queues Free transports bounded jobs. A durable task ledger must live in a database; queue messages alone are not the source of truth.
3. Database tier: a free Postgres option can be used only for a noncritical pilot after checking current limits, backup/export and pause behaviour. Never put the only copy of state in a free paused database.
4. Compute tier: a general-purpose always-on free Linux VM remains unqualified. Deno/Workers are not substitutes for Paperclip or long-running CrewAI agents.
5. HQ tier: Paperclip requires a persistent host and durable Paperclip home/storage. No candidate from this pass meets that production gate.

## Hard rules for further provider research

- Exclude student-only and school-proof offers.
- Reject free tiers requiring a payment card/payment method.
- Reject trials, credits, coupons, temporary promotional grants and automatic paid conversion.
- Reject sleeping, ephemeral-only or reclaimable instances for HQ.
- Verify age eligibility without bypassing checks.
- Require clear data retention, termination, support, persistent storage and recovery terms.
- Never deploy customer data until restore and security tests pass.

## Actual state

Research and decision record only. No services have been created or deployed. Current cluster status: NOT OPERATIONAL. HQ host selection: BLOCKED. Worker VM selection: BLOCKED. Edge/queue candidates: documented, not deployed.
