# MFA Agent Payment Methods V1 — Implementation Candidate (DO NOT RUN)

**Status:** Offline design / SQL review candidate only  
**Target repository:** `MKONDE/money-flow-agency`  
**Target branch:** `feature/agent-trust-capital-commission-v1`  
**Database execution:** NOT AUTHORIZED  
**Production changes:** NONE

> This file is deliberately stored under `docs/`, not `supabase/migrations/`. It is not an executable migration. Do not copy it into the migration directory or run it until the owner separately approves a tested migration.

## 1. Scope and product boundary

MFA should let an agent declare which external payment networks and methods the agent supports, then allow MFA to display a method only after the agent, provider and method pass the required checks.

MFA remains an independent agent directory and service-coordination platform. It does not receive, hold, route, transfer, settle or release customer money. A listed payment method is informational; it is not proof that a payment was made and it is not an API integration.

The provider catalogue must be extensible and country-aware. It should be able to represent, when separately approved and verified:

- Mobile money and merchant paybill / Lipa Namba methods, including M-Pesa and Tigo Pesa.
- Bank transfer and bank account payment rails.
- CFG as an external partner/method label only; no CFG database or treasury integration is implied.
- Crypto networks/assets as external methods only; no exchange, custody, wallet or conversion is enabled.
- DPO and other payment service providers.
- Payeer, Neteller and other international e-money providers.
- JAKAY PESA / JKG as a separate external partner.
- Other country-specific and future providers added through an admin-controlled catalogue.

Names above are examples of catalogue entries, not a claim that MFA has live integrations or that each provider is approved. Each catalogue item must separately carry country availability, approval status and integration mode.

## 2. Reuse existing foundations

Preserve and extend the existing structures; do not rebuild them:

- `agent_profiles.payment_networks` remains for backward compatibility and legacy network-name filtering.
- `payment_partners` remains the provider catalogue.
- `partner_services` remains the country/service availability catalogue.
- `public_agent_directory` remains the public directory projection.

Do not store account numbers, wallet numbers, bank details, API keys, passwords, seed phrases or other credentials in `payment_networks`, public directory columns, logs or this first metadata-only table.

The live database audit found that `public_agent_directory` does not yet contain the columns expected by branch migration `20261101133000_mfa_public_directory_online_presence.sql`. Do not replay that migration wholesale.

## 3. Phase split — important security gate

### Phase A — metadata-only directory (candidate V1)

The first implementation may record only:
- agent and approved provider references;
- method category/type and a non-sensitive display label;
- country and currency;
- optional non-sensitive public business label, only with explicit consent;
- verification state and customer visibility, controlled by MFA verification workflow.

It must not collect or store a full account identifier. This phase can be implemented without deciding how to encrypt payment account identifiers.

### Phase B — private account identifiers (blocked)

Do not implement account number, phone number, bank account, merchant till/paybill identifier or similar private identifiers until all of these are completed:
1. Choose server-side encryption and key management (managed KMS/Vault or equivalent).
2. Ensure keys never reach browser clients, logs or GitHub.
3. Design server-side write/decrypt operations and key rotation.
4. Define masking, access logging, retention and deletion rules.
5. Test encryption, authorization and recovery on a disposable environment.
6. Obtain separate owner approval.

No plaintext fallback is allowed.

## 4. Candidate table model

The following is a design outline, not approved SQL:

### `public.mfa_agent_payment_methods`

- `id uuid primary key`
- `agent_id uuid not null references public.agent_profiles(id)`
- `payment_partner_id uuid not null references public.payment_partners(id)`
- `method_label text not null` — safe label such as “Mobile Money” or “Bank Transfer”
- `method_type text not null` — controlled category such as mobile_money, merchant_paybill, bank_transfer, provider_wallet, crypto_network, other
- `country_code char(2) not null`
- `currency_code char(3) not null`
- `public_business_label text null` — optional, explicit-consent field; never a private account holder field
- `verification_status text not null default 'pending'` — pending / verified / rejected / suspended
- `customer_visible boolean not null default false`
- `created_at timestamptz not null`
- `updated_at timestamptz not null`

Recommended constraints:
- Country and currency codes must be uppercase ISO-shaped values.
- A new agent method must start pending and hidden.
- Customer visibility must only be enabled by the authorized verification workflow.
- A method cannot be displayed unless the agent is verified, the provider is approved, and the matching provider service is enabled for that country.
- Use a uniqueness rule only after product owner confirms whether an agent may list multiple accounts/methods for the same provider, country and currency.

### `public.mfa_agent_payment_method_events`

Append-only history:
- event id;
- payment method id;
- agent id;
- actor user id;
- event type;
- previous and new verification state;
- reason / review note;
- timestamp.

Do not allow agents to insert, update or delete audit events. Admin review events must be written through a narrow, audited Super Admin + AAL2 workflow. Evidence files, if introduced later, need their own private storage policies and retention rules.

## 5. RLS and permission design

The final migration must explicitly enable RLS on both tables and use least-privilege grants.

