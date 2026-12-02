# Paperclip Distributed Runner Pool — Deployment Blueprint v1

Date: 2026-12-02
Status: BLUEPRINT COMMITTED; NOT PROVISIONED OR LIVE.

## Design decision

Keep exactly one authoritative Paperclip control plane. Do not attempt to shard Paperclip's application process or pretend separate free plans add together into one VM.

Distribute agent execution instead. Paperclip's documented adapter model supports HTTP/webhook agents whose runtime is hosted elsewhere. Its documentation also describes moving runners to separate machines when local heartbeats contend with the API. This is the supported architectural seam for a multi-provider design.

## Logical topology

```
Owner (Android browser)
        |
        | HTTPS + authentication
        v
Paperclip HQ (one persistent host; single source of truth)
        |             |
        |             +---- Durable PostgreSQL / persistent Paperclip home
        |
        +---- HTTPS authenticated task dispatch
                    |
          +---------+----------+
          |                    |
          v                    v
   Remote Worker A       Remote Worker B
   (provider/account A)  (provider/account B)
          |                    |
          +---------+----------+
                    |
             Business APIs / queues
                    |
          Separate business services
          (frontend, API, DB, storage)
```

The workers are independent execution nodes. They do not pool RAM/CPU into Paperclip HQ. A task is assigned to one worker and its result is returned to Paperclip over an authenticated endpoint.

## Placement

### HQ host — mandatory single persistent host
Runs:
- Paperclip web/API/control plane.
- Company/agent/task state.
- Agent governance, approvals, budgets, audit records.
- Persistent Paperclip home and its configured database.

Minimum starting reference from Paperclip's installation guide: 1 vCPU and 2 GB RAM. Production durability additionally requires persistent storage, backups, secure access and verified recovery. A free-tier collection of databases and functions is not a substitute for this host.

### Remote worker nodes — horizontally extensible
Each worker runs:
- A small HTTPS task receiver / adapter endpoint.
- One or more bounded agent execution jobs, only when dispatched.
- Authentication verification, input validation, task timeout and result reporting.
- No authoritative copy of Paperclip company state.

Workers can be placed on separate providers, but only after their current quotas, sleep/idle policy, age eligibility, data retention, network access and terms are verified. Stateless workers are preferred so a lost worker can be replaced without losing company state.

### Business service layer
Separate from HQ and worker nodes:
- Static storefronts/frontends.
- Business-specific APIs.
- Databases and object storage.
- Durable queues and scheduled triggers where suitable.

Business services remain independently deployable. No customer-critical synchronous flow should depend on an offline batch agent unless the product explicitly promises delayed service.

## Dispatch contract (provider-neutral)

Every task envelope must include:
- `task_id` — globally unique idempotency key.
- `company_id` and `business_id`.
- `agent_id` and permitted capability set.
- `issued_at`, `expires_at`, and timeout.
- Minimal task payload or a short-lived reference to it.
- A signed/authenticated callback route.

Worker behaviour:
1. Authenticate the dispatch; reject unknown or expired tasks.
2. Check task and agent permissions; never trust a business-supplied role claim.
3. Claim the idempotency key before doing work.
4. Execute within CPU, memory, wall-clock and outbound-network limits.
5. Return structured status/result and bounded logs.
6. Retry only under explicit policy; duplicate dispatch must not duplicate side effects.
7. Never perform financial, legal, account-creation, or irreversible external actions without the applicable approval gate.

## Failure behaviour

- HQ unavailable: workers stop accepting new tasks; no independent worker may invent company policy or make approval decisions.
- Worker unavailable: task remains queued at the durable source; dispatch may retry to another eligible worker.
- Queue unavailable: reject or safely persist at the business API; never silently drop.
- Model unavailable or paid quota reached: mark blocked and escalate; never switch to an unapproved paid model.
- Provider quota exhausted: worker enters safe offline state; no paid overage.
- Worker lost: recreate from version-controlled source; no business state should exist only on the worker.

## Security baseline

