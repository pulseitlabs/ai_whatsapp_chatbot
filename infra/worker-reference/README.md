# CentralFirm independent worker host pack

This package prepares one independent Node.js worker host. Repeat it separately on each qualified server. It does not combine the machines' RAM/CPU; the control plane distributes tasks between them.

## Host requirements

- Supported Ubuntu LTS host with Node.js 22 or newer.
- A unique random `WORKER_SHARED_SECRET` of at least 32 characters for this worker.
- A public HTTPS endpoint or securely managed HTTPS reverse proxy. Do not expose port 8787 directly to the public internet.
- Firewall rules allowing only the intended HTTPS route.
- Persistent provider account/storage meeting the project's ₹0/no-card/no-overage gate.

## Install outline

1. Copy `server.mjs` to `/opt/centralfirm/worker/server.mjs`.
2. Create a dedicated unprivileged Linux user and group named `centralfirm-worker`; create the working directory.
3. Copy `worker.env.example` to `/etc/centralfirm/<worker-id>.env`; generate a unique secret locally and set root-only file permissions.
4. Install `infra/systemd/centralfirm-worker@.service.template` as `/etc/systemd/system/centralfirm-worker@.service`.
5. Run `sudo bash infra/scripts/worker-preflight.sh <worker-id>`.
6. Enable/start `centralfirm-worker@<worker-id>.service` with systemd.
7. Put a TLS reverse proxy in front of the worker and expose only the HTTPS `/tasks` and `/health` routes.
8. Verify `GET /health` returns `mode: dry-run` before registering the worker.
9. Register the HTTPS origin and capability labels through the authenticated control-plane API only after the control plane is deployed.

## Multiple hosts

Each host gets its own worker ID, env file, unique secret and capability list. The systemd template uses `/etc/centralfirm/%i.env`, so separate service instances do not accidentally share one secret. The worker service listens on the configured port (default 8787) and stores task state under `/var/lib/centralfirm-worker/tasks` by default.

## Safety limits

- The included worker is dry-run only. It does not call an LLM, OpenClaw, Hermes, browser, or customer system.
- Task claims and results are persisted as per-task files under `/var/lib/centralfirm-worker/tasks`; duplicate deliveries after restart return the stored result instead of re-running the task. A crash after a claim but before completion leaves a `running` record and fails closed; manual recovery is required. This is durable at the worker filesystem level, not a distributed exactly-once guarantee.
- TLS reverse proxy configuration, firewall changes, Linux user creation and service installation are not automated by this template.
- Persistent task files require persistent disk and backups on each worker host. A local health check does not prove public reachability, uptime, security or backup recoverability.
