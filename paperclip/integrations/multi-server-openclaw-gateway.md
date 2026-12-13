# Paperclip multi-server OpenClaw gateway integration

Status: documented integration path; not deployed.

## Why this is the preferred OpenClaw path

Paperclip already includes an openclaw_gateway agent adapter. It connects Paperclip to a separately running OpenClaw Gateway over its WebSocket protocol. Use this native adapter for OpenClaw workers instead of inventing a second custom RPC protocol.

Official references:
- Paperclip Agent Runtime: https://github.com/paperclipai/paperclip/blob/master/docs/agents-runtime.md
- Paperclip Bring Your Own Agent: https://github.com/paperclipai/paperclip-docs/blob/main/docs/how-to/bring-your-own-agent.md
- Paperclip OpenClaw Gateway: https://github.com/paperclipai/paperclip-docs/blob/main/docs/reference/adapters/openclaw-gateway.md
- OpenClaw Gateway Protocol: https://docs.openclaw.ai/gateway/protocol

## Multi-server layout

- Paperclip HQ is the single company control plane: org chart, task assignment, budgets, approvals and run history.
- Each independent compute host runs its own OpenClaw Gateway and its own agent identity.
- Each gateway joins Paperclip through the external-agent invite flow and appears as a separately governed Paperclip agent.
- Paperclip assigns work to the selected agent; compute stays on that gateway's host.
- Optional Hermes Gateway can be added as another separately governed agent only when a distinct workload justifies it.
- Cloudflare task routing remains optional for non-OpenClaw worker types. Do not put an extra queue in front of a native Paperclip gateway unless there is a measured reason.

```text
Owner / Android dashboard
          |
      Paperclip HQ
  org chart / tasks / budgets
     /       |        \
    /        |         \
 OpenClaw A  OpenClaw B  OpenClaw C
 Host A      Host B      Host C
```

These are separate machines, not pooled RAM/CPU. More gateways provide workload separation and parallel agent capacity, not one larger virtual machine.

## Onboarding one gateway

1. Provision and secure the independent host under the project's ₹0/no-card/no-overage and account-holder authorization rules.
2. Install and start OpenClaw Gateway on that host using the official OpenClaw instructions. Keep the gateway bound to a private interface or protected WSS endpoint; do not expose an unauthenticated gateway to the public internet.
3. In Paperclip, open Agents → New Agent → Invite an external agent.
4. Choose the external-agent type for OpenClaw (the Paperclip guide describes choosing Other for OpenClaw/custom agents).
5. Copy the generated invitation prompt and give it to the OpenClaw instance through its own authenticated operator interface.
6. Inspect the resulting hire approval in Paperclip. Approve only after checking the proposed name, adapter type, scopes, budget and intended business role.
7. Complete any OpenClaw device-pairing approval on the gateway host.
8. Assign a synthetic, non-financial test issue and verify that the Paperclip run transcript reports completion.
9. Repeat for each independent host, using a distinct gateway identity and Paperclip agent record.

The invite flow is a governed join request, not an automatic bypass of Paperclip hiring approval. Do not paste gateway tokens, API keys, device keys or private credentials into GitHub, Notion or chat.

## CentralFirm role mapping

- Paperclip CEO/CEU/BSU agents remain the governance and task-management layer.
- OpenClaw gateway agents are execution workers assigned scoped tasks by Paperclip.
- Keep financial approvals with the Owner; a runtime gateway must not be granted independent authority to purchase, subscribe, transfer funds or change billing.
- Separate agent records can be assigned capability labels such as browser, research, automation or integration, but labels alone do not grant permissions.

## Deployment gates

- Paperclip HQ and its database/home need persistent storage and tested backups.
- Each OpenClaw host needs persistent gateway state, secure secret storage, TLS/WSS, access controls and restart supervision.
- Test gateway reconnect, device pairing, failed-run handling, task cancellation, logs and recovery before production use.
- Never send customer data or enable external side effects during dry-run testing.
- No provider is approved merely because it advertises a free VM. Verify public eligibility, age/account-holder authority, persistence, quota, inactivity rules, data deletion, and no-card/no-paid-conversion conditions first.

## Current status

- This file records the native integration path from current Paperclip/OpenClaw documentation.
- No Paperclip HQ, OpenClaw gateway, VM or worker has been installed or deployed.
- No external agent has been invited or approved.
- Existing CentralFirm worker-control-plane code remains a separate optional route for generic HTTP workers.