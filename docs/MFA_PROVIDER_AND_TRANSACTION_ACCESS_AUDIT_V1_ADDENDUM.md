# MFA Provider and Transaction Access Path Audit V1 — Addendum
Status: READ-ONLY CODE REVIEW / NO APPLICATION OR DATABASE CHANGES
Branch reviewed: `feature/agent-trust-capital-commission-v1`
Repository: `MKONDE/Money-flow-agency`

## Scope
This addendum records focused inspection of the current branch's server action, Supabase client setup, agent tracking UI, agent portal query, public directory query, and relevant SQL migrations. It does not claim a complete repository-wide static analysis. GitHub code-search indexing returned no usable matches, so the reviewed files were selected from the recursive branch tree and known call paths.

## Verified application paths

### Agent application review
- `src/app/admin/actions.ts` implements `reviewAgentApplication`.
- It validates UUID/action, requires signed-in user, checks AAL2, checks `profiles.role = super_admin`, then calls `public.mfa_review_agent_application`.
- The matching SQL function in `supabase/migrations/20261101120000_mfa_agent_verification_workflow.sql` is SECURITY DEFINER with fixed empty search_path, independently checks auth.uid(), JWT AAL2 and `private.current_mfa_role()='super_admin'`, locks the agent row, writes verification event and audit log, and always keeps `transaction_enabled=false`.
- This is agent application verification, not payment-provider approval or payment-method verification.

### Supabase client boundary
- `src/lib/supabase/server.ts` uses `@supabase/ssr` with server cookies and the public publishable key.
- `src/lib/supabase/client.ts` uses `createBrowserClient` with the public publishable key.
- No service-role key is exposed in these two client factories. Authorization therefore depends on database RLS and guarded RPCs for these paths.

### Agent tracking path
- `src/app/agent/page.tsx` selects assigned `mfa_transactions` and renders `AgentTrackedTransactions`.
- `src/app/agent/AgentTrackedTransactions.tsx` performs browser-side updates to status and evidence_reference.
- The SQL workflow migration `20261101132000_mfa_agent_trust_capital_commission_workflows.sql` installs a transaction transition trigger that restricts agent progress to PENDING_AGENT → PAYMENT_PENDING → PAYMENT_SUBMITTED, checks verified assigned-agent ownership, prevents agents from changing transaction metadata, and leaves payment confirmation/admin-only transitions outside agent authority.
- The table schema in `20261101130000_mfa_agent_trust_capital_commission_tables.sql` fixes `simulation_only=true`; commission entries are constrained `payable=false`; escrow metadata fixes `funds_held=false` and `release_executed=false`.
- This remains tracking-only; it is not a live payment execution path.

### Public agent directory
- `src/app/agents/page.tsx` selects `is_online,payment_networks,public_phone,public_email` from `public_agent_directory`.
- The latest read-only live-schema audit established that the live table currently contains only `id, brand_name, description, country_code, region, city, services, languages, logo_url, synced_at`.
- Thus the query references four columns absent from the live schema. Its broad catch suppresses the query error, which can make the page appear as an empty directory rather than exposing the schema mismatch.
- Do not apply `20261101133000_mfa_public_directory_online_presence.sql` wholesale: the live migration history/schema drift and prerequisites have not been reconciled. Prepare a narrowly scoped, reviewed compatibility fix only after exact live schema and migration history reconciliation.

## Provider-specific dependency finding
- The inspected server action `reviewAgentApplication` does not touch `payment_partners`, `partner_services`, `partner_confirmations`, or agent payment methods.
- The inspected agent dashboard and public directory code do not provide account-number/payment-method registration, verification, customer selection, or provider onboarding workflows.
- Existing `payment_networks` is a provider/network label list; it is not a private payment-method account record.
- Existing agent verification does not imply payment provider verification.

## Security / policy notes
- `20261101131500_mfa_partner_admin_aal2.sql` hardens `business_partners` admin policy only. It does not establish that all `payment_partners` and `partner_services` policies require AAL2.
- The prior live audit found provider-table admin policies that check the Super Admin role without AAL2 in their expressions, and broad table grants that should be reviewed after mapping actual app read paths.
- The migration `20261101134000_mfa_legacy_demo_request_security_hardening.sql` explicitly preserves demo-only legacy service-request semantics; the live `service_requests` CHECK and customer INSERT policy require `demo_only=true`. Do not convert this path into a real service request workflow without separate approved schema, legal, operational and security design.
- The above provider access and transaction observations are source-code/migration review, not a live RLS penetration test.

## Required next steps (no changes made)
1. Complete focused search of all server actions, route handlers, edge functions, SQL functions, and client components for provider-table references; the connector code-search index did not return results.
2. Reconcile exact live provider policies, grants and schema against migration history before any migration is drafted.
3. Choose and test encryption/KMS/key-management before storing agent account identifiers.
4. Design separate private agent payment methods and append-only verification events; expose only consented safe metadata publicly.
5. Keep all transaction/commission/escrow V1 safety invariants unchanged.
6. Obtain explicit approval before any DDL, migration, data cleanup, test branch with recurring cost, merge, or production action.

## Change log
- Read-only inspection only.
- No repository source code changed.
- No SQL executed; no database, RLS, grant, migration, data, deployment, or production changes.
- No Supabase test branch created and no branch cost incurred.
