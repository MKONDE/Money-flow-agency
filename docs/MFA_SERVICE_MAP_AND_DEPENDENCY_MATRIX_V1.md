# MFA SERVICE MAP & DEPENDENCY MATRIX V1

**Repository:** MKONDE/Money-flow-agency  
**Branch:** feature/agent-trust-capital-commission-v1  
**Date:** 2026-12-18  
**Type:** Additive planning document only; no application or database changes.

## 1. Purpose and decision labels

This document consolidates the owner-approved MFA scope and separates verified foundations from reported historical work, new specifications and blocked live capabilities.

- **KEEP:** retain verified existing foundation and safety boundaries.
- **RESTORE — VERIFY FIRST:** locate and validate actual historical source, assets, behavior and tests before restoring. Do not recreate from memory and call it recovered.
- **IMPROVE:** strengthen existing foundations additively without breaking routes, data contracts or existing users.
- **ADD — SPEC FIRST:** design the agreed new module, dependencies, permissions and tests before implementation.
- **DEFER / BLOCKED:** do not activate until legal, provider, security, database and owner-approval gates pass.

## 2. MFA product definition and boundaries

MFA is a global entrepreneur, agent, merchant, partner and financial-service coordination marketplace. It connects customers and businesses to authorized providers and records verifiable workflow status. MFA is not itself a bank, customer wallet, payment processor, securities exchange, broker, custodian or escrow holder.

MFA and Cashflow Gate (CFG) are strategically connected but technically separate:
- No MFA-to-CFG database coupling or direct CFG database writes.
- CFG remains the sole authority for CFG balances, issuance and settlement.
- MFA may coordinate CFG distribution only through an explicitly authorized integration contract/API.
- MFA must not create its own customer money, coin, token, wallet balance or customer-funds ledger.

## 3. Service map and disposition

