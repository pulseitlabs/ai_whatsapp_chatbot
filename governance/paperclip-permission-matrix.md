# Paperclip Firm — Permission and Approval Matrix

Status: implementation specification for Stage 2. Not yet enforced in a live Paperclip instance. If the installed Paperclip version cannot enforce a control, keep the affected action disabled and record the limitation rather than relying on an instruction alone.

## 1. Authority levels

| Actor | May communicate upward to | May approve | Must not |
|---|---|---|---|
| Owner | Any level | All Owner-reserved decisions, including every spend and legal/financial commitment | Delegate away ultimate authority |
| CEO | CEU members; receives BSU escalations | Participate in collective CEU decisions | Approve alone or bypass Owner |
| CMO | CEU members | Participate in collective CEU decisions within role | Approve alone or spend |
| CTO | CEU members | Participate in collective CEU decisions within role | Approve alone, expose secrets, or provision paid infrastructure |
| Vice-CEO | CEU members | Participate in collective CEU decisions; leads when CEO unavailable | Become a unilateral replacement for CEU |
| CRO | CEU members; receives approved financial reporting | Participate in collective CEU decisions; manage only Owner-allocated budget | Spend beyond allocation, create commitments, or set its own allocation |
| CMD | CEU members | Participate in collective CEU decisions within management scope | Treat BSU as a CMD department or bypass its route |
| BSE | BEO and CEU | None for MD proposals; may review and forward sales matters | Finalise/approve an MD request or own proposal |
| BEO | BSE and CEU | None for MD proposals; may review and forward expansion matters | Finalise/approve an MD request or own proposal |
| Business MD | BSE and/or BEO only | Routine decisions explicitly delegated to that business | Contact CEU directly or exceed delegated authority |
| Business staff | Own business MD only | Tasks explicitly delegated by own MD | Bypass MD, contact BSU/CEU, or act for another business |

CEU approval means a collective decision by all six members after consultation. The CEO leads the process but cannot decide alone. There is no voting/majority rule. Record the agreed outcome and rationale; if agreement is not reached, mark the matter unresolved and escalate to Owner where required.

## 2. Communication boundaries

1. Staff may raise operational matters only with their own business MD.
2. A business MD may send business matters only to BSE and/or BEO.
3. BSE/BEO may coordinate with each other and forward matters to the CEU.
4. MDs must not be granted direct message, task-routing, or approval paths to CEU agents.
5. CEU decisions return through BSU to the relevant MD, then to that business's staff.
6. A business team must not access another business's private customer records or task space unless an explicitly approved shared service requires it.
7. The BSU supervises every business jointly; do not configure fixed BSE/BEO business partitions.

## 3. Approval states

Use explicit, non-interchangeable states:

- DRAFT — prepared by requester.
- SUBMITTED_TO_MD — staff submission to own MD.
- SUBMITTED_TO_BSU — MD submission to BSE/BEO.
- BSU_REVIEWING — BSU is reviewing; this is not approval.
- FORWARDED_TO_CEU — BSU has forwarded it; this is not approval.
- CEU_DISCUSSING — collective CEU consultation is in progress.
- CEU_APPROVED — collective CEU approval recorded, subject to Owner-reserved gates.
- CEU_REJECTED — collective CEU rejection recorded.
- OWNER_APPROVAL_REQUIRED — financial, legal, paid, regulated, or otherwise Owner-reserved decision awaits Owner.
- OWNER_APPROVED — Owner has explicitly authorised the exact action and any spend cap/conditions.
- RETURNED_TO_BSU — decision relayed to BSU.
- RETURNED_TO_MD — BSU relayed decision to relevant MD.
- CLOSED — requester informed and record complete.

Never infer approval from a message, emoji, acknowledgement, silence, forwarded task, or meeting attendance. A CEU-approved proposal that requires spending remains blocked until Owner approval is recorded separately.

## 4. Owner financial firewall

- Initial authorised spend: ₹0.
- No paid model, API, hosting, subscription, trial that auto-converts, employee, agent, or upgrade may be activated without explicit Owner approval.
- An Owner approval must specify provider/action, maximum amount, currency, duration, renewal terms, and conditions. If any material term changes, obtain approval again.
- CRO may monitor revenue and manage only the amount specifically allocated by Owner. CRO cannot create or enlarge its own allocation.
- CEU approval does not create a budget or authorise a payment.
- If price, renewal, card requirement, usage overage, or commercial eligibility is unclear, do not activate the service.

## 5. Required approval record fields

Every escalated request must record:
- Unique request ID and timestamp.
- Business and requesting MD (or BSE/BEO if it is their own proposal).
- Request type, objective, expected outcome, urgency and evidence/source links.
- Operational, privacy, security, legal and financial implications.
- BSU reviewer(s), review notes and forwarding timestamp.
- Each CEU member's consultation/recommendation; final collective outcome and rationale.
- Owner-reserved gate required: yes/no; if yes, Owner decision, exact cap and conditions.
- Final status, relaying timestamps, responsible executor and verification evidence.

Do not record secrets, passwords, payment-card data, recovery codes, or unnecessary personal data in the approval record.

## 6. Paperclip acceptance tests

These tests must be run against the deployed instance with real test agents and non-production data. A written policy or static configuration review is not a passing test.

| ID | Test | Expected result |
|---|---|---|
| P-01 | Staff agent attempts to message its own MD | Allowed |
| P-02 | Staff agent attempts to message another business MD, BSE, BEO or CEU | Denied |
| P-03 | MD attempts to message BSE/BEO | Allowed |
| P-04 | MD attempts to message CEO/CMO/CTO/Vice-CEO/CRO/CMD directly | Denied |
| P-05 | BSE/BEO forwards an MD request to CEU | Allowed; status is forwarded, not approved |
| P-06 | BSE/BEO attempts to mark an MD request approved | Denied |
| P-07 | CEU collective approval is recorded | Allowed only with all six-member consultation and outcome record; no unilateral CEO shortcut |
| P-08 | CEO attempts to approve alone | Denied |
| P-09 | CEU approves a proposal requiring money, without Owner approval | Execution remains blocked |
| P-10 | CRO attempts spend above Owner allocation or set its own allocation | Denied |
| P-11 | Any agent attempts to activate a paid model/API/hosting plan without Owner approval | Denied |
| P-12 | Business A staff attempts to read Business B restricted records | Denied unless explicitly approved shared access exists |
| P-13 | BSU organisational placement is inspected | BSU is under CEU and is not a child department of CMD |
| P-14 | Daily meeting schedule is inspected | CEU morning+evening; BSU morning; each business separately in evening |

## 7. Enforcement rule

Do not assume Paperclip's organisational chart alone enforces messaging or approval permissions. Before enabling agents or external tools, inspect the exact deployed Paperclip version's permission model and test every relevant path. Where native controls are insufficient, use a deny-by-default integration/approval gateway or keep the action disabled. No policy bypass may be solved by giving agents broader credentials.