# MFA Provider Access-Path Inventory — Read-only Review

**Date:** 2026-12-11  
**Branch:** `feature/agent-trust-capital-commission-v1`  
**Status:** Documentation / read-only code inspection  
**Database writes:** None  
**Migrations / grants / RLS changes:** None  
**Production changes:** None

## 1. Scope

This review maps the application query paths visible in the inspected branch files before preparing any least-privilege changes to `payment_partners`, `partner_services`, `partner_confirmations`, `public_agent_directory` or related agent data.

This is a focused inventory of inspected files, not a claim that every repository query has been exhaustively searched. The GitHub code-search connector did not return indexed results for the provider-table search terms, so no absence claim is made for uninspected files.

## 2. Inspected application files and observed data access

### `src/app/agent/page.tsx`

The server component authenticates the user and selects the current agent row from `agent_profiles` by `user_id`. It reads these agent columns:

`id, brand_name, status, description, country_code, region, city, services, transaction_enabled, is_online, public_contact_consent, logo_url`

It then reads:
- `agent_location_profiles` filtered by `agent_id`;
- `mfa_agent_capital_profiles` filtered by `agent_id`;
- `mfa_agent_guarantees` filtered by `agent_id`;
- `mfa_agent_trust_badges` filtered by `agent_id`;
- `mfa_transactions` filtered by `agent_id`;
- `mfa_commission_entries` filtered by `agent_id`;
- `mfa_agent_cfg_supply` filtered by `agent_id`;
- `mfa_referral_commission_entries` filtered by `referrer_agent_id`;
- `agent_profiles.referral_code` filtered by agent id.

**Observed:** this page does not query `payment_partners`, `partner_services`, `partner_confirmations` or `public_agent_directory`. It also does not expose a payment-method management form. The existing `agent_profiles.payment_networks` array is not selected in this page.

**Dependency note:** the page selects `is_online` and `public_contact_consent` from `agent_profiles`. Verify these live columns and their migration lineage before relying on this page against production; the live `public_agent_directory` schema did not include the later public-presence fields during the database audit.

### `src/app/admin/agent-trust/page.tsx`

The server component checks the signed-in user's `profiles.role` is `super_admin`, then checks the current MFA assurance level is `aal2` before rendering the workspace.

It loads:
- `agent_profiles`;
- trust badges and trust history;
- capital profiles, guarantees and capital tiers;
- transaction rows, transaction status history, exposure summaries and disputes;
- commission rules and entries;
- country settings;
- `business_partners`;
- escrow workflow metadata;
- financial audit events;
- referral commission settings.

**Observed:** this admin route does not query `payment_partners`, `partner_services`, `partner_confirmations` or `public_agent_directory`. The `business_partners` query is a separate table and must not be treated as a payment-provider catalogue.

The page's AAL2 gate is performed before loading the admin workspace. Database RLS must still independently enforce authorization; client/server route checks are not a replacement for RLS.

### `src/app/admin/agent-trust/AgentTrustCapitalWorkspace.tsx`

This client workspace updates and inserts Trust / Capital / Commission V1 records, including guarantee review, trust badge changes, capital tiers and commission rules.

**Observed:** the inspected portion does not manage payment provider catalogue records or agent payment method records. Its existing money-flow protections must remain unchanged: tracking/calculation metadata only, no customer funds held/released, and no payable commission balances.

### `src/app/services/page.tsx`

This is static service-description content. It states that money transfer, custody, customer wallets, crypto exchange, escrow and commission payouts are not enabled, and that MFA does not receive, hold or move customer funds. It does not query provider tables.

## 3. Implications for least-privilege review

1. The inspected Agent Portal and Agent Trust Admin route do not depend directly on provider catalogue tables. This is not sufficient evidence to revoke their existing grants globally.
2. `business_partners` is not interchangeable with `payment_partners`; do not apply provider catalogue changes to the business-partner workflow.
3. Before changing grants on provider tables, inspect all route handlers, server actions, client components, RPC calls, SQL functions, triggers and any other repository files that may read/write these tables.
4. Map exact required operations (SELECT / INSERT / UPDATE / DELETE) and, where practical, exact column-level requirements per role.
5. Keep public directory SELECT separate from private agent payment-method data. Never grant anonymous access to the new private payment-method base table.
6. Keep admin database actions protected by Super Admin + AAL2, not just UI routing.
7. Do not change existing grants or policies based solely on this partial application-path inventory.

## 4. Known database-side constraints from the preceding audit

- `payment_partners` and `partner_services` have RLS enabled, but existing inspected admin policies were role-only and did not include an AAL2 predicate.
- Broad table-level grants were observed for some provider/public tables. RLS limits rows, but table grants should be reviewed against the complete application dependency map before any reduction.
- `public_agent_directory` currently exposes a public SELECT projection and does not contain the later branch migration's expected online/contact/payment-network columns.
- `service_requests` still has a CHECK and customer INSERT policy requiring `demo_only = true`; it is not an approved live/non-demo service workflow.
- Backup / restore point availability remains unverified.
- No new payment-method tables exist in the audited live schema.

## 5. Decision

**No grant, policy, schema or data changes are recommended from this partial review alone.**

The next code-audit pass should inspect the remaining route handlers, server actions and components for references to:
- `payment_partners`
- `partner_services`
- `partner_confirmations`
- `public_agent_directory`
- `agent_profiles.payment_networks`

Then prepare a table-by-table access matrix before writing any candidate REVOKE / GRANT / RLS SQL.

## 6. Change log

- Read `src/app/agent/page.tsx`.
- Read `src/app/admin/agent-trust/page.tsx`.
- Read `src/app/admin/agent-trust/AgentTrustCapitalWorkspace.tsx`.
- Read `src/app/services/page.tsx`.
- No source code changed.
- No database query was executed as part of this code-path review.
- No SQL, migration, grants, RLS, data or production state changed.
