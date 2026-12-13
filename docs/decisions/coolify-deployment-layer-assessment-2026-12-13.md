# Coolify Deployment Layer Assessment — 13 December 2026

Status: **APPROVED AS A DEPLOYMENT CONTROL PLANE; NOT A HOSTING PROVIDER. No deployment performed.**

## Decision

Adopt self-hosted Coolify as the preferred deployment-management layer for CentralFirm once a qualifying persistent Linux server exists.

Coolify is free and open source when self-hosted. It manages Docker applications, databases, services, deployments, domains, HTTPS, logs and health checks. It can manage multiple Linux servers over SSH. It does not supply free workload compute.

Coolify Cloud is not selected: it is a paid managed control plane, and the owner’s ₹0 rule remains active.

## What Coolify solves

- One dashboard to deploy and operate applications across separate Linux servers.
- Docker Compose, Dockerfile, Git-based and image-based deployments.
- Persistent Docker volumes on the connected hosts.
- Domain routing, HTTPS certificates, logs, health checks and deployment lifecycle management.
- A documented OpenClaw service template, including HTTPS and generated authentication settings.

## What Coolify does not solve

- It does not provide free VPS instances, CPU, RAM, disks, public IPs or uptime.
- It does not combine several small servers into one larger computer; each host retains its own resources and failure boundary.
- It does not remove the need for SSH access, server security, backups, monitoring or account-holder authorization.
- It does not provide free AI model inference or API usage.
- Coolify Cloud still requires the owner to supply workload servers and is paid.

## Resource and topology implications

Official self-hosted Coolify minimum: 2 CPU cores, 2 GB RAM and 10 GB free disk. This is the baseline for Coolify itself, not a recommended combined capacity for Paperclip, OpenClaw, databases and business workloads. A production CentralFirm host must have additional headroom.

Recommended future layout, only after hosts qualify:

1. **Management host:** self-hosted Coolify control plane; backup its database and installation secrets.
2. **Paperclip HQ host:** persistent Paperclip application and its database/storage.
3. **OpenClaw Gateway hosts:** independent gateway per host or trust boundary, each with persistent state and separate credentials.
4. **Optional workload hosts:** business apps, databases and isolated worker services as needed.

A smaller initial deployment may place Coolify and one workload on the same host for a controlled pilot, but only if resource headroom, isolation and backup/restore are demonstrated. Do not assume this is suitable for production.

Coolify connects to remote deployment servers over SSH. Each server must be independently provisioned, reachable, validated and secured. Running multiple services through one dashboard does not make them one pooled server.

## OpenClaw compatibility notes

Coolify publishes an OpenClaw service template. Its documentation says HTTPS is required, authentication settings and a gateway token are generated, and a dedicated volume persists browser sessions. At least one supported AI provider or local model endpoint must still be configured. Provider usage may incur charges; keep model access within the ₹0 rule.

OpenClaw itself remains a self-hosted gateway. Its state/workspace must live on persistent storage, and remote access must remain authenticated and securely exposed. Never publish an unauthenticated Gateway.

## Go/no-go

- Coolify self-hosted software: **GO**, once a qualifying host is available.
- Coolify Cloud: **NO-GO** under the current ₹0 policy.
- Using Coolify as free VPS/hosting: **NO-GO**; it is not a hosting provider.
- Deploying CentralFirm today: **BLOCKED** because no eligible persistent Linux host is connected.
- Paperclip/OpenClaw deployment: **NOT DONE**. No live service is claimed.

## Next execution sequence

1. Continue qualifying persistent compute hosts against the existing no-card/no-paid-conversion/no-overage and eligibility gate.
2. Once an approved host exists, deploy Coolify on a management host and verify admin lock-down, HTTPS, backups and recovery.
3. Add each independently provisioned host through SSH and validate its OS, Docker, firewall and resource headroom.
4. Deploy one OpenClaw Gateway pilot with HTTPS, authentication, persistent state and a verified backup/restore.
5. Deploy Paperclip HQ separately, then connect the OpenClaw Gateway through Paperclip’s native external-agent adapter.
6. Run reboot, restart, backup restore, security and 7–14 day uptime checks before declaring Stage 1 operational.

## Official references

- Coolify self-hosted requirements and installation: https://coolify.io/docs/start-with-self-hosted
- Coolify control plane and server responsibilities: https://coolify.io/docs/core/what-is-coolify
- Coolify multi-server overview: https://coolify.io/docs/core/infrastructure/servers/overview
- Coolify server connection requirements: https://coolify.io/docs/core/infrastructure/servers/add-server
- Coolify OpenClaw service template: https://coolify.io/docs/services/openclaw
- OpenClaw install and hosting requirements: https://docs.openclaw.ai/install
- OpenClaw Docker and security guidance: https://docs.openclaw.ai/docker
