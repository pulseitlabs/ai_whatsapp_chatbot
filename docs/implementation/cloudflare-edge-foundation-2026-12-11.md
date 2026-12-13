# Cloudflare edge foundation — 11 December 2026

Status: partial live infrastructure provisioned; control Worker not deployed.

## Live resources created in the connected Cloudflare account

- D1 database: `centralfirm-control`
  - ID: `0f013b2f-f44a-46a7-a246-ad99fb71303e`
  - Primary location: APAC
  - Verified tables: `tasks`, `workers`
  - Verified indexes: `tasks_status_created`, `workers_enabled` plus SQLite auto-indexes.
- Queue: `centralfirm-tasks`
  - ID: `1e4e1b433e434886b0d79a915d264ad9`
  - Retention: 24 hours (Free-plan compatible).
- Dead-letter queue: `centralfirm-tasks-dlq`
  - ID: `0b4d866c20754df688f4adff9a4cf00f`
  - Retention: 24 hours (Free-plan compatible).

These were created through the authenticated Cloudflare connection and then read back from the account. No billing settings, subscriptions, payment methods, or paid plans were changed.

## Not yet live

- Cloudflare Worker `centralfirm-control-plane`: not deployed.
- Queue consumer: not attached.
- Worker API secret: not created.
- No remote compute host or OpenClaw Gateway is connected.
- Paperclip HQ remains undeployed.

A Worker deployment attempt was blocked by the execution safety layer. No claim is made that the API is operational. The D1 ledger and queues are provisioned, but are currently idle resources.

## Free-tier boundaries

Cloudflare's current official documentation says the Workers Free plan is the default and includes 100,000 Worker requests/day and 10 ms CPU per invocation. D1 Free includes 5 GB storage, 5 million rows read/day and 100,000 rows written/day. Queues Free includes 10,000 operations/day and 24-hour message retention. These are bounded serverless services, not Linux VMs and not hosts capable of running a persistent OpenClaw Gateway.

- Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- D1 pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Queues pricing: https://developers.cloudflare.com/queues/platform/pricing/

## Next execution steps

1. Deploy `infra/cloudflare-control/src/index.mjs` as `centralfirm-control-plane` with the D1 and producer Queue bindings.
2. Attach the Worker consumer to `centralfirm-tasks` with `centralfirm-tasks-dlq` as the dead-letter queue.
3. Store the API token as a Cloudflare Worker secret, never in GitHub or Notion.
4. Verify the public health endpoint, authenticated worker registration, task enqueue, consumer execution, and persisted task status.
5. Separately qualify and connect real persistent compute hosts for OpenClaw Gateways; Cloudflare Workers do not replace those hosts.

## Financial guardrail

The account's billing-read scope is not available to this connection, so its current subscription status could not be independently inspected. The resources above are within the documented Free-plan allowances; do not enable Workers Paid, paid overages, or any billing change. If the account is not on the Free plan, pause before further deployment and have the account holder verify the plan and zero-spend configuration.

