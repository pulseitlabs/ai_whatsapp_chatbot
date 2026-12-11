# CentralFirm OpenClaw gateway fleet

This directory defines the repeatable multi-host OpenClaw worker inventory used with Paperclip's native `openclaw_gateway` adapter.

## What is implemented

- `fleet.example.json`: three planned, independent gateway slots. These are placeholders, not claimed servers.
- `validate-fleet.mjs`: executable validator for node identity, unique endpoints, secure transport, secret references and activation gates.
- `validate-fleet.test.mjs`: tests for insecure URLs, embedded credentials, raw secrets, duplicates and placeholder hosts.
- Each node represents a separate OpenClaw Gateway on a separate compute host. It does not pool CPU/RAM into one VM.

## Validate locally

Requires Node.js 22+:

```sh
node infra/openclaw-gateway/validate-fleet.mjs
node --test infra/openclaw-gateway/validate-fleet.test.mjs
```

Expected sample output: valid three-node fleet, status planned. Planned inventory validation does not contact or provision any server.

## Add a real gateway node

1. Qualify a general-public host under the CentralFirm ₹0/no-card/no-overage rules and obtain the account holder's direct authorization for any account provisioning.
2. Install OpenClaw on that host using the official installation documentation. Keep one trust boundary per gateway; use separate hosts/OS users and credentials for different trust boundaries.
3. Complete `openclaw onboard` on the host, configure a model provider that is genuinely free and permitted, and keep gateway authentication enabled.
4. Keep the Gateway bound to loopback by default. For remote Paperclip access, use a private VPN/overlay or a properly authenticated TLS/WSS reverse proxy. Never expose an unauthenticated gateway.
5. Install the supervised service with OpenClaw's own `openclaw gateway install` command and verify `openclaw gateway status`, `openclaw health` and `openclaw security audit`.
6. In Paperclip, use Agents → New Agent → Invite an external agent → Other. Send the generated invitation prompt to that host's OpenClaw agent through its authenticated operator interface.
7. Review the join request and approve the Paperclip hire only after confirming identity, scopes, role, permissions and budget.
8. Store the gateway token and stable device private key in the host's secret store and Paperclip secret references. Never commit either value.
9. Replace one planned node's example URL and secret references with real values in a private deployment copy. Mark it active only after WSS connectivity, pairing and a synthetic non-financial smoke task succeed.
10. Keep `fleet.status=planned` until every listed node has passed the acceptance checks. Do not mark a partial fleet active.

## Paperclip adapter shape

The native adapter type is `openclaw_gateway`, not `openclaw`. Paperclip's current adapter documentation requires a WebSocket URL and one authentication carrier (token, headers or password). Prefer secret references, stable device identity and default device authentication.

Example shape only (not a ready-to-import company record):

```json
{
  "adapterType": "openclaw_gateway",
  "adapterConfig": {
    "url": "wss://gateway.example.invalid",
    "headers": {
      "x-openclaw-token": {
        "type": "secret_ref",
        "secretId": "openclaw-gateway-token",
        "version": "latest"
      }
    },
    "devicePrivateKeyPem": "<store as a Paperclip secret reference in deployment>",
    "autoPairOnFirstConnect": true,
    "sessionKeyStrategy": "issue",
    "timeoutSec": 300,
    "waitTimeoutMs": 60000
  }
}
```

Do not put the example private key string or any live token in GitHub/Notion. During deployment, resolve both through the supported secret mechanism.

## Operational notes

- Paperclip agents run in heartbeats, not as continuously running agents. Gateway services can remain online while Paperclip wakes agents on assignment or schedule.
- A single OpenClaw Gateway can serve multiple Paperclip agents; separate gateways are useful for isolation and parallelism, not mandatory for every agent.
- The fleet validator is a static config guard. It does not prove DNS, TLS, network reachability, model availability, uptime, security or backups.
- Do not use the custom HTTP worker queue for OpenClaw unless there is a separate, justified non-OpenClaw workload.
- Hermes can be attached later through its supported local/gateway adapter if it provides a distinct workload. It is not required for first deployment.

## Official docs

- Paperclip runtime: https://github.com/paperclipai/paperclip/blob/master/docs/agents-runtime.md
- Paperclip OpenClaw Gateway adapter: https://github.com/paperclipai/paperclip-docs/blob/main/docs/reference/adapters/openclaw-gateway.md
- OpenClaw Gateway: https://docs.openclaw.ai/gateway
- OpenClaw configuration: https://docs.openclaw.ai/gateway/configuration
- OpenClaw security: https://docs.openclaw.ai/gateway/security

## Current deployment state

The fleet is planned. No host, Paperclip HQ or OpenClaw Gateway has been provisioned or contacted by this validator.
