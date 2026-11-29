# Parent Company Bootstrap Specification

Status: ready for manual/API onboarding once a persistent VPS is provisioned. This is a specification, not a live Paperclip instance or importable database dump.

## Company identity
- Company type: AI-operated parent firm / venture studio.
- Founder: account owner (human).
- Central CEO: highest operational agent.
- Mission: research, create, operate, improve, and coordinate multiple lawful AI-assisted businesses while preserving the Founder’s exclusive financial authority.
- Operating currency: INR.
- Initial spend limit: ₹0.

## Company-wide goals
1. Build and maintain a portfolio of independently managed ventures.
2. Validate customer problems before building.
3. Operate with documented evidence, measurable outcomes, and auditable decisions.
4. Use only verified free resources until the Founder explicitly authorises a specific budget.
5. Keep the Founder out of routine non-financial operations while escalating material risks and reserved decisions.

## Org chart
Founder / Owner
└── Central CEO
    ├── Strategy & Research Director
    ├── Technology & Systems Director
    ├── Operations Director
    ├── Growth & Customer Director
    ├── People & Agent Workforce Director
    ├── Risk, Quality & Compliance Director
    └── Finance Monitor (read-only)

Each venture reports to the Central CEO through its Business Unit Lead. Shared specialists may be assigned across ventures with strict data boundaries.

## Initial Paperclip onboarding sequence
1. Create one company representing the parent firm.
2. Create the Central CEO agent and attach the Central Executive Charter.
3. Create executive manager agents one at a time with least-privilege access.
4. Create a company-level goal: establish the parent-firm operating system without paid resources.
5. Create a goal for infrastructure hardening, backup, monitoring, and documentation.
6. Create a goal for free-runtime evaluation; prohibit API calls until a no-cost authorised runtime is verified.
7. Create an initial task queue for governance review, infrastructure checks, and venture pipeline design.
8. Verify audit logs, access controls, cost boundaries, and Founder approval gates before enabling external actions.

## Agent creation policy
- Start with the Central CEO only; create managers after CEO permissions and charter are checked.
- Use distinct agent identities/roles; do not give every agent administrator access.
- Keep finance role read-only.
- Disable or withhold outbound messaging, purchases, account creation, and destructive permissions until individually reviewed.
- Do not add a provider credential until its pricing, limits, data policy, and authorisation are verified.

## First acceptance test
The CEO must be able to read the charter, create an internal task, delegate a non-sensitive research task, return a sourced result, and produce a status report without invoking paid inference or making external changes. If the configured model/runtime charges money or cannot be verified as free, keep agents disabled and use Paperclip as a manually operated control plane until the Founder decides otherwise.