- HTTPS for all remote dispatch and callbacks.
- Per-worker unique credentials, stored in provider secret stores.
- Rotate/revoke credentials independently.
- Verify signatures or strong bearer credentials; enforce timestamp and replay protection.
- No secrets in GitHub, logs, task payloads, or public storage.
- Least-privilege worker identities; no shared Owner credentials.
- Allowlist callback paths and restrict outbound access where provider supports it.
- Synthetic data only until security and restore tests pass.

## Current provider inventory from prior research

These are leads and previously reviewed options, not provisioned nodes:

| Provider / service | Potential role | Existing finding | Current decision |
|---|---|---|---|
| GratisVPS | HQ or worker VM | Advertised 2 vCPU / 2 GB / 40 GB; contradictory minor terms, beta/no-HA/no-backup/termination risk | Rejected |
| Vyce Cloud | Small worker VM | Advertised 1 core / 2 GB / 6 GB, IPv6; age, India, renewal details unresolved | Unverified; not approved |
| Xetropic student VPS | Worker VM | 1 vCPU / 2 GB / 30 GB; not 2 vCPU; reliability/terms not fully verified | Not approved |
| Enzonic Cloud | HQ or worker VM | Advertised 2 GB and 200% CPU; self-hosted home nodes can lose power/connectivity and inactive allocation can be reclaimed | Research only; not production-approved |
| EUserv | Worker VM | 1 vCPU / 1 GB / 10 GB HDD, IPv6-only, monthly renewal | Rejected for HQ |
| VPSFree.io | Worker VM | 192 MB RAM, 10-day renewal/sponsor step | Rejected |
| Vertos | Worker VM | 1 vCPU / 256 MB RAM / 4 GB; recurring credits | Rejected |
| Cloudflare Workers / D1 / R2 / Queues / Cron | Business edge/API and bounded event jobs | Serverless primitives, not Linux VPS; free limits and quota exhaustion apply | Candidate support layer only |
| Neon / Supabase free DB | Supporting DB | Scale-to-zero/pausing/limited storage or quotas; not an always-on HQ database guarantee | Optional prototype only |
| Render free | Demo web service | Sleeps/restarts; no persistent disk; free Postgres expires after 30 days | Demo only |
| GitHub Actions | CI and tests | Not a permanent server or general-purpose always-on worker | CI only |

The table is a carry-forward of prior project research. Every candidate must be rechecked against current official terms before any signup or workload placement.

## Why the complete structure is not yet ready to deploy

Two mandatory prerequisites remain unfulfilled:
1. No verified, persistent, eligible HQ host has been allocated with authorised SSH/deployment access.
2. No remote worker provider has been provisioned and tested for the required runtime, outbound connectivity, persistent credentials, and safe quotas.

The Owner has not supplied provider credentials or authorised any account action. No accounts or services are created by this blueprint. Do not label the structure live, deployed, 24/7, or production-ready.

## Deployment order

1. Provision and qualify HQ host; pass Paperclip's health, persistence, reboot, HTTPS, backup and restore gates.
2. Build the reference HTTP worker locally/mock-tested; verify authentication, idempotency, timeout, result callback and permission boundaries.
3. Qualify one free worker provider and deploy a synthetic worker.
4. Connect one test agent through Paperclip's HTTP adapter.
5. Run failure, duplicate-task, quota-exhaustion, worker-loss and credential-revocation tests.
6. Add further workers only after the first node passes.
7. Add independent demo business services and connect them through scoped APIs.
8. Production/customer launch remains a separate Owner approval after legal, age, financial and operational checks.

## Official Paperclip references

- Deployment architecture and runner placement: https://docs.paperclip.ing/how-to/deploy-to-vps-or-fly/
- HTTP/remote agent adapter: https://docs.paperclip.ing/guides/org/agent-adapters/
- Installation requirements: https://docs.paperclip.ing/guides/getting-started/installation/
- Docker persistence: https://docs.paperclip.ing/reference/deploy/docker/
