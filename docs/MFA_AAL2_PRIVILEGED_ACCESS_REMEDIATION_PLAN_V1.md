# MFA Database AAL2 Privileged-Access Remediation Plan V1

**Date:** 2026-12-18  
**Project ref:** `cabmexujxoosoymsahou`  
**Branch:** `feature/agent-trust-capital-commission-v1`  
**Status:** Read-only policy inventory and remediation design. Not an executable migration.

## 1. Objective

Require both:
1. authenticated identity with a current JWT AAL claim of `aal2`; and
2. a database profile whose role is `super_admin`

for every privileged Super Admin operation performed through the Supabase Data API or RPC.

Do not rely on the Admin page redirect or client-side role checks as the security boundary. Do not block normal Customer and Agent self-service access.

## 2. Live policy inventory

The live `pg_policies` inspection found Super Admin access policies using `private.current_mfa_role() = 'super_admin'` without an AAL2 predicate. The helper itself only reads `public.profiles.role` for `auth.uid()` and is SECURITY DEFINER.

### Policies needing AAL2 review / enforcement

| Table | Policy | Command | Access pattern |
|---|---|---:|---|
| `agent_profiles` | `agent_profiles_admin_or_owner_read` | SELECT | Admin OR owner |
| `agent_service_listings` | `agent_listings_admin_all` | ALL | Admin |
| `agent_service_listings` | `agent_listings_read_published` | SELECT | Published OR owner OR Admin |
| `agent_verification_events` | `verification_admin_insert` | INSERT | Admin |
| `agent_verification_events` | `verification_admin_read` | SELECT | Admin |
| `audit_logs` | `audit_admin_read` | SELECT | Admin |
| `business_partners` | `partners_admin_all` | ALL | Admin |
| `partner_confirmations` | `confirmations_admin_all` | ALL | Admin |
| `partner_confirmations` | `confirmations_participant_read` | SELECT | Requester OR assigned agent OR Admin |
| `partner_services` | `partner_services_admin_all` | ALL | Admin |
| `partner_services` | `partner_services_read_enabled` | SELECT | Enabled OR Admin |
| `payment_partners` | `payment_partners_admin_all` | ALL | Admin |
| `payment_partners` | `payment_partners_read_approved` | SELECT | Approved OR Admin |
| `profiles` | `profiles_read_self_or_admin` | SELECT | Self OR Admin |
| `receipt_records` | `receipts_admin_all` | ALL | Admin |
| `receipt_records` | `receipts_participant_read` | SELECT | Requester OR assigned agent OR Admin |
| `service_disputes` | `disputes_admin_update` | UPDATE | Admin |
| `service_disputes` | `disputes_participant_read` | SELECT | Opener OR assigned agent OR Admin |
| `service_request_events` | `request_events_admin_all` | ALL | Admin |
| `service_request_events` | `request_events_visible_participants` | SELECT | Requester OR assigned agent OR Admin |
| `service_requests` | `service_requests_admin_update` | UPDATE | Admin |
| `service_requests` | `service_requests_customer_read` | SELECT | Requester OR assigned agent OR Admin |
| `support_tickets` | `tickets_admin_update` | UPDATE | Admin |
| `support_tickets` | `tickets_requester_read` | SELECT | Requester OR Admin |

### Existing AAL2 policies already observed

The following existing Super Admin policies directly check JWT `aal = 'aal2'` plus the profile role and should be preserved while reviewing naming/consistency:

- `agent_location_profiles`: `Super admins manage agent locations`
- `country_offices`: `offices_admin_delete`, `offices_admin_insert`, `offices_admin_update`, and the Admin branch of `offices_public_or_admin_read`
- `country_representatives`: `representatives_admin_delete`, `representatives_admin_insert`, `representatives_admin_update`, and the Admin branch of `representatives_public_or_admin_read`
- `global_presence_audit_log`: `Super admins read presence audit` and `Super admins write presence audit`

The Admin branches in mixed participant/public policies must be strengthened without removing the other legitimate branches.

## 3. RPC review

### `mfa_review_agent_application(uuid,text,text,text)`

Live definition already enforces:
- non-null authenticated user;
- `auth.jwt() ->> 'aal' = 'aal2'`;
- caller profile role equals `super_admin`;
- constrained review actions and required reason fields;
- pending/verified state transition rules;
- audit event insertion.

ACL: EXECUTE for `authenticated` and `service_role`; not `anon`. Keep this function's AAL2 and role checks. Add negative and positive tests; do not remove its checks because the caller UI also has a gate.

### `agent_update_service_request(uuid,text,text)`

Live definition requires:
- verified agent profile linked to `auth.uid()`;
- request assigned to that agent and `demo_only = true`;
- allowed status transitions;
- row lock and event insertion.

ACL: EXECUTE for `authenticated` and `service_role`; not `anon`. This is an Agent workflow, not a Super Admin operation. Do not impose Admin AAL2 on ordinary verified-agent updates. Add tests for cross-agent access, unverified/suspended agent, non-demo request, and invalid transition.

### Role helper functions

- `private.current_mfa_role()` is SECURITY DEFINER, has an empty search path, and EXECUTE for `authenticated`. It checks only the profile role, not AAL2.
- `public.current_mfa_role()` is also SECURITY DEFINER but its ACL currently lists only `postgres` and `service_role`; inspected policies reference the private helper. Verify references before considering cleanup.

