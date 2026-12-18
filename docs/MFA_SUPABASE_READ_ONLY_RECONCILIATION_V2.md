# MFA Supabase Read-Only Reconciliation V2

**Date:** 2026-12-18  
**Project:** `money-flow-agency`  
**Project ref:** `cabmexujxoosoymsahou`  
**Branch context:** `feature/agent-trust-capital-commission-v1`  
**Scope:** Read-only live database reconciliation. No SQL writes, migrations, project settings changes, deployments, merges, or branch rewrites were performed.

## 1. Project health and migration history

- Supabase project status returned **ACTIVE_HEALTHY**.
- Database engine: PostgreSQL 17; reported version `17.11.0.011`.
- Live migration history returned **13 applied migrations**, from `20261031140915 mfa_foundation_v1` through `20261101104628 mfa_agent_application_review_rpc_v1`.
- This is not the same as the previously documented branch migration inventory (18 files). Do not replay branch migrations wholesale. Reconcile each unapplied migration against the live schema and intended feature branch before any database change.
- Backup availability/restore point was not inspected by the available read-only calls. Treat backup readiness as **unverified**, not confirmed.

## 2. Public schema inventory

The live `public` schema returned **19 tables**. All 19 reported RLS enabled:

`agent_location_profiles`, `agent_profiles`, `agent_service_listings`, `agent_verification_events`, `audit_logs`, `business_partners`, `country_offices`, `country_representatives`, `global_presence_audit_log`, `partner_confirmations`, `partner_services`, `payment_partners`, `profiles`, `public_agent_directory`, `receipt_records`, `service_disputes`, `service_request_events`, `service_requests`, `support_tickets`.

No dedicated live public tables for a full agent capital ledger, payable commission ledger, Banking Agency, Bank-to-Bank / Bank-to-Mobile / Mobile-to-Bank execution, Share Trading, or escrow funds custody were present in this 19-table inventory. This confirms those are not complete live database modules in this project snapshot; it does not rule out specifications or code elsewhere in the repository.

## 3. Confirmed application/schema mismatch: public agent directory

The live `public.public_agent_directory` is a regular table with RLS enabled and a public SELECT policy for `anon` and `authenticated`.

Its live columns are:
- `id`, `brand_name`, `description`, `country_code`, `region`, `city`
- `services`, `languages`, `logo_url`, `synced_at`

**Correction from exact current-head source verification:** the current `src/app/agents/page.tsx` (blob `abe7caa3e9735c3b4f2e71e52ff8c67346a2ced2`) selects only the nine live columns listed above: `id,brand_name,description,country_code,region,city,services,languages,logo_url`. It does not select `is_online`, `payment_networks`, `public_phone`, or `public_email`. Therefore the previously reported directory SELECT/schema mismatch is **not present in the current branch-head page**. The live table still lacks those optional fields, but the current query aligns with the schema.

The page also logs query errors and sets an unavailable state rather than presenting an error as a successful empty search. Keep this behavior. Do not add private agent profile contact fields to the public directory without explicit consent and a separately reviewed public projection.

## 4. RLS and privileged access findings

### 4.1 Positive controls confirmed

- RLS is enabled on all 19 inventoried public tables.
- `support_tickets` customer INSERT policy requires `requester_id = auth.uid()`.
- `support_tickets` requester SELECT policy limits customers to their own tickets; Super Admin can read.
- Customer service-request INSERT policy requires the authenticated requester, no pre-assigned agent, submitted status, and `demo_only = true`. This is consistent with the current disabled/simulation-only service-request boundary.
- `agent_update_service_request` is executable by authenticated users but its function body requires a verified agent, a request assigned to that agent, and `demo_only = true`; it validates status transitions and writes an event.
- `mfa_review_agent_application` checks authenticated identity, JWT AAL2, and the caller's `profiles.role = 'super_admin'` before allowing agent application review. It validates actions and records verification events.

### 4.2 Priority security gap: database admin policies do not themselves enforce AAL2

The live `private.current_mfa_role()` helper is SECURITY DEFINER and returns the caller's profile role based on `auth.uid()`. It does **not** check the JWT AAL claim.

