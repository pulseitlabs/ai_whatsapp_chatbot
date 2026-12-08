# Cloudflare account eligibility gate — 8 December 2026

Status: BLOCKED for the current Owner account. No Cloudflare account, Worker, D1 database, Queue, API token or billing profile has been created or connected.

## Official terms reviewed

Cloudflare's current Website and Online Services Terms of Use (effective 1 August 2025) state that a person accepting the terms represents that they are at least 18 years old. Cloudflare's Privacy Policy also says its websites and services are not intended for people under 18. Official sources:
- https://www.cloudflare.com/policies/terms/
- https://www.cloudflare.com/en-in/privacypolicy/

The Cloudflare Workers control-plane design therefore cannot be provisioned under the 16-year-old Owner's own account. Do not create an account using a false birth date, borrow credentials, or route around eligibility requirements. A genuine adult-owned and adult-operated account would be a different legal/account arrangement and is not assumed or authorized here.

## Impact on the combined multi-server structure

- Existing control-plane code in `infra/cloudflare-control/` remains an un-deployed scaffold.
- Cloudflare Worker, D1 and Queue cannot be activated by the Owner account at this time.
- No live worker hosts, Paperclip HQ, persistent database, or backup targets are connected.
- GitHub repository access remains available for code and documentation work; it is not a compute host.
- Do not put secrets, customer data or production workloads into the scaffold.

## Safe next steps

1. Keep improving and testing provider-neutral control-plane code locally/through GitHub Actions without deploying Cloudflare resources.
2. Identify a hosting/control-plane provider whose official terms explicitly permit the actual account operator's age and whose free plan meets the no-card/no-paid-conversion rules.
3. Only if an eligible adult independently chooses to own and operate the Cloudflare account under their own responsibility may that adult review and authorize a separate deployment. Do not ask the minor to impersonate or manage an adult account.
4. Before any server is registered, require documented free-tier limits, data persistence, backup/restore, access control and deletion/termination terms.

## Owner connection needed

No Cloudflare login or API token should be supplied. The current blocker is eligibility, not a missing password or token. For any future provider that is age-eligible, only connect it after the provider's terms and zero-cost conditions have been verified. Never paste API keys or passwords into chat, GitHub or Notion.
