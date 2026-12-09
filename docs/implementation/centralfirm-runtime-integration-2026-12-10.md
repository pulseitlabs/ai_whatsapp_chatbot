# CentralFirm runtime integration — 10 December 2026

Status: implementation in review; not deployed.

## Changes in PR #2

PR: https://github.com/pulseitlabs/ai_whatsapp_chatbot/pull/2

- Added authenticated worker registration endpoint: `POST /v1/workers`.
- Added authenticated worker inventory endpoint: `GET /v1/workers`.
- Task submission accepts an optional `required_capabilities` array and persists it with the task.
- Queue dispatch selects an enabled worker only when its declared capabilities satisfy the task requirements.
- Added D1 schema support and migration `0001_task_capabilities.sql`.
- Added a GitHub Actions workflow for Cloudflare control-plane syntax/configuration checks.

## Scope and limitations

- This is a code change on a draft pull request; it is not merged or deployed.
- The new CI run has not yet been observed as passing.
- Worker health probes, durable worker-side idempotency, signed asynchronous completion callbacks, queue/ledger reconciliation, monitoring, and restore testing remain outstanding.
- The reference worker is still dry-run only.
- No Cloudflare resources, VPS hosts, Paperclip HQ, OpenClaw or Hermes runtime were provisioned or deployed.
- No billing or account settings were changed.

## Next technical steps

1. Run and inspect CI; fix any failures before merging.
2. Add tests for worker registration, capability matching and rejection of malformed registrations.
3. Implement durable idempotency and signed completion callbacks before enabling real side effects.
4. Integrate the task adapter with Paperclip, then connect OpenClaw as the first execution runtime; add Hermes only for distinct workloads.
5. Deploy only after the account holder's direct authorization and the ₹0/no-card/no-overage constraints are verified, and after a compliant persistent host is qualified.

## Cross-reference

- Notion project brain: https://app.notion.com/p/42dabe95a2398113b73dfb02019169bc
- PR #2: https://github.com/pulseitlabs/ai_whatsapp_chatbot/pull/2