| # | Service | Decision | Evidence / intended scope | Dependencies and release gate |
|---|---|---|---|---|
| 1 | Customer registration, login and dashboard | KEEP / IMPROVE | Customer portal and role-aware login recorded in PR #2 history. | Authentication, account recovery, role isolation, privacy and authorization tests. |
| 2 | Agent registration, profile and dashboard | KEEP / IMPROVE | Agent portal/profile foundations in reviewed feature work. | Identity/business verification, location fields, role policies and directory privacy. |
| 3 | Super Admin workspace | KEEP / IMPROVE | Admin workspace foundations in feature work. | Least privilege, AAL2 for sensitive actions, separation of duties and immutable audit events. |
| 4 | Agent Trust, Capital & Commission Engine | KEEP | Existing V1 scope includes trust/capital records and CFG Supply activation gate. | Eligibility metadata only; no custody or independent CFG balance authority. |
| 5 | Direct-agent referral commission | KEEP / IMPROVE | Owner-approved 12-month direct-agent model recorded in PR history. | 70% Agent / 20% MFA / 10% Operations-Risk Reserve applies only to eligible commissionable fees, never transaction principal. Referral rewards come only from MFA share. Keep non-payable until separately authorized. |
| 6 | Public agent directory | IMPROVE | Directory exists; audit found live-schema/code mismatch for expected directory fields. | Reconcile schema/RLS, privacy and verification before any migration. |
| 7 | Help, support and dispute intake | KEEP / IMPROVE | Help/support and dispute readiness included in existing feature scope. | Case permissions, evidence controls and escalation. Dispute intake does not imply custody. |
| 8 | Entrepreneur and business network | ADD — SPEC FIRST | Owner-approved network for small, medium and large entrepreneurs. | Business onboarding, category/location taxonomy, verification, moderation and terms. |
| 9 | Merchant network | ADD — SPEC FIRST | Owner-approved merchant and service discovery. | Merchant profiles, service catalogue, country coverage, verification and partner agreements. |
| 10 | Wholesale and distribution network | ADD — SPEC FIRST | Owner-approved B2B discovery and distribution. | Supplier/buyer profiles, listings, order coordination and delivery evidence; no holding purchase funds. |
| 11 | CFG distribution directory | KEEP / IMPROVE | MFA can coordinate discovery and service information for CFG agents. | CFG owner authorization, documented API and security review; no shared DB or independent issuance/settlement. |
| 12 | Multi-rail payment-method registry | IMPROVE / ADD | Existing agent_profiles.payment_networks is descriptive; dedicated verified method management was not evidenced in audited schema. | Design owner, country, provider, masked identifier, verification status and change events. No PINs/secrets. |
| 13 | Payment-provider catalogue | KEEP / IMPROVE | payment_partners and partner_services catalogue foundations identified. | Distinguish listed, under-review, contracted, sandbox-tested, production-approved and suspended. Catalogue presence is not integration. |
| 14 | Bank catalogue and official brand assets | RESTORE — VERIFY FIRST | Owner reports earlier existence; current branch audit did not verify a complete catalogue/logo asset set. | Recover exact historical sources/assets; verify brand rights, country coverage and provider status. Do not invent logos or integration claims. |
| 15 | Bank agency network | ADD — SPEC FIRST | Owner-approved bank-agent scope. | Bank mandate/contract, agent eligibility, territory, permitted activities, training and compliance. MFA does not independently take deposits or custody cash. |
| 16 | Bank-to-Bank transfer | RESTORE — VERIFY FIRST | Historical route recovered at commit 86b606bc92e2fce84861d87cc058eb42e5be3872; it was DEMO-only. Current route is safety-disabled. | Keep redirect. Any replacement needs authorized provider flow, contracts, corridors, authentication, limits, callbacks, idempotency and settlement verification. Never restore fake receipt. |
| 17 | Bank-to-Mobile transfer | RESTORE — VERIFY FIRST | Owner reports earlier work; dedicated route not verified in current branch/history audit. | Locate exact source first. Live route requires bank debit authorization and mobile-money provider confirmation. |
| 18 | Mobile-to-Bank transfer | ADD — SPEC FIRST | Owner explicitly confirmed this distinct route. | Mobile provider-authorized transfer/debit and receiving bank credit confirmation where available; corridor, limits, fees, auth and reconciliation. |
| 19 | Other rails: M-Pesa, Tigo Pesa, Lipa Namba, DPO, Payeer, Neteller, bank, JAKAY PESA/JKG, crypto and others | ADD — CATALOGUE FIRST | Owner wants multi-rail visibility for agents/customers. | Method metadata and verification only until provider/legal approval. Do not imply crypto custody, exchange or live support. |
| 20 | Share Trading — issuer management and primary market | ADD — DEFER LIVE | Owner selected option C; no module evidenced in reviewed branch tree/PR inventory. | Issuer due diligence, securities counsel, regulator approval, licensed market/venue, registrar/depository and settlement partner. |
| 21 | Share Trading — secondary market | ADD — DEFER LIVE | Owner selected existing-shareholder resale; no module evidenced in reviewed branch. | Ownership verification, transfer restrictions, market rules, approved venue/registrar/depository and investor checks. |
| 22 | Broker management and broker-assisted orders | ADD — DEFER LIVE | Owner approved broker route. | Only appropriately licensed brokers; MFA may list/route leads, not execute brokerage without authorization. |
| 23 | Direct buyer/seller matching | ADD — DEFER LIVE | Owner approved only where legally permitted. | Jurisdiction-specific legal approval, market structure, disclosure, investor protection and settlement verification. |
| 24 | Escrow coordination | KEEP METADATA / IMPROVE | Current evidence is readiness/tracking metadata only; no funds held/released by MFA. | Authorized independent escrow provider/bank, provider-confirmed funding, delivery conditions, dispute handling and provider-confirmed release. |
| 25 | Transaction statuses, receipts and audit trail | IMPROVE | Existing scope is tracking-only; old bank screen was disabled because it generated fake DEMO receipts. | Provider-sourced statuses only; distinguish pending, failed, reversed, settled and disputed. No false receipts. |
| 26 | Live payouts and commission payments | DEFER / BLOCKED | Commission remains non-payable in safe scope. | Legal/tax review, payout provider, KYC, funding source, reconciliation, security tests and owner authorization. |
| 27 | Live provider integrations | DEFER / BLOCKED | No live API/Edge Function/callback/settlement execution evidenced in reviewed branch. | Contract, secure credentials, sandbox certification, webhook signatures, idempotency, replay protection, monitoring and approval. |
| 28 | Production schema and migrations | DEFER / BLOCKED | Branch migrations and live schema misaligned; legacy DEMO constraints/policies require reconciliation. | ACTIVE_HEALTHY DB, verified backup, schema diff, RLS/grants review, rollback plan and explicit approval. Never replay all 18 migrations wholesale. |

## 4. Three distinct transfer routes

These are three different services, not one generic transfer screen:

1. **Bank-to-Bank:** bank account → bank account.
2. **Bank-to-Mobile:** bank account → mobile-money account.
3. **Mobile-to-Bank:** mobile-money account → bank account.

Each route independently resolves country, corridor, source/destination provider, currency, account/phone format, fees, limits, disclosures, authentication, availability and transaction status. Until a provider-authorized execution path is contracted, tested and approved, each route remains catalogue/specification-only. MFA records provider references and verified statuses; it does not move funds.

## 5. Payment-method registry — minimum design contract

The future registry should distinguish:
- owner type and owner ID (agent/customer/merchant);
- country, provider, rail and supported service/corridor;
- masked account/phone/merchant reference only;
- ownership verification status, method status and verification timestamp;
- evidence/reference metadata with strict access controls;
- created/updated actor and immutable change-event history.

