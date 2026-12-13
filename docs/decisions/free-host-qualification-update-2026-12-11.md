# Free-host qualification update — 11 December 2026

Status: research completed; no new provider account or server created.

## Hostless — not approved as CentralFirm compute

Official Hostless documentation now describes a Free account pool of 0.3 vCPU, 512 MiB RAM and 512 MiB shared storage. Free has hard limits and no overage, which is aligned with the no-surprise-billing rule. However, the current plan comparison explicitly says Free does not include VMs, object-storage instances or dedicated agents. The shared pool is account-wide, not multiplied by project or app. A marketing page says free web apps and workers stay online, but that does not turn the service into an independent Linux VM.

Decision:
- Do not use Hostless Free as Paperclip HQ or as an OpenClaw Gateway host.
- It may be reconsidered only for a tiny stateless/HTTP worker after the adult account holder checks the actual account's Free-plan screen, account eligibility, runtime limits and terms.
- Do not attach a card, select a paid plan, authorize overage, or create a resource that exceeds the hard Free pool.
- No Hostless account was connected and no workload was deployed.

Official references:
- [Hostless account plans and resource eligibility](https://docs.hostless.cloud/billing/account-plans)
- [Hostless Free tier limits](https://docs.hostless.cloud/plans/free-tier)
- [Hostless Free overage FAQ](https://docs.hostless.cloud/billing/account-plans-faq)
- [Hostless service overview](https://web.hostless.cloud/)

## Other no-card options rechecked

- Render Free: sleeps after 15 idle minutes; persistent disks and background workers require paid compute. Not a 24/7 gateway host.
- VPSFree.io: free instances are short renewable leases and the listed 192 MB tier is far too small for Paperclip/OpenClaw. Not production infrastructure.
- Simafri: previously reviewed and excluded because the offer depends on a partner-school route; do not reopen it as a general-public option.
- Oracle/GCP/AWS always-free compute: card/billing verification remains incompatible with the zero-card rule.

## Actual live CentralFirm infrastructure (Cloudflare)

The Cloudflare D1 database `centralfirm-control` and queues `centralfirm-tasks` and `centralfirm-tasks-dlq` were created and read back successfully on 11 December. The D1 schema contains `tasks` and `workers` tables and indexes. These are live serverless data/queue resources, not compute servers.

Cloudflare Worker deployment `centralfirm-control-plane` was attempted but blocked by the execution safety layer. Do not retry by splitting or disguising the blocked operation. No Worker script, API secret or queue consumer is deployed.

## Current deployment gate

- Paperclip HQ: not deployed; needs persistent compute and durable storage.
- OpenClaw Gateway hosts: none provisioned or connected.
- Worker VMs: none provisioned or registered.
- Cloudflare D1 + Queues: provisioned, currently idle.
- Cloudflare control Worker: not deployed.
- GitHub CI: code-level tests pass; CI is not a runtime server.
- Combined multi-server system: NOT OPERATIONAL.

The next valid route is a provider/account-holder-approved deployment path that demonstrably stays within ₹0, needs no card, has no paid conversion or overage, and provides persistent compute. Do not substitute sleeping web services or CI runners and call them 24/7 servers.
