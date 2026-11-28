# Target Architecture

## Core principle

Paperclip is the mandatory central headquarters and control plane from the beginning. It is not replaced by Notion, a workflow builder, or a collection of disconnected agents. GitHub stores versioned source, configuration templates, operating policies and deployment artefacts.

## Logical layers

1. **Founder interface** — mobile-friendly authenticated Paperclip dashboard; reports, approvals, alerts and governance visibility.
2. **Parent-company control plane** — one persistent Paperclip deployment; organisation chart, goals, tasks, approvals, audit trail and agent assignments.
3. **Central executive team** — CEO plus strategy/research, technology, operations, growth, people/workforce, risk/quality and finance-monitoring roles.
4. **Business units** — each venture has its own manager, goals, tasks and team. Shared specialists may be delegated across units.
5. **Agent runtimes** — only approved, genuinely free runtimes/models in the zero-spend phase. Paperclip orchestrates; it does not itself provide model inference.
6. **Integration layer** — narrowly scoped connectors and service credentials, stored as encrypted secrets/environment variables, never committed to Git.
7. **Data layer** — persistent PostgreSQL, durable file/object storage, encrypted secret master key, backups and restore testing.
8. **Observability and governance** — health checks, task/run logs, usage/cost monitoring, alerting and immutable records of approvals.

## Paperclip facts that affect the design

The official Paperclip project currently documents Node.js 24.11+, pnpm 9.15+, an embedded PostgreSQL/local-storage default for a single instance, and external PostgreSQL/object storage options for deployments. Its normal server process is persistent; a temporary or sleeping web container is not an acceptable production host. Agents wake for assigned work and follow-up messages; optional heartbeats/routines are scheduled, not proof that an agent thinks continuously.

Paperclip's own installation guide warns that agent model/provider usage can incur charges. Therefore a working Paperclip server alone does not mean agents can run at ₹0. The model/runtime must separately be verified as free and authorised.

## Security boundaries

- Default to private network access; never expose an unauthenticated Paperclip instance to the public internet.
- Use authenticated mode and HTTPS before public access.
- Store provider credentials only in Paperclip's encrypted secrets facility or server environment.
- Back up the database, uploaded files, and secrets master key together.
- Give each agent only the tools and permissions required for its role.
- Keep the Founder financial firewall outside agent-editable configuration; agents cannot modify it.
- Require human approval for spending, legal commitments, regulated actions and irreversible external actions.

## Initial deployment topology

Single persistent Linux service (minimum documented starting point: 1 vCPU / 2 GB RAM) running Paperclip, with persistent disk and backups. Prefer embedded PostgreSQL for a single-node initial deployment if the deployment guide supports the chosen release; move to managed PostgreSQL/object storage only when justified and explicitly free/approved. Keep Paperclip's identity and data; future infrastructure migration must preserve the same HQ, not replace it.

## Acceptance gates

- The instance survives service restarts and host reboots.
- Database and files survive redeploys.
- A backup can be restored and the secret master key is recoverable.
- Dashboard is reachable from Android over a secure connection.
- Authentication is enforced; no public unauthenticated access.
- Health checks, logs and alerting work.
- Agent runtime is verified free with hard spend prevention.
- A test task can be assigned, executed, recorded and reviewed without paid usage.
