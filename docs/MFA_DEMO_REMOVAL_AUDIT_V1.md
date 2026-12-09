# MFA DEMO Removal & Product Integrity Audit V1

Date: 2026-12-09  
Repository: MKONDE/Money-flow-agency  
Branch: feature/agent-trust-capital-commission-v1

## Confirmed DEMO remnants

A branch-level source inspection found the previous DEMO removal was incomplete:

1. `src/app/my-requests/page.tsx` still advertised “Create a demo request”.
2. `src/app/my-requests/CustomerRequests.tsx` generated `MFA-DEMO-...` references, inserted `demo_only=true`, and displayed demo success messages.
3. `src/app/transactions/page.tsx` and its workspace created tracking records with `simulation_only=true`.
4. The transaction migration `20261101130000_mfa_agent_trust_capital_commission_tables.sql` enforces `simulation_only = true` with a database CHECK constraint. Therefore the existing customer transaction creation flow is not a real non-demo workflow, even though it is described as tracking-only.
5. The legacy hardening migration `20261101134000_mfa_legacy_demo_request_security_hardening.sql` still references old `service_requests` / `service_request_events` objects. It is retained as migration history and must not be replayed or removed without backup and schema reconciliation.

## Branch-only corrective changes

- The old customer demo-request route now redirects to Help & Support.
- The DEMO request creation component is removed from the active branch.
- The customer transaction page now shows a clear inactive notice instead of creating simulation-only records.
- The customer dashboard no longer describes demo requests or simulation-only transaction records as live services.
- Agent/admin trust, capital, commission, CFG supply and agent application workflows are not intentionally removed by this cleanup.

## Important limitations

- Existing database demo rows have NOT been deleted.
- No database schema, migration history, RLS policy or production data was changed.
- The simulation-only database constraint remains. Do not enable real customer transaction creation until a reviewed additive migration and access-control tests are completed.
- Notifications are not yet a dedicated notification module.
- Customer-specific disputes and service-request ownership remain unverified against live RLS.
- The transaction tracking page is intentionally paused, not falsely represented as live.

## Repository integrity warning

GitHub compare reports the working branch is 267 commits ahead and 7 commits behind `main` (diverged). Do not merge this branch or deploy it until the divergence is reviewed and reconciled. Existing PR #2 remains Draft.

## Safety gates

1. Confirm a verified database backup/restore point.
2. Reconcile actual live schema and migration history without blindly replaying migrations.
3. Design the real non-demo service-request and tracking data model.
4. Add customer/agent/admin RLS and adversarial role-isolation tests.
5. Run typecheck, lint, production build and browser QA on the final branch head.
6. Keep production deployment and main merge blocked pending owner approval.
