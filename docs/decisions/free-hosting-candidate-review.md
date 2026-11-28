# Free Hosting Candidate Review

Checked 28 November 2026. Marketing claims are not an uptime guarantee; all candidates remain unapproved until account-level deployment tests and terms review are complete.

| Candidate | Published offer | Blocking issue | Decision |
|---|---|---|---|
| Enzonic Cloud free Linux VPS | Official page advertises 2 GB RAM, 200% CPU, ~10 GB SSD, one allocation and one backup, no sleep timers | Its own infrastructure explanation says nodes are self-hosted in homes and can go offline during power/internet outages; inactive instances may be deallocated and restored from archive. No independently evidenced SLA. | **Best candidate to investigate**, not production-approved. Must test actual sign-up, no-card condition, persistent storage, inactivity rules, backups, access, and recovery. |
| GratisVPS | Official page advertises 2 vCPU, 2 GB RAM, 40 GB NVMe, 5 TB/month, no card | Free term is one year and server is deleted automatically at expiry. Not durable long-term infrastructure. | Rejected for permanent HQ; possible temporary migration rehearsal only if Founder later approves. |
| Vertos free Compute | Official page advertises 1 vCPU, 256 MB RAM, 4 GB storage; renewal credits every 30 days | Far below Paperclip's 1 vCPU / 2 GB starting recommendation; credits must be earned and service can be suspended. | Rejected. |
| VPSFree.io free VPS | Official page advertises 192 MB RAM, 3 GB storage, 10-day renewal with sponsor step | Far below requirements and repeated manual renewals. | Rejected. |
| FreeVPS.org community VPS | No card; community-sponsored KVM | Requires aged forum account and substantial participation; donor tier asks for charity donation. Not a reliable route for this user. | Not eligible/approved. |
| Oracle Cloud Always Free | Persistent compute may meet resource needs | Requires card verification; user has explicitly ruled this out. | Rejected. |
| Google Cloud / AWS / Azure free tiers | Some compute credits/free instances | Payment method/billing account or temporary credits; some tiers below memory requirements. | Rejected for current zero-card constraint. |

## Enzonic due-diligence notes

Official pages:
- Linux VPS offer: https://cloud.enzonic.com/g/linux-vps
- Pricing: https://cloud.enzonic.com/pricing
- Infrastructure explanation: https://cloud.enzonic.com/how-are-you-so-cheap

The vendor says the free Linux VPS is 2 GB RAM, 200% CPU, about 10 GB SSD, one allocation and one backup, and advertises 24/7/no-sleep. Its infrastructure explanation also discloses self-hosted nodes, potential power/internet outages, controlled resource over-allocation, and automatic deallocation/archive of verified inactive servers. This is materially weaker than a commercial data-centre SLA. Do not entrust the only copy of Paperclip data to it.

## Current blocking conditions

1. No provider has yet passed all reliability and durability requirements.
2. No AI inference/runtime has been provisioned and verified at ₹0. Paperclip itself does not include free model inference; model/provider use can incur charges.
3. No server credentials or authorised hosting account are available to deploy and test.

## Next safe action

The only plausible no-card candidate found in this pass is Enzonic Cloud. Before it can be used, a human account owner must inspect its live sign-up/terms and decide whether its disclosed home-hosting and inactivity-deallocation risks are acceptable. If not, the correct decision is to wait for a better host rather than silently weaken the reliability requirements.