Never store PINs, OTPs, passwords, full card data, private keys, seed phrases or provider secrets. User-entered methods remain unverified until provider-approved verification succeeds. Listed ≠ verified; verified ≠ integrated; integrated ≠ production-approved.

## 6. Share Trading — safe module boundaries

Future modules should separate issuer/company onboarding, investor onboarding, primary offers/subscriptions, secondary listings/sell orders, licensed-broker handoff, lawful direct matching, order lifecycle, registrar/depository ownership confirmation and authorized settlement references.

An expression of interest, submitted order or payment instruction is not proof of share ownership. MFA must not represent itself as an exchange, broker, registrar, custodian or settlement institution without required licences and contracts.

## 7. Dependency and release gates

| Gate | Required evidence | Blocks |
|---|---|---|
| G1 — Source recovery | Exact historical files, commits, assets and behavior; compare with current route/tests. | Bank catalogue, logo and Bank-to-Mobile restoration. |
| G2 — Legal/regulatory | Country-specific counsel, regulator/licence and partner confirmation. | Banking agency, live transfers, share trading, escrow and crypto services. |
| G3 — Provider readiness | Signed contract, corridors, API/handoff docs, sandbox and production approval. | Live payment/transfer execution. |
| G4 — Security | Threat model, secret management, auth, webhook validation, idempotency, replay protection and audit logs. | Any live provider workflow. |
| G5 — Data readiness | ACTIVE_HEALTHY DB, backup, schema diff, RLS/grants review and rollback plan. | Schema migrations and live DB writes. |
| G6 — Operations | Support, disputes, reconciliation, incident response, monitoring and disclosures. | Public live launch. |
| G7 — Owner authorization | Explicit approval for the exact code, DB, provider, deployment or financial action. | Every restricted action. |

## 8. Implementation sequence

**Phase A — Preserve and consolidate**
1. Keep customer/agent/admin, trust/capital, commission, help/support and provider catalogue foundations.
2. Maintain bank-transfer safety redirect; do not restore fake receipt behavior.
3. Continue source recovery for bank catalogue, logos and Bank-to-Mobile.
4. Keep work on existing feature branch and PR #2 Draft/unmerged.

**Phase B — Specifications and non-live foundations**
1. Complete service catalogue and provider-status taxonomy.
2. Specify agent/customer/merchant payment-method registry and verification events.
3. Specify three transfer routes independently.
4. Specify bank-agent onboarding and mandate controls.
5. Specify Share Trading primary/secondary workflows and licensed-broker handoff.
6. Specify escrow case/status coordination without custody.

**Phase C — Readiness and tests**
1. Reconcile schema and migration history read-only first.
2. Write unit, role/RLS and provider-contract tests before live integrations.
3. Test pending, failure, reversal, duplicate callback and dispute states.
4. Verify no route can display fake success, fake receipt or false settlement.
5. Validate mobile layouts and accessible workflows.

**Phase D — Controlled activation**
Only after relevant gates pass and the owner explicitly approves the exact action: implement isolated provider integrations, apply reviewed migrations, deploy an approved preview, and later production release. This document does not authorize those actions.

## 9. Non-negotiable invariants

- No MFA wallet, coin, token, customer-funds ledger or custody.
- No MFA-to-CFG database coupling; CFG remains authoritative for CFG.
- No fake receipts, fake successes, fabricated provider confirmations or simulated activity presented as real.
- No commission payable/payout execution before authorization.
- No share brokerage/exchange activity without lawful licensed structure.
- No escrow holding or release by MFA.
- No secrets in source code or logs.
- No destructive migration, wholesale migration replay, merge, rebase, main modification, production deployment or new Vercel deployment without separate explicit approval.
- Do not change PR #2 state or create a new branch/PR as part of this planning document.

## 10. Evidence references

- Banking, Share Trading & Escrow read-only audit: docs/MFA_BANKING_SHARE_ESCROW_READ_ONLY_AUDIT_V1.md
- Historical Bank-to-Bank DEMO page (audit only): https://github.com/MKONDE/Money-flow-agency/blob/86b606bc92e2fce84861d87cc058eb42e5be3872/src/app/send-money/bank-transfer/page.tsx
- Safety-disable commit: https://github.com/MKONDE/Money-flow-agency/commit/04167bf3a3cadf9de307da3a6ccaf407870131d2
- PR #2 (Draft; do not merge): https://github.com/MKONDE/Money-flow-agency/pull/2

**Conclusion:** Verified foundations are the agent/customer/admin coordination platform, trust/capital/commission readiness, help/support and provider catalogue. Banking agency, verified multi-rail management, the three live transfer routes, Share Trading and escrow execution are not proven live capabilities. Next work is source recovery, specifications, legal/provider readiness and isolated tests—not premature activation.
