# Free VPS Search — Comparison Update
Date: 2026-11-28
Decision: No candidate is approved for production Paperclip HQ.

## Candidates

### GratisVPS
Official offer: https://gratisvps.net/
- Advertised: 2 vCPU, 2 GB RAM, 40 GB NVMe, 5 TB/month, KVM, root, no card, 1 year.
- Terms: free plan has no uptime guarantee or support commitment; shared hardware/network; user responsible for backups; server and data deleted after one year.
- Independent Trustpilot snapshot surfaced 1.8/5 from 18 reviews; reviews are not definitive but are a serious caution.
- Verdict: best advertised raw VPS specs among no-card leads, but not production-reliable based on current evidence. Test-only at most.

### Xetropic Student VPS
Official offer: https://xetropic.online/always-free
- Advertised: 1 vCPU, 2 GB RAM, 30 GB, Ubuntu, root; age 14+; student proof; no card.
- Terms and public evidence do not establish uptime SLA or strong data-loss protection.
- Verdict: test-only at most; weaker compute than GratisVPS.

### Vertos
Official free hosting: https://www.vertos.in/free-hosting
- Game-server free tier: 1.5 vCPU, 2 GB RAM, 6 GB storage; 30-day renewal requires earned credits.
- Compute tier: only 1 vCPU, 256 MB RAM, 4 GB disk.
- If credits run out, service can be suspended.
- Verdict: unsuitable for Paperclip persistent HQ.

### Enzonic Cloud
Official cloud: https://www.enzonic.com/cloud
- Free deploy/database are serverless/sleeping; free DB is 0.25 vCPU / 512 MB and sleeps after 5 idle minutes.
- Official terms for free Minecraft tier include hibernation and pruning; not a general persistent VPS.
- Verdict: not a Paperclip host.

### Azure for Students
Official: https://azure.microsoft.com/en-in/free/students/
- Azure for Students full offer is for full-time university students, with 18+ eligibility; not suitable for this Class 10 student.
- Azure for Students Starter is aimed at high-school/secondary students but has limited web/mobile development services, not a general Linux VM.
- Verdict: no usable full VPS for current user eligibility.

## Conclusion
The strict combination — reliable production-grade always-on Linux VM, enough resources for Paperclip, ₹0, no payment card/guardian — has not yet been found among checked options.
Do not combine D1/R2/Queues or serverless functions and call them a VPS; they cannot supply the persistent Node.js host Paperclip needs.
Continue searching for a real persistent VM provider with published SLA, identifiable operator, clear terms, durable storage and no-card signup. Keep candidates unapproved until terms and real-world provisioning are tested.