Do not alter either helper blindly. If a shared AAL2-aware helper is selected, review schema usage, execute grants, SECURITY INVOKER/DEFINER choice, pinned search path, ownership and caller semantics first. A direct policy predicate may be preferable where it is clearer and less privileged.

## 4. Least-privilege observations

Column-level privilege inspection returned:
- Authenticated users have UPDATE on `profiles.full_name` and `profiles.phone`, but not `profiles.role`.
- Authenticated users have UPDATE on selected agent profile presentation/contact fields (for example brand, city, description, online state, languages, logo, phone, region, service address, website and working hours), but not on `agent_profiles.status` or `transaction_enabled`.
- This is a useful least-privilege boundary. Preserve it. Do not grant broad table UPDATE to authenticated users as part of the AAL2 fix.

No user/profile role escalation should be inferred from the self-update policy because the authenticated column-level UPDATE grant for `profiles.role` is absent in the inspected live privileges. Recheck grants in the final pre-migration validation.

## 5. Safe policy design rules

1. Admin-only policies must require AAL2 AND Super Admin role.
2. Mixed access policies must preserve self/requester/assigned-agent/published/approved access branches; only the Admin branch gains the AAL2 predicate.
3. Existing AAL2-protected policies must not be weakened.
4. Do not replace `OR` participant access with an Admin-only predicate.
5. Do not apply Admin AAL2 to Customer/Agent routes or their normal self-service workflows.
6. Avoid broad grants, broad policy rewrites, or unreviewed SECURITY DEFINER helpers.
7. `service_role` bypass behavior is separate from end-user RLS; never expose its secret to a client or user.
8. All policy changes must be additive and migration-history reconciled; no direct dashboard edits.

## 6. Required test matrix before any migration

| Actor / session | Expected result |
|---|---|
| Anonymous | No privileged Admin read/write |
| Customer A, AAL1 | Own profile/support/request data only; no Admin data |
| Customer B, AAL1 | Cannot read Customer A's private rows |
| Verified Agent A, AAL1 | Own agent data and assigned request workflow only |
| Agent B, AAL1 | Cannot read/update Agent A's private or assigned records |
| Suspended/unverified Agent, AAL1 | No verified-agent workflow |
| Super Admin, AAL1 | All privileged Admin policies/RPCs denied |
| Super Admin, AAL2 | Intended Admin policies/RPCs allowed |
| Super Admin, expired/stale AAL2 token | Denied until refreshed session supplies AAL2 |
| Super Admin, AAL2, invalid state transition | RPC rejects invalid transition |
| Service role, server-side only | Existing controlled backend operation; never browser-exposed |

Additional tests:
- requester/assigned-agent SELECT still works when AAL1;
- approved/public directory or public office reads remain public only as currently intended;
- disabled/unapproved provider records remain hidden from non-admin users;
- Admin write is denied at both RLS and RPC boundaries when AAL1;
- profile role and protected agent status cannot be changed by authenticated self-service UPDATE.

## 7. Migration readiness checklist

Before drafting an executable SQL migration:
- obtain and verify a current backup/PITR or documented restore point;
- fetch exact migration files and compare all 13 live migration entries with branch history;
- inspect every policy definition and table grant on the exact current branch head;
- decide direct predicates versus helper function, with a SECURITY DEFINER review;
- write SQL tests or a rollback plan;
- test on a disposable/staging project first;
- obtain explicit owner approval for the migration;
- apply only the minimal reconciled migration, never replay all branch migrations.

## 8. Current decision

**No database mutation is authorized or performed by this document.** The current live database remains unchanged. The next safe code task is to prepare policy SQL and automated negative/positive tests in the feature branch only, then request approval before any live migration.


## 9. Current-head code verification update

The exact current branch-head `src/app/agents/page.tsx` was fetched and inspected after the original V2 audit note. It selects only `id,brand_name,description,country_code,region,city,services,languages,logo_url`, all present in the live `public_agent_directory` table. It logs query errors and renders an explicit unavailable state. Therefore the previously documented public-directory query/schema mismatch is **not an active defect in the current head** and must not be implemented as a schema migration or by exposing private agent fields.

The directory P1 item is closed for the current code/schema pair, subject to runtime smoke testing. The outstanding P1 focus remains database-level AAL2 enforcement for Super Admin policy branches.

## 10. Draft SQL and automated static validation added

The following artifacts were added on this feature branch:

- `docs/MFA_AAL2_PRIVILEGED_ACCESS_REMEDIATION_DRAFT_V1.sql` — policy-only SQL fixture covering 24 currently identified policies. It is intentionally stored under `docs/`, not `supabase/migrations/`, and is not executable deployment history.
- `scripts/validate-mfa-aal2-remediation.py` — static test that parses the SQL with `pglast`, checks the expected 24 policy names, verifies every created policy contains both the AAL2 and Super Admin role predicates, checks that mixed self/participant policies retain an `auth.uid()` branch, and rejects non-policy mutation statements.
- `.github/workflows/ci.yml` — CI now runs the static policy-draft validator after the existing migration parser. The test makes no database connection.

This is a review fixture, not yet a migration. The policy inventory and draft still require a disposable/staging test with AAL1/AAL2 Customer/Agent/Super Admin identities, exact policy equivalence review, migration-history reconciliation, verified backup/PITR, and explicit approval before any live database change.

The existing `mfa_review_agent_application` and `agent_update_service_request` RPC bodies were not modified. Existing AAL2 country-office, country-representative, agent-location and global-presence policies were not weakened. The demo-only request constraint remains intact.
