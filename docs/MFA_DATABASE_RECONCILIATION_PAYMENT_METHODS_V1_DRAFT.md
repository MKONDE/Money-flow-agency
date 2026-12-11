# MFA Database Reconciliation & Agent Payment Methods V1 — Draft

Status: DESIGN DRAFT — NOT APPROVED FOR DATABASE EXECUTION  
Repository: MKONDE/Money-flow-agency  
Branch: feature/agent-trust-capital-commission-v1  
Live / production changes: NONE

> Developer handoff draft only. SQL below is a candidate design. Do not run it against Supabase or convert it into an applied migration until the preflight gates are complete and the owner separately approves execution.

## 1. Product boundaries

MFA is an independent global agent directory, service coordination and agent-trust platform. It is not a bank, wallet, payment processor, custodian or escrow provider. MFA must not receive, hold, route, transfer or release customer funds.

Payment Methods V1 records external payment methods an agent says they support. It may display verified methods and safe public metadata. It does not execute payments or confirm receipt of money.

- No MFA coin or wallet.
- CFG and JAKAY PESA / JKG remain external systems or partners.
- A provider listing does not mean its API is integrated.
- Unsupported services show Pending Verification or Not Enabled.
- Preserve Trust / Capital / Commission V1 safeguards: simulation-only tracking, no funds held or released, commissions non-payable.
- No production deployment, main merge, destructive cleanup or live migration is authorized by this draft.

## 2. Live Supabase facts verified read-only

Project ref: cabmexujxoosoymsahou; region EU Central; status reported ACTIVE_HEALTHY.

Existing relevant tables:
- public.payment_partners
- public.partner_services
- public.partner_confirmations
- public.agent_profiles
- public.public_agent_directory
- public.service_requests

Verified existing columns include:
- agent_profiles.payment_networks text[] NOT NULL DEFAULT '{}'
- payment_partners: display_name, partner_category, country_code, website_url, integration_mode, approval_status
- partner_services: partner_id, service_code, service_name, service_category, country_code, enabled, demo_available
- public_agent_directory currently lacks payment_networks, is_online, public_phone and public_email, although the later branch migration expects them.

### Migration history

Live migration history reports 13 versions, ending at 20261101104628 mfa_agent_application_review_rpc_v1.

Later branch migrations (including 120000, 130000, 131000, 131500, 132000, 133000 and later Trust / CFG / referral migrations) are not represented in live migration history. This does not prove their SQL was never run manually or partially. Compare actual objects and definitions before reconciling history. Never blindly replay the migration directory.

### Functions and triggers

- private.current_mfa_role() exists as SECURITY DEFINER, fixed empty search_path, reading the caller role from public.profiles.
- public.sync_public_agent_directory() exists as SECURITY DEFINER. Its live definition syncs a subset of verified agent fields.
- agent_profiles has an updated-at trigger and public-directory synchronization trigger.
- Branch migration 20261101133000_mfa_public_directory_online_presence.sql replaces that sync function and adds columns, consent handling, triggers and backfill. Those changes are not reflected in the live directory schema. Do not replay before checking prerequisites and drift.

### RLS and grants observations

- RLS is enabled on inspected provider/payment tables.
- payment_partners has approved-provider read and Super Admin policies.
- partner_services has enabled-service read and Super Admin policies.
- public_agent_directory has a public read policy.
- Existing admin policies on payment_partners and partner_services check private.current_mfa_role()='super_admin' but inspected policies do not themselves require JWT AAL2.
- Read-only privilege inspection reported table-level INSERT/UPDATE/DELETE grants to anon on payment_partners, partner_services and public_agent_directory. Current RLS policies do not provide anon write rows, but broad table grants are unnecessary and should be reviewed.
- RLS and grants must both be restrictive.
- Trust & Capital migration policies provide a useful precedent for Super Admin + AAL2 checks.

### Legacy DEMO schema remnants

