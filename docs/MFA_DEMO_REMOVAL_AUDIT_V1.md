# MFA DEMO Removal & Product Integrity Audit V1

Date: 2026-12-09  
Repository: MKONDE/Money-flow-agency  
Branch: feature/agent-trust-capital-commission-v1

## Confirmed DEMO remnants and remediation

1. Customer service requests: the old route created `MFA-DEMO-...` references and inserted `demo_only=true`. The route now redirects to Help & Support and the demo component has been removed.
2. Customer transactions: the former workspace inserted `simulation_only=true`. The route now displays an inactive notice and the simulation-only creation component has been removed.
3. Bank-to-bank transfer: `/send-money/bank-transfer` generated a fake `MFA-DEMO` receipt and simulated a transfer. It now redirects to Services; MFA does not execute bank transfers.
4. Customer dashboard: no longer presents simulation-only transaction creation or demo requests as live services.
5. Database: migration `20261101130000_mfa_agent_trust_capital_commission_tables.sql` enforces `simulation_only = true`. This is a deliberate safety barrier until a separately reviewed tracking-only data model exists.
6. Legacy hardening migration references historical `service_requests` / `service_request_events` objects. Retain it as migration history; do not replay, edit, or delete it without verified backup and schema reconciliation.

## Changes made in this cleanup

- Disabled the fake bank-transfer receipt page.
- Removed the old simulation-only customer transaction creation component.
- Removed the old demo service-request component and disabled its route.
- Updated Customer Dashboard copy to accurately describe unavailable functionality.
- Agent transaction list remains limited to records assigned through the existing guarded workflow; current DB constraint prevents creating non-simulation transactions.

## Not yet enabled / not claimed complete

- Real customer support tickets are enabled in the application layer using the existing `support_tickets` table and its requester/admin RLS policies. This is a support case workflow, not a financial transaction or agent service fulfilment workflow.
- A separate agent-assigned service-request fulfilment workflow is not enabled.
- No real transaction execution, money transfer, custody, escrow, or commission payout is an MFA feature.
- Transaction tracking is not currently open for customer-created records because the schema still enforces simulation-only rows.
- Dedicated notifications and customer dispute ownership/RLS have not been fully verified.
- Support-ticket UI changes are committed but have not yet passed a fresh CI run or live browser/database test.
- Existing database demo rows have NOT been deleted.
- No database schema, migration history, RLS policy or production data was changed in this cleanup.

## Repository and CI gates

- Branch: `feature/agent-trust-capital-commission-v1`
- PR #2 remains Draft and unmerged.
- No GitHub Actions run is currently associated with the latest commit (`fa2a57c`).
- Branch compare against main: diverged, 281 commits ahead and 7 behind. Do not merge or deploy until divergence is reviewed and reconciled.

## Next safety gates

1. Verify and retain a database backup/restore point.
2. Read-only reconcile live schema and migration history; never blindly replay migrations.
3. Design the agent-assigned service-request fulfilment workflow and a tracking-only transaction model, separate from payment execution.
4. Review RLS for customer, agent and admin; test privilege escalation and cross-account isolation.
5. Run typecheck, lint, production build, and browser QA on the final branch head.
6. Keep production deployment and main merge blocked pending owner approval.
