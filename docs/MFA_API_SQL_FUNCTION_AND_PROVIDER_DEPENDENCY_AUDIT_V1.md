# MFA API, SQL Function and Provider Dependency Audit V1
Status: READ-ONLY AUDIT / NO EXECUTION
Repository: `MKONDE/Money-flow-agency`
Branch: `feature/agent-trust-capital-commission-v1`

## 1. Repository route inventory
A recursive Git tree inventory of this branch found:
- One Next.js route handler: `src/app/auth/callback/route.ts`.
- No `src/app/api/**/route.ts` API endpoints.
- No `supabase/functions/**` Edge Functions.
- One actual server-action module: `src/app/admin/actions.ts`.
- The agent tracking component `src/app/agent/AgentTrackedTransactions.tsx` is a client component, not a server action.

The auth callback exchanges an authentication code, reads the user's role and agent profile, and redirects to the appropriate portal. It does not call provider tables or perform payment operations.

## 2. SQL function / workflow map
Focused review of the 18 migration files in the branch identified these relevant function families:
- Foundation: `public.current_mfa_role()`, `private.current_mfa_role()`, user/profile bootstrap and updated-at helpers.
- Agent verification: `public.mfa_review_agent_application` (AAL2 + Super Admin guarded; verification event/audit log; transaction_enabled remains false).
- Agent tracking: trigger-enforced status transitions, agent ownership, exposure checks, dispute workflows and tracking history. The transaction model enforces `simulation_only=true`.
- Legacy service requests: `public.agent_update_service_request` and a private guard. The code/migration preserves demo-only service request behavior; the live DB audit confirms its CHECK and customer INSERT policy require `demo_only=true`.
- CFG supply and referrals: guarded submit/review/settings RPCs; these are not provider payment integrations.
- Public directory: `public.sync_public_agent_directory()` trigger function synchronizes a safe projection from verified agent profiles.

No reviewed SQL function provides a public partner API, provider callback receiver, payment account verification, settlement confirmation or funds movement.

## 3. Provider table dependency findings
The focused application tree contains no provider API route or Edge Function. The inspected `/partners` page is informational copy only. The inspected code paths do not query or mutate:
- `payment_partners`
- `partner_services`
- `partner_confirmations`

The only payment network field used in the agent tracking interface is a descriptive `payment_network` label on a simulation-only tracking record. The registration field `agent_profiles.payment_networks` is a list of labels, not a verified private account/payment-method record.

The CFG partner readiness document is a future integration blueprint. It explicitly describes proposed scoped partner API and signed callbacks, not implemented endpoints or credentials.

## 4. Provider policy / migration distinction
- The base foundation migration defines `business_partners` and a role-based admin policy. `business_partners` is not the same table as `payment_partners`.
- `20261101131500_mfa_partner_admin_aal2.sql` updates the `business_partners` admin policy only. It does not harden `payment_partners` or `partner_services`.
- The earlier live read-only audit found role-only admin policies on `payment_partners`, `partner_services` and `partner_confirmations`, plus broad table-level grants. These require a carefully scoped policy/grant review after application read paths are mapped.
- Do not apply broad revokes until all public, authenticated and server-side read paths are mapped and regression-tested.

## 5. Public directory issue remains open
The public directory page requests four columns absent from the live schema: `is_online`, `payment_networks`, `public_phone`, `public_email`. Its catch block suppresses query errors, which can produce a misleading empty-state display. No compatibility migration has been applied.

## 6. Audit completeness and limitations
This was a focused source inventory and file review, not a full formal static-analysis run or live adversarial security test. The recursive tree establishes that no API route or Supabase Edge Function files are present in this branch at the time of inspection. It does not prove that no external provider systems, dashboard configuration, or out-of-repository services exist.

## 7. Recommended sequence
1. Keep current live payment functionality disabled; do not label any provider as integrated merely because it appears in a network list.
2. Complete live schema/policy/grant reconciliation for provider tables.
3. Fix public directory schema compatibility with a narrowly scoped, reviewed plan.
4. Select and test encryption/key management before persisting private agent payment identifiers.
5. Build provider catalog and agent payment-method management as additive modules with private account data, append-only verification events, AAL2 review and safe public projection.
6. Only after separate approval, design partner API/webhook routes with signatures, idempotency, replay prevention, audit logs and sandbox contract tests.
7. Preserve MFA boundaries: no customer funds held or moved, no wallet/ledger, no escrow execution, no payable commission, no production launch without authorization.

## 8. Change record
- Read-only repository tree and source/migration inspection.
- No source code, SQL, migration, database, RLS, grants, data, branch, deployment or production changes.
- No paid Supabase branch was created.
