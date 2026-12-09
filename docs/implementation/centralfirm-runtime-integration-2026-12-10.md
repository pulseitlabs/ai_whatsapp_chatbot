# CentralFirm combined multi-server implementation — 10 December 2026

Status: tested code on draft PR; NOT deployed to live servers.

## What was actually changed

PR: https://github.com/pulseitlabs/ai_whatsapp_chatbot/pull/2

- Fixed a duplicate `const worker` declaration in queue dispatch that made the control-plane module invalid.
- Worker registration now validates and normalizes HTTPS origins; credentials in worker URLs are rejected.
- Added `infra/cloudflare-control/src/index.test.mjs`: authentication, invalid HTTP endpoint rejection, capability de-duplication, worker inventory and capability-aware queue routing.
- Updated the Cloudflare CI workflow to run control-plane tests, dry-run worker tests, syntax checks and configuration/schema checks.
- Rewrote the control-plane README with the combined Paperclip + task-routing + independent-worker topology and the real deployment blockers.

## Verification observed

GitHub Actions:
- Cloudflare control-plane checks — run 48382977409: SUCCESS.
- Cloudflare control-plane checks — run 48382987902: SUCCESS.
- Both runs report the control-plane tests, dry-run worker tests, syntax check and config/schema checks as completed successfully.

This verifies the committed code/test suite only. It does not verify Cloudflare deployment, remote networking, persistent worker idempotency, production security, or 24/7 uptime.

## Combined topology

- Paperclip HQ: company hierarchy, task ownership and governance. Needs its own persistent host and durable state.
- Control plane: authenticated task API, D1 ledger and Queue transport (currently Cloudflare code only; not provisioned).
- Independent workers: separate Ubuntu/VM/container hosts registered with capability labels; each executes only assigned tasks.
- OpenClaw: planned primary execution runtime on a worker; not integrated or installed yet.
- Hermes: optional later worker for a distinct workload; not required for the first deployment.
- Android: owner monitoring/approval interface, not a server.

Worker compute does not pool into one VM. The benefit is parallel execution and workload separation. Paperclip HQ and its database remain a separate availability dependency.

## Still blocked / not done

- No live D1, Queue or Cloudflare Worker resources exist.
- No separate VPS/VM workers have been purchased, created, or registered.
- No Paperclip HQ host has passed the persistent ₹0/no-card/no-overage qualification gate.
- OpenClaw and Hermes are not installed or connected.
- The reference worker is dry-run and has in-memory deduplication only; no real side effects/customer data.
- Durable idempotency, signed async completion, queue/ledger reconciliation, worker health monitoring, alerts, backup restore drills and security acceptance tests remain.
- PR #2 remains a draft and has not been merged.

## What the Owner may need to do

No login is needed for the code/test work already completed. Before live deployment, the Owner/account holder will need to directly authorize any account provisioning and sign into the chosen hosting provider(s) themselves. Do not share passwords, API tokens, SSH private keys or recovery codes in chat. Stop if a card, paid trial, paid upgrade, or overage is required.

## Cross-links

- GitHub PR #2: https://github.com/pulseitlabs/ai_whatsapp_chatbot/pull/2
- GitHub control-plane directory: https://github.com/pulseitlabs/ai_whatsapp_chatbot/tree/centralfirm/agent-runtime-integration/infra/cloudflare-control
- Notion project brain: https://app.notion.com/p/42dabe95a2398113b73dfb02019169bc