Several privileged RLS policies rely on this helper for Super Admin access, including policies on:
- `payment_partners`
- `partner_services`
- `partner_confirmations`
- `receipt_records`
- `service_requests`
- `support_tickets`
- agent location/listing administration

The `/admin` page's AAL2 gate is useful UI/server-route protection, but it is not a substitute for database-level authorization. A Super Admin session at AAL1 may still satisfy policies that only test the profile role if it directly accesses the Data API.

**Priority:** P1 security remediation. Design and test a database-level AAL2 condition for privileged policies and RPCs, preserving non-admin customer/agent access. Do not apply a broad replacement until each policy's intended access model is tested.

### 4.3 SECURITY DEFINER RPCs and linter warnings

Supabase reports two warnings for authenticated execution of SECURITY DEFINER functions:
- `public.agent_update_service_request(uuid,text,text)`
- `public.mfa_review_agent_application(uuid,text,text,text)`

The live ACLs grant EXECUTE to `authenticated` and `service_role`, not `anon`. Both functions have an empty search path. The review function contains explicit AAL2 and Super Admin checks; the agent function contains verified-agent, assignment, and demo-only checks.

These warnings are not proof of an exploitable bypass. Keep them open for function-by-function review and negative tests. Do not revoke access or change SECURITY DEFINER status blindly, because that could break the intended RPC workflow.

A second `public.current_mfa_role()` SECURITY DEFINER helper also exists in the public schema. The inspected policies reference `private.current_mfa_role()`; verify whether the public helper is still used before considering any cleanup.

## 5. Supabase issues/advisors snapshot

The live issues check completed for security, performance, and health categories and returned:

- **1 security warning:** Leaked Password Protection is disabled. Enable it through the Supabase Auth security settings after owner review and a user-impact check.
- **2 SECURITY DEFINER warnings:** described above.
- **12 multiple-permissive-policy performance findings:** overlapping policies exist on several tables. These are performance/maintainability findings, not automatic evidence of data leakage. Consolidate only after policy equivalence tests.
- **29 unused-index informational findings:** do not drop indexes solely because the current usage counters show no use; the project may have low or no workload. Reassess after representative traffic.

No schema or policy change was made in response to these findings.

## 6. Payment and demo boundaries

Live schema confirms:
- `payment_partners.integration_mode` supports `directory_only`, `hosted_handoff`, `api_sandbox`, and `api_production`; partner approval is separately represented.
- `partner_services.enabled` defaults false, while `demo_available` defaults true.
- Customer service-request insertion remains constrained to `demo_only = true`.

These are catalogue/workflow foundations, not proof of a provider contract, API credential, live corridor, debit authorization, credit confirmation, or settlement. Do not activate real payment execution or present a simulated receipt as a completed transfer.

## 7. Ordered remediation plan (proposal only)

1. **P1 — Privileged RLS AAL2 gap:** map every policy and RPC that grants Super Admin access; design a database-level AAL2 gate; add tests for Super Admin AAL1 denial, Super Admin AAL2 success, and customer/agent isolation.
2. **P1 — Directory mismatch:** align the directory SELECT projection with live columns and explicit public-consent rules; verify the public page query against the live schema.
3. **P1 — Auth hardening:** review and enable Leaked Password Protection in Auth settings.
4. **P1 — RPC security tests:** negative-test both SECURITY DEFINER RPCs and inspect whether the public role helper is still needed.
5. **P2 — RLS policy consolidation:** address the 12 overlapping-policy findings only after proving equivalent access behavior.
6. **P2 — Migration reconciliation:** compare each of the 13 live migrations with branch migration files and schema state; verify backups before proposing any migration.
7. **Later — Missing product modules:** capital/commission ledgers, banking corridors, share-trading workflows and escrow coordination require separate scoped designs and approvals. No funds custody, live payment execution, broker/exchange activity, or settlement claims are enabled by this audit.

## 8. Change log and safety statement

- Read-only calls only: project status, migration listing, public table inventory, catalog/policy/function inspection, and Supabase issues.
- No INSERT, UPDATE, DELETE, DDL, migration, restore, pause, settings update, secret retrieval, deployment, PR merge, or branch rewrite.
- MFA remains technically separate from CFG. No CFG database access or CFG balance authority was introduced.
- This document is an audit snapshot, not a claim that MFA is production-ready.