| Actor | Methods table | Event table |
|---|---|---|
| Owning authenticated agent | Read own rows; create own pending, hidden rows | Read own history only |
| Other agent | No access | No access |
| Customer / public visitor | No direct access to private base table | No access |
| Super Admin with AAL2 | Review via narrow audited workflow | Read; append review events |
| Super Admin without AAL2 | No verification action | No review write |

Important:
- Ownership must be derived from `agent_profiles.user_id = auth.uid()`, not client-supplied role metadata.
- Never accept `verification_status`, `customer_visible`, `agent_id` or reviewer identity as trusted client-controlled values.
- Do not use a broad `FOR ALL` policy for agents.
- Do not expose the private base table to `anon`.
- Customer options should be a safe, explicitly selected projection/RPC after its authorization model is reviewed; never expose private table columns.
- Admin checks must include both `private.current_mfa_role() = 'super_admin'` and `auth.jwt()->>'aal' = 'aal2'`.
- The current live provider/admin policies do not consistently enforce AAL2; harden them only in a separate reviewed change after mapping existing application access paths.
- Avoid broad table-level REVOKE statements until all table and column grants and app query dependencies have been mapped.

## 6. Customer display eligibility

A method may appear to customers only when all conditions are true:
1. Agent profile is verified and active.
2. Provider approval status is approved.
3. A matching `partner_services` row exists for the method's provider, country and service.
4. Provider service is enabled and not a demo service.
5. Method verification status is verified.
6. Method is customer-visible by explicit authorized action.
7. The display response contains only approved safe fields.

If any condition fails, hide the method and show an appropriate non-sensitive status to the agent/admin. Never label an untested API as connected or live.

## 7. Candidate SQL shape — intentionally incomplete

This is a conceptual shape only. It omits actual SQL, RLS policies, grants, triggers, RPCs and public projections because the live schema and security preconditions are not yet cleared. It must not be executed:

```sql
-- DESIGN ONLY — NOT A MIGRATION — DO NOT RUN.
-- Create public.mfa_agent_payment_methods using the Phase A fields above.
-- Create public.mfa_agent_payment_method_events as append-only history.
-- Enable RLS on both tables.
-- Grant authenticated agents only the minimum read/insert operations.
-- No anon access to either private base table.
-- No agent update/delete access to event history.
-- Implement verification through a narrow Super Admin + AAL2 audited workflow.
-- Do not add private account identifier columns until encryption/key management is approved.
```

## 8. Existing database blockers that remain

The read-only audit recorded these facts:
- Live `service_requests` has a CHECK constraint requiring `demo_only = true`; its customer INSERT policy also requires `demo_only = true`. It cannot be treated as a real/non-demo service workflow without a separately approved redesign.
- Live `public_agent_directory` lacks `payment_networks`, `is_online`, `public_phone` and `public_email`.
- Existing branch migration `20261101133000_mfa_public_directory_online_presence.sql` changes directory sync and adds columns; it must not be replayed blindly.
- Existing provider policies and broad table grants need a dependency-aware least-privilege review.
- The live migration history and branch migration files differ; reconcile object-by-object rather than replaying the entire folder.
- Backup / restore point availability remains UNVERIFIED. ACTIVE_HEALTHY is not proof of backup.

No legacy DEMO rows, defaults, checks or constraints should be deleted or changed as part of this candidate. Prior read-only counts were zero for the audited DEMO row categories, but that does not authorize schema cleanup.

## 9. Acceptance tests before any release

- Agent A can create a pending, hidden method for Agent A.
- Agent A cannot create a method for Agent B.
- Agent A cannot approve or expose their own method.
- Agent A cannot read Agent B's private method or events.
- Customer cannot query either private base table.
- Customer sees only safe fields for verified, visible methods when agent, provider and country service are all approved/enabled.
- Suspended provider or agent immediately removes methods from customer options.
- Admin without AAL2 cannot verify or expose a method.
- Super Admin with AAL2 can verify/reject/suspend through audited action.
- Event history is append-only.
- No private identifier appears in public directory, logs, events, browser payloads or Git history.
- No fake provider/API success is shown.
- Trust / Capital / Commission V1 remains simulation-only; no funds held/released and commissions remain non-payable.
- No MFA wallet, custody, escrow, payment execution or payout is introduced.

Required technical validation: disposable-database migration test, SQL lint/parse, RLS adversarial tests, grants audit, TypeScript checks, lint, production build, browser/mobile QA and backup/restore verification.

## 10. Work completed in this continuation

- Existing reconciliation draft was read before adding this document.
- This candidate is documentation only and is kept outside the migrations directory.
- No Supabase branch was created (the quoted hourly cost was declined).
- No SQL was executed.
- No Supabase schema, data, grants, policies or migration history changed.
- No production deployment or merge occurred.

## 11. Next safe sequence

1. Finish read-only inventory of provider table grants, column grants, indexes, constraints and application query paths.
2. Confirm backup/restore through the Supabase dashboard/provider workflow when affordable.
3. Decide the Phase A provider/method taxonomy and whether multiple methods per provider are allowed.
4. Prepare exact SQL and rollback notes only after the preceding review.
5. Test against a disposable local database/schema snapshot; do not use production.
6. Implement agent and admin UI only after the database contract is approved.
7. Obtain separate approval before any database execution or production release.