Live defaults still include:
- partner_services.demo_available = true
- partner_confirmations.confirmation_type = 'demo'
- service_requests.demo_only = true

These are legacy schema indicators, not authorization to delete records or change defaults immediately. Inventory rows, constraints, functions, RLS and application consumers first. No records were deleted or changed during this audit.

## 3. Reconciliation blockers and preflight

Before any executable migration is prepared:

1. Capture and verify a Supabase backup / restore point. A backup has not yet been confirmed.
2. Export exact live definitions for relevant tables, constraints, indexes, policies, grants, functions and triggers.
3. Compare each branch migration with live objects, including manually or partially applied SQL.
4. Verify exact branch head and migration directory contents.
5. Review foreign keys and application dependencies for payment_partners, partner_services, agent_profiles, public_agent_directory and service workflows.
6. Decide treatment of DEMO remnants only after row counts and consumers are known.
7. Test candidate SQL against a disposable database cloned from a verified schema snapshot.
8. Obtain separate owner approval before any live migration.

## 4. Payment Methods V1 design

Reuse payment_partners as the provider catalog and partner_services for provider service / country availability. Keep agent_profiles.payment_networks for backward compatibility and existing directory filtering. Do not put account numbers or credentials into that array.

Proposed additive objects:

### 4.1 public.mfa_agent_payment_methods

One row per agent-owned external method:
- id UUID primary key
- agent_id UUID referencing public.agent_profiles(id)
- payment_partner_id UUID referencing public.payment_partners(id)
- method_label, method_type
- country_code CHAR(2), currency_code CHAR(3)
- account_holder_name (private)
- encrypted_account_identifier (ciphertext only; never raw account number)
- account_identifier_last4 (optional display-safe suffix)
- business_name (private unless separately consented)
- verification_status: pending / verified / rejected / suspended
- verification_reason (private)
- customer_visible BOOLEAN default false
- is_default BOOLEAN default false
- created_at, updated_at

Encryption gate: Do not implement account submission until server-side encryption and key management are selected (managed KMS / Vault or equivalent), with keys never exposed to browser clients. If encryption is not ready, block full account identifier storage.

### 4.2 public.mfa_agent_payment_method_events

Append-only verification and change history:
- event id, payment method id, actor id, event type
- previous status, new status, reason, evidence reference
- created timestamp

Agents may read their own events. Admin reads and verification writes require Super Admin + AAL2. Agents must not update/delete event history.

### 4.3 Customer display

Customer-facing reads return only verified, active, customer-visible methods belonging to verified agents and approved providers. Return safe display fields only: provider label, method type, country, currency, masked suffix and approved public business label.

Never expose ciphertext, full account identifiers, verification evidence or private notes. No payment-execution endpoint. Choosing or viewing a method is informational only.

## 5. Candidate SQL shape — review only, not executable

This illustrates the additive table boundary. It intentionally omits policies, grants, encryption functions, triggers and RPCs until key management and live-schema reconciliation are complete.

~~~sql
-- DESIGN ONLY. DO NOT RUN.
create table public.mfa_agent_payment_methods (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agent_profiles(id) on delete restrict,
  payment_partner_id uuid not null references public.payment_partners(id) on delete restrict,
  method_label text not null,
  method_type text not null,
  country_code char(2) not null,
  currency_code char(3) not null,
  account_holder_name text,
  encrypted_account_identifier text,
  account_identifier_last4 char(4),
  business_name text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected','suspended')),
  verification_reason text,
  customer_visible boolean not null default false,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mfa_payment_method_label_nonempty check (length(trim(method_label)) > 0),
  constraint mfa_payment_method_country_format check (country_code ~ '^[A-Z]{2}$'),
  constraint mfa_payment_method_currency_format check (currency_code ~ '^[A-Z]{3}$'),
  constraint mfa_payment_method_verified_visibility check
    (customer_visible = false or verification_status = 'verified')
);

create index mfa_agent_payment_methods_agent_idx
  on public.mfa_agent_payment_methods(agent_id);
