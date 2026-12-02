# Distributed Free Business Platform — Architecture v1

Date: 2026-12-02
Status: DESIGN ONLY — no provider accounts, services, workloads, or deployments have been created.

## Objective

Build a zero-cost, multi-provider architecture in which one Paperclip deployment remains the mandatory central headquarters and control plane, while independently deployable business products and supporting services run on suitable free tiers.

The goal is to reduce dependence on one large VPS without pretending that separate serverless services combine into one larger Linux machine.

## Non-negotiable principles

1. Paperclip remains the central HQ. A collection of Workers, databases, static hosts, or queues is not a substitute for Paperclip.
2. Business products should be independently deployable and should remain customer-accessible when AI agents are off duty, wherever the product design permits.
3. Agents are scheduled or event-triggered according to business needs; do not impose a universal 12-hour shift if it harms response times or revenue.
4. Use genuinely free resources only until the Owner explicitly authorises a specific paid service and spending limit.
5. No payment card, auto-renewal, hidden trial conversion, or paid overage may be enabled. Where a provider cannot guarantee a hard stop at the free limit, do not place production workloads there.
6. No provider is assumed reliable merely because it advertises a free tier. Verify age/eligibility, terms, persistence, quotas, regional availability, backups, and deletion policy.
7. Never put credentials, API keys, SSH private keys, recovery codes, or customer secrets in Git.
8. No legal, financial, regulated, or binding action may be taken autonomously without the required Owner approval and compliance checks.
9. Every workload must have an owner, data classification, quota, health check, backup/export path, and documented migration route.
10. Build → test → verify each component before connecting it to production.

## Logical architecture

### A. Central headquarters

- One persistent, authenticated Paperclip deployment.
- Owns organisation chart, CEU/BSU governance, business registry, goals, task assignment, approvals, audit trail, and agent coordination.
- Requires a compatible persistent runtime and durable database/storage.
- Must not be split across unrelated serverless providers in a way that breaks Paperclip's supported deployment model.
- Current status: NOT DEPLOYED; persistent free host remains the blocking dependency.

### B. Business product layer

Each business is an independently deployable product or service. Examples include SaaS, e-commerce/dropshipping storefronts, automation products, digital services, creative studios, and other lawful online businesses.

A business may use several services:
- Static frontend / storefront.
- API or serverless endpoints.
- Database.
- Object/file storage.
- Queue and scheduled tasks.
- Payment provider only after Owner approval and legal/age/platform eligibility checks.
- Analytics, logging, and monitoring.

The business must not depend on an AI agent being continuously active merely to serve its ordinary website or previously published content.

### C. Agent execution layer

- Agents are orchestrated by Paperclip and run only on authorised, compatible compute/model services.
- Use event-triggered or scheduled execution for research, reporting, content preparation, coding, and batch operations.
- Keep customer-facing critical responses on a separately designed reliable path; queue work only where delayed handling is acceptable.
- Enforce per-agent permissions and business-level isolation.
- Model/API usage must be free and verified, or blocked until explicitly funded by the Owner.
- Do not assume free web-hosting compute includes free AI inference.

### D. Shared platform services

Potential service categories (provider selection is a separate verification task):
- Edge/API functions.
- Durable relational database.
- Object storage.
- Message queue.
- Scheduler/cron.
- Static hosting/CDN.
- Monitoring and alerting.
- Source control and CI.

A service may be shared only where tenant isolation, access control, quota separation, and failure blast radius are understood.

## Example request and task flow

1. A customer opens a business website served by its frontend host/CDN.
2. A normal product request is handled by that business's API and database.
3. If AI work is needed, the API records a task durably and returns an appropriate response.
4. A queue or scheduler signals the authorised agent runtime.
5. The agent receives only the minimum scoped data and permissions needed.
6. Results are validated and written back through the business API.
7. Paperclip receives task status, business metrics, and escalation records.
8. Urgent issues follow a separately defined alert/escalation route; they must not wait silently for the next batch window.

## Failure isolation and recovery

- Do not make one shared database the unbounded dependency for every business.
- Separate business data logically or physically according to risk and provider limits.
- Use idempotency keys, bounded retries, dead-letter handling, and duplicate-event protection.
- Queue outages must not silently discard customer work.
- Define behaviour for provider outage, quota exhaustion, database unavailability, and model unavailability.
- Keep encrypted exports and test restoration; a provider's own backup claim is not the only recovery plan.
- Avoid synchronous cross-provider transactions. Use durable events and reconciliation.
- No automatic failover claim until it has been implemented and tested.
- A free-tier quota limit must cause a safe degraded mode or stop, never an unexpected bill.

## Deployment tiers

### Tier 0 — preparation (allowed now)
- Governance, architecture, schemas, scripts, tests, provider evaluation, local/mock testing.
- No production customer data and no paid resources.

### Tier 1 — verified free prototype
- Deploy one harmless demo business service on verified free components.
- Use synthetic test data.
- Test quota exhaustion, restart/redeploy, export/restore, authentication, and provider outage behaviour.
- Keep Paperclip HQ deployment gate closed until a compatible persistent host is approved.

### Tier 2 — Paperclip-connected pilot
- Requires a verified persistent Paperclip host, secure access, durable storage, backup/restore test, and verified free agent runtime.
- Connect only one low-risk demo business first.
- Require Owner review before any public customer launch or binding commercial activity.

### Tier 3 — multi-business operation
- Expand only after measured reliability, isolation, monitoring, and recovery tests pass.
- Each new business gets a cost/quota budget, data policy, permissions, operational owner, and rollback plan.

## Acceptance criteria before production

- Paperclip is deployed on a supported persistent host and survives reboot.
- Authenticated HTTPS dashboard works from Android.
- Database, files, agent/company state, and secrets key are recoverable together.
- Each business can deploy independently without exposing other businesses' data.
- API, database, queue, scheduler, storage, and agent runtime have health and quota checks.
- Customer-critical workflows have explicit response-time and escalation targets.
- Free-tier limits and no-billing controls are verified from official terms.
- Synthetic outage and restore drills pass.
- No paid model/API/hosting/payment commitment is active without explicit Owner authorisation.

## Current blockers and next engineering tasks

1. Find and verify a compatible persistent Paperclip host under the Owner's no-cost and eligibility constraints.
2. Select one minimal serverless provider stack for a synthetic demo business; verify every current free quota and billing safeguard from official documentation.
3. Define a provider-neutral business service contract (API, database, queue, object storage, health, backup/export).
4. Build a small synthetic demo service and automated tests before connecting Paperclip.
5. Verify an actually free, permitted agent/model runtime separately; hosting free does not imply inference free.

## Explicit non-goals

- Combining multiple providers into one virtual machine or shared RAM/CPU pool.
- Claiming 24/7 availability from services that sleep, pause, or have no SLA.
- Running every agent continuously.
- Launching real businesses, accepting payments, or making legal/financial commitments without the necessary Owner approvals and compliance checks.
- Claiming Paperclip is deployed before the host and acceptance tests exist.
