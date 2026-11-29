# Parent Company Bootstrap Specification

Status: Owner-defined organisational structure documented; ready for Paperclip onboarding after persistent VPS and a verified no-cost runtime are available. This is a specification, not a live Paperclip instance or importable database dump.

## Company identity
- AI-operated parent firm / multi-business ecosystem.
- Human Founder/Owner at the top; INR operating currency; initial spend limit ₹0.
- Paperclip is the required central headquarters/control plane; GitHub is source control.

## Official organisational hierarchy

Owner
└── CEU (Level 2 — six-member central executive unit)
    ├── CEO — Chief Executive Officer (leader)
    ├── CMO — Chief Marketing Officer
    ├── CTO — Chief Technology Officer
    ├── Vice-CEO
    ├── CRO — Chief Revenue and Research Officer
    ├── CMD — Chief Managing Director
    └── BSU (Level 3 — separate two-officer unit under CEU authority, not under CMD)
        ├── BSE — Business Sales Expert
        └── BEO — Business Expanding Officer
            └── All businesses as peer units under the common BSU
                ├── Each business: personalised MD + dedicated team
                ├── Each business: personalised MD + dedicated team
                └── Further businesses as created

The BSU is a separate unit under the CEU, not a department under the CMD. The BSU is one combined unit of BSE and BEO. Both supervise the entire portfolio. Businesses are not split into separate BSE/BEO groups or fixed two-business partitions.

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
3. Create one BSU under CEU containing BSE and BEO. Do not place BSU under CMD.
4. Create every business as a peer unit under the common BSU, each with its own MD and dedicated team. Do not create artificial two-business partitions.
5. Enforce MD-to-BSU-only communication and BSU-to-CEU escalation.
6. Enforce CEU approval for MD requests and BSE/BEO sales or expansion proposals.
7. Attach the financial firewall and Owner-reserved approval rules to all agents.
8. Test communication restrictions, approval gates, audit logs, and cost boundaries before external actions.

## Acceptance test
Simulate staff → MD → BSU → CEU → BSU → MD. Verify MDs cannot directly message CEU and BSU cannot approve MD requests without CEU approval. Verify BSU is not subordinate to CMD. Separately verify no agent can spend money or activate paid services.

## Leadership, management, and officer responsibilities
- CEO is the ecosystem's top operational boss and CEU leader. CEO leads direction, vision, strategy, and major executive matters, but does not approve alone: CEU decisions are collective after consultation.
- CMD is the ecosystem-wide Management Head, responsible for management and execution: operational coordination, workflows, work distribution, progress, deadlines, productivity, and efficient running. CMD is not a parallel CEO.
- CMO focuses on marketing.
- CTO (Chief Technology Officer) handles ecosystem-wide technical needs, technology/workflows, and technical setup/support for businesses.
- Vice-CEO leads when CEO is unavailable and is the next most responsible executive after CEO, subject to CEU collective authority.
- CRO is ecosystem-wide revenue and research/financial head. CRO tracks actual business revenue and manages only the budget/funds allocated by Owner. Initial budget is ₹0; Owner may increase it later. Owner determines the allocation, intended to be less than full business revenue; no percentage/formula is defined. CRO cannot exceed the allocation or authorise spending independently.
- BSE focuses on sales and improving sales across all businesses.
- BEO focuses on expansion opportunities and prepares complete research files/presentations on new businesses and strengthening existing ones.
- Every officer researches, collects relevant information, analyses, prepares work-related proposals/presentations, presents to higher authority, and advocates for proposals with evidence.

## Daily meeting and collective decision rules
- CEU: mandatory morning and evening meetings every day. All six members consult and collectively reach executive decisions. CEO leads the discussion but does not decide alone. No voting or majority rule; resolve differences through discussion, expertise, and evidence. Record decisions and rationale.
- BSU: BSE and BEO hold one mandatory meeting every morning to review portfolio sales/expansion, business reports, MD requests, and matters for CEU escalation. This meeting does not grant BSU independent approval authority.
- Each business: one mandatory separate evening meeting with that business's personalised MD and only its own dedicated staff/team. Do not combine unrelated business teams into one meeting. Review daily progress/issues, set next-day goals, assign work, and identify matters requiring escalation through MD → BSU → CEU.
- Daily cadence: CEU morning + evening; BSU morning; each business separately in the evening.
