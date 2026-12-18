# MFA Banking, Share Trading & Escrow Read-Only Audit V1

**Repository:** MKONDE/Money-flow-agency
**Reviewed branch:** feature/agent-trust-capital-commission-v1
**Reviewed branch head:** 6cb61af9884b570f9bd85fff985d5abce7084bba
**Review type:** Read-only source and documentation audit
**Date:** 2026-12-18

## 1. Owner-approved product direction

MFA is intended to connect small, medium and large entrepreneurs, agents, merchants, banks, payment providers and other financial-service partners through one business and service-coordination platform.

The owner selected option C for Share Trading: Primary market (new company-issued shares), Secondary market (existing shareholders selling), broker-assisted routes through appropriately licensed brokers, direct buyer/seller matching only where legally and operationally permitted, and escrow coordination through an authorized bank or escrow provider where required.

Banking scope includes bank agents and bank-related services. The owner reports that Bank-to-Bank, Bank-to-Mobile, a bank catalogue and bank brands were previously part of the product. These claims must be reconciled against earlier repository history, deployments and external systems before any restoration or replacement.

## 2. Branch inventory findings

The reviewed branch tree contains 139 paths. It contains Agent, Customer, Admin, Partner and Service pages; a Send Money / Bank Transfer route; 18 migration files; provider/payment readiness and reconciliation documents; and Agent Trust, Capital and Commission modules.

The reviewed branch tree contains no paths with share, stock, equity, broker, issuer or investment naming. No dedicated Share Trading or issuer/broker module was evidenced in this branch tree.

The current src/app/send-money/bank-transfer/page.tsx redirects to /services?notice=bank-transfer-unavailable. Its source comment says the former page generated a fake DEMO receipt and was intentionally disabled. Do not restore the former fake receipt behavior.

The /partners page is informational copy; it does not evidence an operational provider integration.

## 3. Existing provider and payment foundations

The reviewed documents and schema findings identify payment_partners as a provider catalogue foundation; partner_services as a partner service/country catalogue foundation; and agent_profiles.payment_networks as descriptive labels, not verified account methods or executable integrations.

No mfa_agent_payment_methods or mfa_agent_payment_method_events tables were found in the audited live schema described by the reconciliation document. No provider API route handlers or Supabase Edge Functions were evidenced in the reviewed branch. No provider callback receiver, payment confirmation endpoint, settlement reconciliation, idempotency/replay protection, or live payment execution was evidenced.

A listed bank or payment brand must not be represented as an integrated provider merely because it appears in a catalogue or descriptive network field.

## 4. Escrow findings

The final gap audit classifies escrow as readiness metadata only. No customer funds are held or released by MFA. There is no evidence of live escrow custody or settlement.

Any future escrow feature must coordinate instructions and status with an authorized bank or escrow provider. MFA must not hold, pool, custody or release customer funds unless a separately approved legal and licensed operating structure explicitly permits it.

## 5. Database and migration safety blockers

The reviewed reconciliation documents report that live public_agent_directory lacks columns expected by later branch code/migrations, including is_online, payment_networks, public_phone and public_email; legacy service_requests schema and customer INSERT policy require demo_only=true; partner_services.demo_available defaults to true; partner_confirmations.confirmation_type defaults to demo; provider-table policies/grants need further least-privilege review, including AAL2 requirements; and branch migration history and live database schema are not aligned.

Do not replay the 18 branch migrations wholesale against the live database. Do not alter legacy DEMO constraints, grants, policies or directory schema without a separate reviewed compatibility plan, backup and explicit approval.

## 6. Important uncertainty: previously built bank catalogue and routes

The owner reports that Bank-to-Bank, Bank-to-Mobile, a bank catalogue and bank brands already existed in prior work. These were not found in the current reviewed branch tree except for the now-disabled Bank Transfer route and provider catalogue foundations.

This is a reconciliation gap, not authorization to declare that the owner's earlier work never existed. Before implementation: inspect earlier commits and all relevant branches/tags; inspect historical pull requests and deployment source revisions where accessible; identify the exact bank catalogue, brand assets, Bank-to-Bank and Bank-to-Mobile screens/components; determine whether these were removed, superseded, or exist outside this branch; restore or port only verified components, preserving their behavior and IDs where possible.

## 7. Recommended additive architecture

### Banking & Agent Banking
- Preserve/recover the existing bank catalogue and bank brand assets.
- Separate catalogue visibility from provider approval and technical integration status.
- Add bank-agent eligibility, bank mandate, country/corridor, service availability and verification status.
- Keep Bank-to-Bank and Bank-to-Mobile as distinct service routes.
- Use provider-hosted handoff or approved APIs for execution; bank/provider remains authoritative for funds movement and receipts.

### Share Trading
- Issuer/company onboarding and eligibility review.
- Primary share offers/subscriptions.
- Secondary share listings and sell orders.
- Investor onboarding and required checks.
- Broker directory and licensed-broker execution route.
- Direct matching only when the relevant market/legal structure permits.
- Order lifecycle, cancellation, price/quantity, fees and immutable audit events.
- Ownership/registrar/depository confirmation before marking a transfer settled.
- Clear separation between an expression of interest/order and legally completed share ownership.

### Escrow coordination
- Escrow case/instruction metadata.
- Buyer, seller, asset/share/order reference and agreed conditions.
- Authorized escrow provider/bank reference.
- Funding confirmation sourced from the provider, not an uploaded screenshot alone.
- Delivery/ownership confirmation, disputes, release authorization and provider confirmation.
- MFA status must never imply that MFA itself holds or releases funds.

## 8. Mandatory invariants

- MFA remains technically separate from CFG and other partner databases.
- No MFA wallet, currency, custody or internal customer-funds ledger is introduced.
- CFG remains the sole authority for CFG balances and CFG settlement.
- No fake successes, fake bank receipts or simulated transactions presented as real.
- No production provider credentials, live API execution, share brokerage, escrow custody or payout without contracts, legal review, security testing and owner approval.
- No changes to main, no merge, no production deployment and no destructive migrations as part of this audit.

## 9. Next audit tasks

1. Inspect branch and commit history for earlier bank catalogue and transfer implementation.
2. Map every relevant bank/payment route and brand asset to current branch state.
3. Produce a verified keep/restore/improve/defer matrix.
4. Inspect database schema, RLS and migration history without applying changes.
5. Prepare additive module specifications for Banking Agency, Share Trading and Escrow Coordination.
6. Only then propose isolated implementation commits and preview validation.

**Audit conclusion:** Banking/provider foundations and tracking-only escrow metadata exist, but the reviewed branch does not evidence live bank transfer execution, complete agent payment-method management, Share Trading, or live Escrow. Recovery of the owner's reported earlier bank catalogue and routes is a required next step before any new build.