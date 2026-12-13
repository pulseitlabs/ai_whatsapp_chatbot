# CentralFirm combined multi-server implementation — 10 December 2026

Status: tested code and worker-host templates on a draft PR; NOT deployed to live servers.

## What was actually changed

PR: https://github.com/pulseitlabs/ai_whatsapp_chatbot/pull/2

- Fixed the duplicate declaration in queue dispatch that made the control-plane module invalid.
- Hardened worker registration: HTTPS only, URL credentials rejected, endpoint normalized to origin.
- Added tests for authentication, invalid HTTP endpoints, capability de-duplication, worker inventory and capability-aware dispatch.
- Added a per-worker systemd template using separate environment files, a safe env example and a preflight script that rejects placeholder secrets.
- Added a provider-neutral worker-host runbook. Repeat the pack on each independently qualified Ubuntu host.
- Replaced the worker's process-memory duplicate cache with persistent per-task state files, atomic result replacement and fail-closed duplicate handling. Added restart-persistence, concurrent-duplicate and failed-task tests.
- Updated the systemd template to provision a private persistent state directory and point the worker at it.
- Updated CI to run control-plane tests, dry-run worker tests, syntax checks and configuration/schema checks.
- Added `infra/openclaw-gateway/` with a three-slot planned fleet inventory, a Node.js validator, and seven tests covering secure WSS, secret references, unique node identities/endpoints, and activation gates.
- Extended the existing worker CI workflow to run the OpenClaw fleet validator and its tests.

## Verification observed

GitHub Actions:
- Cloudflare control-plane checks — run 48383445123: SUCCESS.
- Remote worker reference tests — run 48383445035: SUCCESS.
- Governance document checks — run 48383444949: SUCCESS.

The Cloudflare run reports control-plane tests, dry-run worker tests, module syntax and schema/config checks as successful. The preflight script and systemd template have been committed; a CI shell-syntax check was added afterward and its result is not yet confirmed. The persistent-idempotency tests passed in GitHub Actions run 48385398676 (control-plane and dry-run worker job). The run included worker tests, syntax, preflight shell syntax and Wrangler/schema checks; governance validation passed in run 48385398756.

These results verify code/test suites only. They do not verify Cloudflare deployment, remote networking, persistent worker idempotency, production security, or 24/7 uptime.

## Executable OpenClaw fleet configuration

The new `infra/openclaw-gateway/fleet.example.json` contains three independent planned gateway slots (research, automation, content). They are placeholders, not real hosts. `validate-fleet.mjs` rejects remote plaintext WebSocket endpoints, embedded credentials, raw tokens, duplicate IDs/endpoints, and activating example hosts. GitHub Actions run 48720894551: SUCCESS — durable worker tests, planned-fleet validation and all seven fleet security-gate tests passed.

## Paperclip-native OpenClaw integration

Paperclip's current runtime includes an `openclaw_gateway` adapter for remote OpenClaw instances. A separate integration guide was added at `paperclip/integrations/multi-server-openclaw-gateway.md`. The preferred path is one Paperclip external-agent record per independently hosted OpenClaw Gateway, joined through Paperclip's governed invite and hire-approval flow. This avoids adding a redundant custom RPC layer for OpenClaw. Hermes remains optional.

## Combined topology

- Paperclip HQ: company hierarchy, task ownership and governance. Requires its own persistent host and durable state.
- Control plane: authenticated task API, D1 ledger and Queue transport (code only; not provisioned).
- Independent workers: separate Ubuntu/VM/container hosts registered with capability labels. Each executes only assigned tasks.
- OpenClaw: planned primary execution runtime on separate worker hosts, connected through Paperclip's native `openclaw_gateway` adapter; not installed or integrated yet.
- Hermes: optional later worker for a distinct workload; not needed for the first deployment.
- Android: owner monitoring/approval interface, not a server.

Worker compute does not pool into one VM. The benefit is parallel execution and workload separation. Paperclip HQ and its database remain a separate availability dependency.

## Still blocked / not done

- No live D1, Queue or Cloudflare Worker resources exist.
- No separate VPS/VM workers have been purchased, created, or registered.
- No Paperclip HQ host has passed the persistent ₹0/no-card/no-overage qualification gate.
- OpenClaw and Hermes are not installed or connected. The OpenClaw fleet inventory is still planned-only; no real gateway endpoints or secret references have been added.
- The reference worker remains dry-run. Worker-side task claims/results now persist to local disk using exclusive task claims and atomic result replacement; a crash after a claim but before completion leaves a `running` record that fails closed and needs manual recovery. This is not distributed exactly-once execution and does not authorize real side effects/customer data.
- Signed async completion, queue/ledger reconciliation, worker health monitoring, alerts, backup restore drills and security acceptance tests remain. Worker task-state durability depends on persistent host storage and verified backups.
- PR #2 remains a draft and has not been merged.

## What the Owner may need to do

No login is needed for the code/test work already completed. Before live deployment, the Owner/account holder will need to directly authorize and sign into the chosen hosting provider(s) themselves. Do not share passwords, API tokens, SSH private keys or recovery codes in chat. Stop if a card, paid trial, paid upgrade, or overage is required.

## Cross-links

- GitHub PR #2: https://github.com/pulseitlabs/ai_whatsapp_chatbot/pull/2
- GitHub worker setup: https://github.com/pulseitlabs/ai_whatsapp_chatbot/tree/centralfirm/agent-runtime-integration/infra/worker-reference
- GitHub control-plane directory: https://github.com/pulseitlabs/ai_whatsapp_chatbot/tree/centralfirm/agent-runtime-integration/infra/cloudflare-control
- Notion project brain: https://app.notion.com/p/42dabe95a2398113b73dfb02019169bc
