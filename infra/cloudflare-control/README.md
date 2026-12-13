# CentralFirm multi-server control plane

Status: code scaffold in review; NOT deployed or live.

## Combined topology

```text
                         Owner / Android monitor
                                  |
                           HTTPS / approvals
                                  |
                     Paperclip HQ (company brain)
                CEO / CEU / BSU / business task board
                                  |
                         Paperclip task adapter
                                  |
                  CentralFirm task control interface
                                  |
                   +--------------+---------------+
                   |                              |
             Durable task ledger             Task queue
                   |                              |
                   +--------------+---------------+
                                  |
                     capability-aware dispatcher
                       /           |          \
                      /            |           \
             Worker Server A  Worker Server B  Worker Server C
             OpenClaw jobs    browser jobs     code/data jobs
             separate host    separate host    separate host

       Optional Hermes worker: add only for a distinct, justified workload.
       Backups: encrypted, off-host copies of HQ state and task data.
```

Each worker is an independent machine. CPU/RAM are not pooled. Paperclip HQ and its durable database/storage remain separate from worker compute.

## Paperclip-native OpenClaw path

For OpenClaw compute nodes, prefer Paperclip's native `openclaw_gateway` external-agent adapter rather than wrapping the gateway in another custom RPC protocol. See `paperclip/integrations/multi-server-openclaw-gateway.md` for the multi-host onboarding and approval flow.

## Current code

- `wrangler.toml`: Cloudflare Worker, D1 and Queue bindings.
- `schema.sql`: worker registry and durable task ledger.
- `src/index.mjs`: authenticated task API, worker registration/inventory, HMAC-signed HTTPS dispatch and capability matching.
- `src/index.test.mjs`: registration, auth, HTTPS validation and capability-aware dispatch tests.
- `migrations/0001_task_capabilities.sql`: additive D1 migration.
- `../worker-reference/`: dry-run HTTP worker with filesystem-persisted task claims/results, restart/concurrency tests and per-host setup notes.
- `../systemd/centralfirm-worker@.service.template`: systemd worker instance template with per-worker env files.
- `../scripts/worker-preflight.sh`: Node/runtime and secret-file preflight.

## Worker capability labels

Use explicit labels such as `browser`, `node`, `python`, `openclaw`, `hermes`, `research`, or `media`. Register a worker only after its endpoint is independently provisioned, secured, health-checked and assigned a unique secret.

## API

- `POST /v1/workers` — authenticated registration with `worker_id`, HTTPS `endpoint`, and `capabilities`.
- `GET /v1/workers` — authenticated worker inventory.
- `POST /v1/tasks` — authenticated task submission with idempotency key and optional `required_capabilities`.
- `GET /v1/tasks/<task-uuid>` — authenticated task status.

## Verification

```sh
node --test infra/cloudflare-control/src/index.test.mjs
node --test infra/worker-reference/server.test.mjs
node --check infra/cloudflare-control/src/index.mjs
bash -n infra/scripts/worker-preflight.sh
```

GitHub Actions runs the control-plane tests, dry-run worker tests, syntax checks and configuration checks.

## Production blockers

- No qualifying always-on ₹0 general-public host is approved for Paperclip HQ or worker VMs.
- No Cloudflare D1, Queue or Worker resources have been provisioned.
- No independent worker servers are registered.
- Paperclip task adapter and OpenClaw worker process are not yet connected.
- Hermes is optional and not installed.
- Durable worker-side idempotency, signed asynchronous completion, queue/ledger reconciliation, worker health probes, alerting, quota controls, backup restore drills and security acceptance tests remain before production.
- The reference worker is dry-run only. Worker task state persists locally; interrupted `running` records fail closed and require manual recovery. This is not distributed exactly-once execution. Never send customer data or enable real external side effects through this scaffold.

No card, paid conversion, overage, or paid trial is permitted. Do not create accounts or deploy resources until account eligibility, account-holder direct authorization and ₹0 conditions are verified.