create index mfa_agent_payment_methods_provider_idx
  on public.mfa_agent_payment_methods(payment_partner_id);
create index mfa_agent_payment_methods_public_lookup_idx
  on public.mfa_agent_payment_methods(country_code, currency_code, verification_status)
  where customer_visible = true and verification_status = 'verified';
~~~

Decisions required before migration:
- Whether one provider row can cover multiple countries.
- Supported currency list and country/currency validation source.
- Whether one default method is allowed per country/currency (add a partial unique index only after confirming the rule).
- Separate consent for displaying account-holder or business names.
- Whether ON DELETE RESTRICT matches agent/provider lifecycle.
- Admin verification through a narrowly scoped SECURITY DEFINER RPC or carefully granted update path.
- Safe customer-facing view/RPC returning selected columns only.

## 6. RLS and least-privilege requirements

| Actor | Required access |
|---|---|
| Agent owner | Read own methods; insert own pending method; edit limited descriptive fields while pending |
| Other agent | No read or write |
| Customer | Read safe projection for verified, visible methods only |
| Admin | Review / update verification only with Super Admin + AAL2 |
| Anonymous visitor | No access to private base table; safe public projection only if approved |

Required controls:
- Enable RLS on both new tables.
- Revoke broad default privileges from PUBLIC / anon / authenticated, then grant only required operations.
- Use column-level grants to prevent agents changing ownership, provider, verification state, visibility, ciphertext or audit fields.
- Agent insert policy requires agent_profiles.user_id = auth.uid(), pending status, customer_visible=false and is_default=false.
- Agent update must not change agent_id, verification state, visibility or encrypted identifier; sensitive edits require re-verification.
- Admin policies / RPCs require both private.current_mfa_role()='super_admin' and auth.jwt()->>'aal'='aal2'.
- Customer/public reads must not expose the private base table.
- Never reuse public_agent_directory's broad public read policy for payment account details.

## 7. Provider catalog hardening

For payment_partners and partner_services:
1. Retain existing IDs and provider records.
2. Review and reduce unnecessary anon INSERT / UPDATE / DELETE table grants.
3. Preserve public read only for intentionally approved safe catalog fields.
4. Require Super Admin + AAL2 for provider approval, suspension, category or integration-mode changes.
5. Keep integration modes explicit: directory-only, manual/informational, API pending, API enabled (only after real integration tests).
6. Separate provider approval from technical integration status.
7. Keep enabled=false unless service is genuinely supported and approved.
8. Do not seed fake active providers or fake verification records.

Exact REVOKE / GRANT statements require a complete inventory of table grants, column grants and dependent application queries. Do not apply a blanket REVOKE that silently breaks existing read paths.

## 8. Public directory reconciliation

Migration 20261101133000_mfa_public_directory_online_presence.sql is a reference, not a migration to replay blindly. Before adopting it:
- Confirm every referenced agent_profiles column exists.
- Confirm existing trigger definition and event list.
- Check logo URL constraint against existing data.
- Confirm public contact consent defaults false.
- Ensure public directory exposes only explicitly consented contact data.
- Verify trigger ownership, SECURITY DEFINER privileges and fixed search_path.
- Dry-run backfill row comparison before writing.
- Never synchronize private account identifiers into the public directory.

## 9. DEMO-remnant reconciliation

No deletion or bulk update is proposed. Inventory and classify existing records first. Determine whether demo_only and demo_available are referenced by functions, constraints, RLS, application code or support workflows. Historical rows may need retention. Any later default change requires compatibility tests and explicit approval. Do not change simulation_only=true protections in Trust / Capital / Commission.

## 10. Security and acceptance tests

