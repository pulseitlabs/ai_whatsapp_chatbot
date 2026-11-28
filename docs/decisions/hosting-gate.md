# Hosting Decision Gate

**Decision: no production host selected yet.**

A provider is approved only after every critical condition is evidenced by current official documentation and, where possible, a successful deployment test.

## Mandatory criteria

- ₹0 recurring cost, not merely temporary trial credit.
- No credit-card/payment-method verification.
- Always-on persistent server process; no sleep/scale-to-zero that interrupts Paperclip or agent dispatch.
- Persistent disk/database and durable file storage.
- At least the Paperclip-documented starting footprint (1 vCPU / 2 GB RAM) or a demonstrated equivalent architecture.
- Clear quotas, expiry, renewal and acceptable-use terms.
- Backup/export and migration path.
- Secure inbound access and background service capability.

## Rejected / not production-approved patterns

- Free web services that sleep after inactivity or remove persistent disks.
- Notebook/Codespaces sessions that stop when the session expires or idles.
- Temporary credits or time-limited trials presented as permanent free hosting.
- Serverless functions alone as a substitute for Paperclip's persistent Node.js server.
- Any provider requiring a card or guardian assistance.
- Any offer whose current terms or reliability cannot be verified.

## Architecture fallback to investigate

A split design may use always-available event-driven free services for queues, notifications or scheduled triggers, but Paperclip itself must remain the central HQ and its persistent state must remain durable. A serverless edge worker is not, by itself, a continuously running Paperclip server. This fallback is not approved until the complete Paperclip integration, data persistence, costs and operational limits are proven.

## Current outcome

No provider has yet been proven to satisfy all criteria simultaneously. Do not deploy production workloads to an unverified host merely to show progress. Continue comparing official terms and build deployment artefacts independently.


## Candidate review update — 28 November 2026

A detailed current review is recorded in `docs/decisions/free-hosting-candidate-review.md`. Enzonic Cloud advertises a no-card 2 GB / 2-vCPU / ~10 GB free server, but its own infrastructure disclosure includes self-hosted home nodes, possible power/internet outages, and inactivity deallocation. It is a candidate for due diligence, not an approved production host. GratisVPS is one-year-only; Vertos and VPSFree are under-sized or require recurring earned renewals. Oracle is incompatible with the no-card rule.

**Gate remains CLOSED** until a persistent host passes all requirements and a real deployment/restart/backup-restore test succeeds.
