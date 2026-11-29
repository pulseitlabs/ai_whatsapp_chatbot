# Paperclip Firm — Target Architecture

## Core principle

Paperclip is the mandatory central headquarters and control plane from Day 1. GitHub stores versioned source, policies, configuration templates, operating standards and deployment artefacts. Notion is not the headquarters.

## Exact Owner-defined organisation

### Level 1 — Owner
The Founder/Owner retains ultimate authority, including all financial, legal and binding commitments.

### Level 2 — Chief Executive Unit (CEU): exactly six members
1. **CEO — Chief Executive Officer:** CEU leader and top operational leader; vision, direction, strategy and leadership. The CEO leads but does not decide alone.
2. **CMO — Chief Marketing Officer:** marketing strategy and execution.
3. **CTO — Chief Technology Officer:** technical needs, systems, workflows and technical setup across the ecosystem.
4. **Vice-CEO:** acts as leader when the CEO is unavailable; second-most-responsible executive.
5. **CRO — Chief Revenue and Research Officer:** revenue and research oversight; tracks business revenue and manages only the budget specifically allocated by the Owner. Initial allocation is ₹0. No percentage or formula is assumed.
6. **CMD — Chief Managing Director:** management and execution head; operations, coordination, workflows, work distribution, monitoring and efficiency.

### Level 3 — Business Supervising Unit (BSU): exactly two officers
1. **BSE — Business Sales Expert:** sales and sales growth across the businesses.
2. **BEO — Business Expanding Officer:** research and expansion opportunities; proposals for new businesses and strengthening existing businesses.

BSE and BEO jointly supervise every business. They are the exclusive communication bridge between business MDs and the CEU. They do not independently approve or finalise business proposals.

### Level 4 — Peer business units
Every business is a peer of the others under the common BSU. Each has its own personalised Managing Director (MD) and dedicated staff/team. Do not split businesses into fixed BSE/BEO branches or assume a fixed number of businesses per officer.

## Mandatory communication and approval route

Business staff → own MD → BSE/BEO (BSU) → CEU → BSU → relevant MD → business staff.

- Business staff report to their own MD.
- MDs communicate business matters upward only through BSE/BEO; no direct bypass to CEU.
- BSE/BEO receive, review, organise and forward requests, issues, demands and proposals. Forwarding or acknowledging is not approval.
- Every MD request/proposal requires CEU approval; BSE/BEO cannot independently finalise it.
- BSE/BEO's own sales or expansion proposals also require CEU approval.
- CEU approval does not authorise spending. The Owner's separate financial firewall always applies.

## Collective decisions and meeting cadence

- CEU holds two meetings every day: morning and evening.
- BSU holds one meeting every morning.
- Each business holds its own separate evening meeting with its MD and its own staff; unrelated businesses' staff are not combined.
- CEU decisions are collective after consultation among all six members. No voting or majority shortcut. Resolve disagreements through evidence and discussion; the CEO leads but cannot unilaterally approve.
- Business meetings review progress, problems, next-day goals, pending work, responsibilities and proposals/escalations through the mandatory chain.
- BSU meetings review all businesses, coordinate supervision and prepare matters for CEU; BSU does not grant final approval.

## Logical technology layers

1. **Founder interface** — mobile-friendly, authenticated Paperclip dashboard for reports, approvals, alerts and governance visibility.
2. **Parent-company control plane** — one persistent Paperclip deployment for the organisation chart, goals, tasks, approvals, audit trail and agent assignments.
3. **CEU and BSU** — implement the exact roles and authority boundaries above; do not substitute generic executive roles.
4. **Business units** — separate MD-led teams, goals, tasks and operating records for each venture.
5. **Agent runtimes** — only genuinely free resources until the Owner explicitly authorises a specific budget. Paperclip orchestrates; it does not itself provide free model inference.
6. **Integration layer** — narrowly scoped connectors and credentials stored in encrypted secrets/environment variables, never committed to Git.
7. **Data layer** — persistent database, durable file/object storage, encrypted secrets master key, backups and restore testing.
8. **Observability and governance** — health checks, task/run logs, usage/cost monitoring, alerts and auditable approval records.

## Deployment and security facts

Paperclip's documented baseline includes Node.js 24.11+ and pnpm 9.15+, with a starting server footprint around 1 vCPU / 2 GB RAM. Its normal server process is persistent; a sleeping or temporary web container is not an acceptable production host. Verify the exact release's current installation instructions before deployment.

- Default to authenticated access. Never expose an unauthenticated Paperclip instance publicly.
- For public access, require HTTPS, a valid public base URL and allowed-hostname configuration.
- Keep the application port private/loopback behind the reverse proxy.
- Store credentials only in Paperclip's encrypted secrets facility or protected server environment.
- Back up the database, uploaded files, agent/company data and secrets master key together.
- Give agents only the tools and permissions required for their roles.
- Keep the Founder financial firewall outside agent-editable configuration.
- Require Owner approval for spending, paid services, legal commitments and other reserved decisions.
- A working Paperclip server does not prove that agent inference is free; model/runtime costs must be separately verified and blocked unless authorised.

## Initial deployment topology

One persistent Linux service with durable storage and recoverable backups. Use the simplest supported single-node database/storage configuration for the chosen Paperclip release, and add external services only if they are genuinely free and explicitly approved. Future migration must preserve the same HQ identity, records, secrets and files.

## Acceptance gates

- Service survives restarts and host reboots.
- Database, files and agent/company data survive redeploys.
- A backup can be restored with the matching secrets master key.
- Dashboard is reachable from Android over a secure connection.
- Authentication is enforced; no public unauthenticated access.
- Health checks, logs and alerting work.
- No unauthorised paid provider/model/API is configured.
- A harmless test task can be assigned, executed, recorded and reviewed without paid usage.