| Test | Expected result |
|---|---|
| Agent creates own method | Allowed; pending and hidden |
| Agent creates method for another agent | Denied |
| Agent changes verification status | Denied |
| Agent reads another agent's private method | Denied |
| Customer reads pending / rejected / suspended method | Denied |
| Customer reads verified but hidden method | Denied |
| Customer reads verified visible method | Safe projection only |
| Anonymous reads private base table | Denied |
| Admin without AAL2 approves method | Denied |
| Super Admin with AAL2 approves method | Allowed and audited |
| Provider suspended | Methods disappear from customer options |
| Country/currency mismatch | Rejected |
| Cross-agent RLS test | No data leakage |
| Trust / Capital / Commission V1 | Simulation and non-payable safeguards unchanged |
| Escrow | No funds held or released |
| Legacy DEMO records | Preserved until reviewed |

Required validation: SQL parse / lint, disposable DB migration test, RLS adversarial tests, TypeScript checks, lint, production build, browser/mobile QA and backup/restore verification.

## 11. Work status

| Item | Status |
|---|---|
| Live relevant schema inventory | Read-only inspection completed |
| Live migration history | Read-only inspection completed |
| Relevant RLS policies and selected grants | Read-only inspection completed |
| Relevant functions and triggers | Read-only inspection completed |
| Reconciliation findings | Documented |
| Payment Methods V1 design | Drafted |
| Executable migration | Not created |
| Supabase changes | None |
| Production changes | None |
| Data deletion / cleanup | None |
| CI / browser tests for this draft | Not run |

## 12. Recommended implementation sequence

1. Complete live grants / constraints / indexes / dependencies inventory and verify backup availability.
2. Reconcile missing branch migrations against live objects one by one; never replay wholesale.
3. Finalize encryption / key management and public-display consent rules.
4. Write a new additive migration with explicit preconditions and rollback notes.
5. Test migration and RLS on a disposable schema snapshot.
6. Implement Agent Payment Methods UI and Admin verification workflow.
7. Add safe Customer Payment Options projection.
8. Run full test matrix and update developer handoff pack.
9. Request separate owner approval before applying anything to live Supabase or production.


## 13. Database Pre-Migration Audit — 2026-12-11 (read-only)

Project status was rechecked as ACTIVE_HEALTHY on PostgreSQL 17.11.0.011, EU Central. Live migration history still contains 13 entries and ends at 20261101104628. No migration was applied.

### Exact live schema findings

- `agent_profiles`: RLS enabled; primary key `id`; unique `user_id` and `slug`; `payment_networks text[] NOT NULL DEFAULT '{}'`; `status` check allows pending / verified / suspended / rejected; `transaction_enabled boolean NOT NULL DEFAULT false`.
- `payment_partners`: RLS enabled; primary key `id`; checks constrain integration_mode to directory_only / hosted_handoff / api_sandbox / api_production and approval_status to pending / under_review / approved / suspended. No country/category unique constraint was found.
- `partner_services`: RLS enabled; primary key `id`; unique `(partner_id, service_code, country_code)`; FK to payment_partners with ON DELETE RESTRICT; `enabled DEFAULT false`; `demo_available DEFAULT true`.
- `partner_confirmations`: RLS enabled; primary key `id`; request and partner FKs use ON DELETE RESTRICT; `confirmation_type DEFAULT 'demo'` and check permits demo / provider_callback / manual_reference.
- `public_agent_directory`: RLS enabled; primary key and FK to agent_profiles(id) with ON DELETE CASCADE. Live columns are limited to id, brand_name, description, country_code, region, city, services, languages, logo_url, synced_at. It does not have payment_networks, is_online, public_phone or public_email.
- `service_requests`: RLS enabled; unique reference_code; indexes on requester+created, assigned_agent+status+created, and partner_service_id. Important: the live CHECK constraint requires `demo_only = true`, and customer INSERT RLS also requires `demo_only = true`. This is a hard blocker for treating this workflow as a real/non-demo service workflow. Do not remove or alter this check without a separately approved product/security design.
- No `mfa_agent_payment_methods` or `mfa_agent_payment_method_events` tables currently exist.

### Live row inventory

