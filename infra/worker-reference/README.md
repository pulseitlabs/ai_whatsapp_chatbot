# Reference Remote Worker (Dry Run)

This is a provider-neutral HTTP worker scaffold for the Paperclip distributed-runner design.

## Current behaviour

- `GET /health` returns a simple health response.
- `POST /tasks` accepts a bounded JSON task envelope.
- Requests are authenticated with HMAC-SHA256 over `timestamp + "." + raw_body`.
- Timestamps outside a five-minute window, invalid signatures, expired tasks and malformed envelopes are rejected.
- Duplicate task IDs are deduplicated within the process lifetime.
- The default handler is dry-run only. It does not call an AI model, access customer data, or perform external side effects.

## Run locally

Requires Node.js 24+.

```sh
export WORKER_SHARED_SECRET="$(openssl rand -hex 32)"
node infra/worker-reference/server.mjs
node --test infra/worker-reference/server.test.mjs
```

## Production blockers — do not deploy as a live agent yet

This scaffold is intentionally not production-ready:
1. Idempotency is in memory and is lost on restart; replace with a durable store before live dispatch.
2. TLS must be terminated by a trusted HTTPS front door.
3. Add per-agent capability allowlists, task-size/rate limits, structured audit logs and outbound-network restrictions.
4. Implement a real authenticated callback to Paperclip and verify its response.
5. Add a real execution adapter only after the provider, model access, permissions and budget are approved.
6. Store secrets only in the provider's secret manager; never commit them to Git.
7. Run security, restart, replay, duplicate-delivery, quota and provider-loss tests before connecting a live agent.

Never change the dry-run default to real execution merely to make the health check appear successful.
