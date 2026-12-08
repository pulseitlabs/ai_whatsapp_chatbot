# CentralFirm multi-server control plane

Status: code scaffold committed; NOT deployed or live.

## Topology

```text
Owner / internal caller
       | HTTPS + API bearer token
       v
Cloudflare Worker control plane
       |             |
       v             v
     D1 ledger    Cloudflare Queue
                       |
             least-recently-assigned routing
                       |
              +--------+--------+
              v                 v
          Worker A           Worker B
          separate VM        separate VM

Paperclip HQ + durable home/database + off-host backups remain a separate persistent-host requirement.
```

Each VM remains independent; CPU/RAM are not pooled. Queue is transport, D1 is the task ledger.

## Files

- `wrangler.toml`: Cloudflare Worker, D1 and Queue bindings.
- `schema.sql`: worker registry and durable task ledger.
- `src/index.mjs`: authenticated task submission/status API and signed queue dispatch.

## Provisioning steps

1. Confirm the Cloudflare account is permitted under current age/terms and remains on the Free plan. No card, paid trial, paid conversion or overage is allowed.
2. Create D1 database `centralfirm-control`, Queue `centralfirm-tasks`, and dead-letter Queue `centralfirm-tasks-dlq`.
3. Replace the placeholder `database_id` in `wrangler.toml`; apply `schema.sql` to D1.
4. Set `CONTROL_API_TOKEN` and `WORKER_SECRETS_JSON` as Worker secrets. The latter is a JSON map of worker IDs to independent random secrets (32+ characters). Never commit secrets.
5. Deploy the Worker; verify `GET /health` and authenticated API behavior.
6. Register only separately qualified HTTPS worker endpoints in D1. Each worker must be a distinct provisioned host with secure service setup.

## API

Submit `POST /v1/tasks` with `Authorization: Bearer <token>`, `Idempotency-Key: <stable-key>`, and JSON body such as:

```json
{"business_id":"demo","agent_id":"researcher","payload":{"instruction":"synthetic task"}}
```

Read status with `GET /v1/tasks/<task-uuid>` and the same authorization header.

## Current limitations

- This is not Paperclip hosting and does not provision any VM.
- No Cloudflare account, D1 database, Queue, worker host or production secret has been created.
- D1 insert and Queue send are not one transaction; reconciliation/replay is still required.
- Routing currently chooses the least-recently-assigned enabled worker; capability matching and health-aware routing are not implemented.
- Queue delivery is at-least-once. Worker-side durable idempotency is mandatory before external side effects. The reference worker is dry-run only and uses process-memory deduplication.
- The 20-second worker request timeout is for short jobs. Long-running jobs need a durable worker-side job runner and asynchronous completion protocol.
- Add signed result callbacks, dead-letter replay, queue/D1 reconciliation, alerting, quota controls, capability routing, worker health checks and restore tests before production.
- Never send customer data through this scaffold until security and recovery acceptance tests pass.

## Worker smoke test

Run `node --test infra/worker-reference/server.test.mjs` with Node.js. The startup bug in the reference worker (undefined module-level `TOKEN`) has been removed; this change does not make the worker production-ready.
## Verification record

GitHub Actions `Remote worker reference tests` passed on 8 December 2026 (run 47997239248) after the reference-worker startup/cache and test-fixture fixes. This verifies the reference worker's current unit tests only; it does not test or certify the Cloudflare control plane, remote VPS networking, production security, durability, or a live deployment.
