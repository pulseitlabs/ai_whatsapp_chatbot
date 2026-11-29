# Parent Company Bootstrap Specification

Status: Owner-defined organisational structure documented; ready for Paperclip onboarding after persistent VPS and a verified no-cost runtime are available. This is a specification, not a live Paperclip instance or importable database dump.

## Company identity
- AI-operated parent firm / multi-business ecosystem.
- Human Founder/Owner at the top; INR operating currency; initial spend limit ₹0.
- Paperclip is the required central headquarters/control plane; GitHub is source control.

## Official organisational hierarchy

Owner
└── Chief Executive Unit (CEU) — exactly six members
    ├── CEO — Chief Executive Officer (leader)
    ├── CMO — Chief Marketing Officer
    ├── CTO — Chief Tech Officer
    ├── Vice-CEO
    ├── CRO — Chief Revenue and Research Officer
    └── CMD — Chief Managing Director
        └── Business Supervising Unit (BSU) — exactly two officers
            ├── BSE — Business Sales Expert
            └── BEO — Business Expanding Officer
                └── All businesses as peer units under the common BSU
                    ├── Each business: personalised MD + dedicated team
                    ├── Each business: personalised MD + dedicated team
                    └── Further businesses as created

The BSU is one combined unit of BSE and BEO. Both supervise the entire portfolio. Businesses are not split into separate BSE/BEO groups or fixed two-business partitions.

## Communication and approval workflow
1. Business staff raise matters with their own MD.
2. The MD communicates business matters only to BSE/BEO.
3. BSE/BEO review and forward requests, issues, demands, and proposals to the CEU. MDs cannot directly contact CEU executives.
4. BSE/BEO cannot independently approve/finalise an MD request. CEU approval is required.
5. BSE/BEO's own proposals about sales or business expansion also require CEU approval.
6. The decision travels back through BSU to the relevant MD and business staff.

Canonical route: Business staff → MD → BSE/BEO → CEU → BSU → MD → business staff.

## Owner safeguards
- ₹0 initial spend; only verified free resources until explicitly authorised otherwise.
- No paid models, APIs, hosting, subscriptions, agents, employees, or upgrades without specific Owner authorisation.
- CEU approval never substitutes for Owner financial approval.
- No secrets, credentials, recovery codes, or personal data in Git.
- Do not expose Paperclip publicly without authentication, HTTPS, and reviewed security.

## Paperclip onboarding requirements
1. Create one parent company.
2. Create the six-member CEU: CEO as leader plus CMO, CTO, Vice-CEO, CRO, and CMD.
3. Create one BSU containing BSE and BEO.
4. Create every business as a peer unit under the common BSU, each with its own MD and dedicated team. Do not create artificial two-business partitions.
5. Enforce MD-to-BSU-only communication and BSU-to-CEU escalation.
6. Enforce CEU approval for MD requests and BSE/BEO sales or expansion proposals.
7. Attach the financial firewall and Owner-reserved approval rules to all agents.
8. Test communication restrictions, approval gates, audit logs, and cost boundaries before external actions.

## Acceptance test
Simulate staff → MD → BSU → CEU → BSU → MD. Verify MDs cannot directly message CEU and BSU cannot approve MD requests without CEU approval. Separately verify no agent can spend money or activate paid services.