Read-only COUNT(*) checks returned zero rows for:
- partner_services where demo_available = true
- partner_confirmations where confirmation_type = 'demo'
- service_requests where demo_only = true
- service_requests where demo_only = false

These are counts only; no row data was exposed or changed. Defaults and CHECK constraints still preserve legacy DEMO behavior even though these four inventories currently return zero.

### RLS policy findings

- `agent_profiles`: owner update policy uses both USING and WITH CHECK for user_id = auth.uid(); admin-or-owner read policy allows super_admin or owner.
- `payment_partners`: admin ALL and approved-provider read policies check private.current_mfa_role()='super_admin' but do not require AAL2 in the policy expression.
- `partner_services`: admin ALL and enabled-service read policies likewise do not require AAL2 in the policy expression.
- `partner_confirmations`: admin ALL policy is role-only; participant read derives access through the associated service request and its requester/assigned agent.
- `business_partners`: admin ALL policy is role-only.
- `public_agent_directory`: public SELECT policy uses true.
- `service_requests`: customer insert requires requester_id=auth.uid(), assigned_agent_id IS NULL, request_status='submitted', demo_only=true; read policy allows requester, Super Admin, or assigned agent; admin update policy checks role only.
- RLS is enabled on these tables, but FORCE ROW LEVEL SECURITY is false. This is not automatically a defect for Supabase's privileged service roles, but table-owner/BYPASSRLS behavior must be considered in security tests.

### Functions and trigger security

- `private.current_mfa_role()`: SECURITY DEFINER, owner postgres, fixed empty search_path, EXECUTE granted to authenticated (and postgres); reads role by auth.uid().
- A separate `public.current_mfa_role()` also exists as SECURITY DEFINER with search_path=public; its ACL reports postgres and service_role only. Do not call it from client policies.
- `public.sync_public_agent_directory()`: SECURITY DEFINER, owner postgres, fixed empty search_path; ACL reports postgres and service_role. Current body copies only the existing safe directory fields for verified agents and deletes directory row when agent is not verified.
- `public.set_updated_at()`: SECURITY INVOKER (not SECURITY DEFINER), search_path=public; execute ACL includes PUBLIC/anon/authenticated/service_role. It is a trigger helper; review exposure only if called directly.
- `agent_profiles` has BEFORE UPDATE updated_at trigger and AFTER INSERT/UPDATE public-directory sync trigger.

### Table and column privileges

- The full table grant inventory includes broad table-level privileges on some provider/public tables for anon and authenticated. RLS currently limits row access, but least-privilege grants should be tightened only after mapping actual API/client read paths.
- Column-level privilege inventory is extensive and was inspected. Do not apply blanket REVOKE statements; preserve required SELECT/INSERT/UPDATE column grants and verify each dependent application query.
- For the new private methods table, explicitly grant only the minimum operations after RLS policies and safe projections are finalized. Never grant anon access to the private base table.

### Backup / restore gate

The connected Supabase toolset exposed project status, migrations, schema/table inspection and SQL inspection, but no project backup inventory or restore-point verification action. Therefore backup availability and restore readiness remain **UNVERIFIED**. A project status of ACTIVE_HEALTHY is not proof of a backup. Obtain and verify a provider dashboard backup/PITR restore point and document the restore procedure before any live schema change.

### Audit conclusion / blockers

1. Do not implement payment-method account identifiers until server-side encryption and key management are selected and tested.
2. Do not treat service_requests as live non-demo workflow: its CHECK and RLS require demo_only=true.
3. Do not replay migration 20261101133000 wholesale; live directory shape and sync function differ.
4. Review provider/admin RLS for AAL2 enforcement and exact grants, but only after application access paths are mapped.
5. Backup/restore point remains unverified.
6. The four legacy DEMO row counts are zero, but schema defaults/checks remain; no cleanup or schema changes are authorized.

No SQL writes, DDL, grants, policy changes, migrations, data edits, deletions, or production changes were performed during this audit.

End of draft. No live database command or production mutation is authorized by this document.
