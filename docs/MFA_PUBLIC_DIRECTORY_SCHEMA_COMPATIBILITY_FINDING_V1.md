# MFA Public Agent Directory — Application / Live Schema Compatibility Finding

**Date:** 2026-12-11  
**Branch:** `feature/agent-trust-capital-commission-v1`  
**Status:** Read-only code/schema comparison  
**Changes to application or database:** NONE

## Finding: the public directory page expects columns absent from the audited live directory table

The branch file `src/app/agents/page.tsx` selects these columns from `public_agent_directory`:

`id, brand_name, description, country_code, region, city, services, languages, logo_url, is_online, payment_networks, public_phone, public_email`

The prior live Supabase schema audit found that `public.public_agent_directory` currently contains only:

`id, brand_name, description, country_code, region, city, services, languages, logo_url, synced_at`

Therefore the branch page's select list includes four columns not present in the audited live table:
- `is_online`
- `payment_networks`
- `public_phone`
- `public_email`

The page catches query exceptions silently and then renders the empty-state message (“No matching public agents yet”). This means a schema mismatch can look like there are no approved agents, rather than showing an explicit directory loading error.

## Related branch code paths inspected

### `src/app/agents/page.tsx`
- Reads `public_agent_directory` with the extended column list above.
- If agent rows are returned, separately reads `mfa_agent_trust_badges` for those agent IDs.
- Displays online state, payment network labels and public contact details.
- Does not read private payment account identifiers.

### `src/app/agent/page.tsx`
- Reads `agent_profiles` including `is_online` and `public_contact_consent`.
- Does not select `payment_networks`.
- Does not provide an agent payment-method management workflow.

### `src/app/agent/AgentPresenceToggle.tsx`
- Updates `agent_profiles.is_online` and `agent_profiles.public_contact_consent` directly from the authenticated client.
- This depends on corresponding live columns and correct owner-only column grants/RLS. Confirm those exact live definitions before relying on the controls.

### `src/app/admin/page.tsx` and `src/app/admin/GlobalPresenceWorkspace.tsx`
- Admin workspace reads and updates `country_representatives`, `country_offices`, `agent_location_profiles`, `agent_profiles` and support tables.
- Does not read or manage `payment_partners`, `partner_services` or agent payment-method records.
- Admin page performs a Super Admin role check and AAL2 check before rendering privileged controls.

### `src/app/admin/AgentApplicationReview.tsx`
- Calls the server action `reviewAgentApplication` for approve/reject/request-information/suspend.
- This review action must remain distinct from provider approval and payment-method verification.

## Required safe remediation plan (not executed)

1. Do not run migration `20261101133000_mfa_public_directory_online_presence.sql` wholesale.
2. Compare its exact column additions, trigger replacement, backfill and referenced `agent_profiles` fields with the live definitions.
3. Prepare a minimal additive reconciliation migration only for the confirmed missing public projection fields and safe sync behavior.
4. Preserve explicit public contact consent; private agent payment identifiers must never enter `public_agent_directory`.
5. Decide whether the public directory should fail visibly on query/schema errors instead of silently showing an empty list; implement this only in a reviewed code change.
6. Test the migration, sync trigger, opt-in/out behavior, verified-agent filtering and public SELECT policy on a disposable database snapshot.
7. Do not modify live grants/RLS until all route and server-action dependencies have been inventoried.

## Payment provider dependency map — additional observations

The inspected public directory page reads `payment_networks` from the public directory projection, not directly from `agent_profiles` or `payment_partners`. It renders provider/network labels as text. This is not a verified account method, provider approval, or proof of API integration.

The inspected Agent Portal and Admin Trust/Capital pages still have no dedicated payment-method workflow. `business_partners` is queried in the Trust/Capital admin route but is a separate entity from `payment_partners`.

## Status

- Application files read: `agents/page.tsx`, `agent/page.tsx`, `agent/AgentPresenceToggle.tsx`, `admin/page.tsx`, `admin/GlobalPresenceWorkspace.tsx`, `admin/AgentApplicationReview.tsx`.
- Live schema facts referenced from the previous read-only audit.
- No SQL, DDL, grants, RLS policies, data or application files changed.
- No migration executed.
- No Supabase branch created.
