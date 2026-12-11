# MONEY FLOW AGENCY (MFA)
# Master Completion & Developer Handoff Blueprint V1

**Document status:** Consolidated developer handoff / implementation blueprint  
**Review date:** 2026-12-11  
**Repository:** `MKONDE/Money-flow-agency`  
**Working branch:** `feature/agent-trust-capital-commission-v1`  
**PR base branch:** `feature/mfa-foundation-audit-v1`  
**Pull request:** #2 — open, Draft / unmerged. Current compare: 192 commits ahead and 6 behind this PR base; inspect divergence before merge.  
**Production:** No production deployment or production change is authorized by this document.

> This document consolidates the current repository and read-only database audit findings for developer handoff. It is not a declaration that MFA is production-ready. It distinguishes implemented foundations, incomplete workflows, blocked work and future integrations. Where the live database and branch disagree, the live state must be re-inspected before any change.

---

## 1. Product definition and non-negotiable boundaries

Money Flow Agency (MFA) is an independent global agent network, agent trust and business-service coordination platform. It connects customers, agents, country representatives and external business/payment partners through directory, application, verification, tracking and support workflows.

MFA is **not** a bank, wallet provider, payment processor, cryptocurrency, token, digital currency, custodian, escrow holder or money-transfer operator.

- MFA does not receive, hold, route, transfer, settle or release customer funds.
- MFA does not operate an MFA Coin or MFA wallet.
- CFG is only a potential external business partner. Never connect MFA to CFG/CFGG balances, wallets, treasury or ledgers.
- JAKAY PESA / JKG remains a separate external platform/partner.
- Agent capital, float and guarantee records are declarations/evidence references, not funds collected by MFA.
- Transaction tracking is tracking-only and constrained by V1 safety rules.
- Escrow-related records are readiness metadata only; they do not hold or release funds.
- Commission records are calculation snapshots only and are not payable or withdrawable.
- A provider name in a catalogue or an agent's supported-network list does not mean the provider is approved, integrated or live.
- Incomplete or unverified features must say **Not Enabled**, **Pending Verification** or **Unavailable**. Never show fabricated success, fake transactions, fake receipts or fake provider callbacks.
- Remove DEMO experiences from the customer-facing product. Do not silently delete legacy schema, data or migration history as part of that UI cleanup.

### Repository and environment separation

Keep MFA's repository, Supabase project, authentication, records, credentials and deployment separate from CFG, Jakay Pesa, Jakay Group and Maharoos Mini. Never copy their secrets or database credentials into MFA.

---

## 2. Current repository and delivery status

| Item | Known status | Handoff instruction |
|---|---|---|
| Repository | `MKONDE/Money-flow-agency` | Continue from the named feature branch after confirming its current head. |
| Feature branch | `feature/agent-trust-capital-commission-v1` | Feature-branch work only. |
| Parent/base work | `feature/mfa-foundation-audit-v1` / `main` | Do not rebase, merge or retarget without review. |
| PR #2 | Draft / unmerged in last recorded review | Re-check status and changed files before adding work. |
| Supabase project | Dedicated `money-flow-agency`, ref `cabmexujxoosoymsahou`, EU Central | Project status was reported ACTIVE_HEALTHY; this does not prove backup or restore readiness. |
| Live schema | Known schema/migration drift | Do not replay all repository migrations. |
| Backup/restore | UNVERIFIED | Obtain and test a restore point before any live schema change. |
| Production | Not authorized | No production deployment, merge or live financial service. |
| Build/CI | No current verified result in this handoff | Run checks on the exact current branch head; report actual outputs. |

The branch had previously been reported as 282 commits ahead and 7 behind `main`; this is historical information, not a fresh comparison. Confirm current divergence before integration.

---

## 3. Implemented application foundations

The following capabilities are present in the branch according to the repository review and existing project records. Their presence does not mean every external integration or production acceptance test has passed.

### 3.1 Public website and discovery

- Public home, about, services, partners and advertising information.
- Public verified-agent directory at `/agents`.
- Agent application entry at `/become-agent`.
- Help, contact, privacy and terms pages.
- Public country/city and service discovery foundations.
- Country representative and public directory concepts.
- Agent branding/logo URL support; image-file upload still needs a dedicated Storage bucket, validation and policies.

### 3.2 Authentication and role routing

- Login, registration and auth callback flow.
- Customer registration at `/register`.
- Role-based routing to customer, agent or admin areas.
- Role is server/database-owned; do not trust client-supplied role metadata.
- Admin access requires `profiles.role = super_admin` and AAL2.
- Agent access must be tied to the authenticated user’s `agent_profiles.user_id`.
- Customer dashboard at `/customer` and read-only profile settings at `/customer/settings`.

### 3.3 Customer and support

- Customer can submit a support ticket through `/help`.
- Customer sees their own support tickets.
- Admin can review support tickets and update statuses: new, assigned, in progress, resolved and closed.
- Ticket success is only shown after the database insert succeeds.
- Customer notifications are not yet implemented.
- Agent-assigned service request workflow is not enabled.
- Some dashboard actions (including certain disputes, notifications and request links) remain placeholders/help links and must not be represented as completed workflows.

### 3.4 Agent workspace

The agent workspace includes foundations for:
- Agent profile, application and verification status.
- Location and service coverage.
- Branding and public profile.
- Online/presence and public-directory concepts (live schema compatibility remains unresolved).
- Declared capital and float.
- Guarantee documentary references.
- Trust classification and history.
- Tracking queue and status progress.
- Commission calculation history.
- CFG supply / activation and referral concepts.

### 3.5 Admin workspace

- Admin workspace at `/admin`.
- Agent Trust, Capital & Commission workspace at `/admin/agent-trust`.
- Admin route requires Super Admin and AAL2 in the application flow.
- Reviewed functions include agent application review, trust, capital, guarantees, tiers, tracking, disputes, escrow-readiness metadata, commission rules and referral settings.
- Provider catalogue and agent payment-method management are not yet a complete admin workflow.

---

## 4. Agent Trust, Capital & Commission Engine V1

### Trust classifications

- Independent
- Verified
- Capital-Backed
- Premium
- Strategic

Higher trust levels require verified-agent status. Capital-Backed additionally requires declared capital and a separately verified guarantee.

### Capital and agent capacity

- Declared capital and transaction float are distinct values.
- Currency-specific tiers are admin-configurable.
- Do not seed arbitrary capital thresholds or invent FX conversion.
- Assignment checks must consider declared capital, verified guarantee, per-transaction cap, pending exposure and daily/monthly volume.
- A guarantee is a documentary reference until separately verified; it is not money collected by MFA.

### Tracking-only transactions

Tracking records include references, customer/agent/partner association, country, currency, payment network, amount, evidence reference, status and status history. This is not a payment rail.

The following database safety invariants must remain true:
- `simulation_only = true`
- `funds_held = false`
- `release_executed = false`
- Commission `payable = false`

Do not weaken these checks to make a workflow appear live. A customer tracking request is not proof that a payment was received or settled.

### Commission calculation

- Commission uses explicit `commissionable_amount` / service-fee pool.
- Never automatically treat transaction principal as commissionable.
- Default allocation recorded in V1: Agent 70%, MFA Company 20%, Operations & Risk Reserve 10%.
- More-specific country/service/agent/partner rules may override broader rules.
- Historical commission entries preserve the rule snapshot used.
- Entries remain non-payable accrual/calculation records. No withdrawal, wallet or payout exists.

### Escrow readiness

Only readiness metadata and release conditions/customer confirmation are represented. No funds are held, released or transferred.

---

## 5. Payment provider catalogue and agent payment methods

The user requirement is for MFA to recognize many payment-system types and allow agents to declare the external methods they support. The catalogue must be extensible and country-aware.

Examples to support as catalogue labels when separately reviewed:
- Mobile money: M-Pesa, Tigo Pesa and other local operators.
- Merchant paybill / till / Lipa Namba.
- Banks and bank transfer rails.
- CFG as an external method/partner label only.
- Crypto networks/assets as external method labels only; no wallet, exchange, custody or conversion.
- DPO and other payment service providers.
- Payeer, Neteller and other international e-money providers.
- JAKAY PESA / JKG as a separate external partner.
- Other country-specific and future providers.

**These examples are not evidence of approval or live integration.** Every provider must have its own country availability, service approval, integration mode and operational status.

### Existing reusable database foundations

- `agent_profiles.payment_networks`: existing text array of provider/network labels. Preserve for backward compatibility; do not store account numbers or credentials here.
- `payment_partners`: provider catalogue foundation.
- `partner_services`: provider service/country availability foundation.
- `public_agent_directory`: public directory projection.

### Missing capability

The audit found no dedicated:
- Agent payment-method records with method-level metadata.
- Private account-identifier storage and encryption service.
- Agent payment-method verification history.
- Complete agent payment-method management UI.
- Admin provider catalogue and provider approval workspace.
- Customer selection/display of verified agent methods through a safe projection.
- Provider API integration, callback receiver, payment confirmation, settlement or funds movement.

### Recommended phased implementation

**Phase A — metadata-only methods (candidate design):**
- Agent/provider references, method label/type, country, currency and optional consented public business label.
- New methods default to pending and hidden.
- Display only if the agent is verified/active, provider approved, matching provider service enabled for the country, method verified and customer visibility explicitly authorized.
- Use safe customer-facing projections only; no direct customer access to private base tables.

**Phase B — private account identifiers (BLOCKED):**
Do not collect or store full phone/account/bank/paybill identifiers until server-side encryption and key management are selected, implemented and tested; keys must never reach browsers, logs or GitHub. Define masking, access logging, rotation, retention and recovery. Obtain separate owner approval.

### Provider integration states

Use explicit statuses such as:
- Directory only
- Hosted handoff (only when approved and tested)
- API sandbox (only when configured and tested)
- API production (only after legal, provider, security, operational and owner approvals)
- Pending verification
- Suspended
- Not enabled

Never mark a provider live based only on its name being present.

---

## 6. Database and migration reconciliation — critical

### Live database facts from read-only audit

The connected Supabase project had 13 migration-history entries at the time of audit, ending at `20261101104628 mfa_agent_application_review_rpc_v1`. The branch migration directory had later migrations not represented in that history. This does not prove later SQL was never applied manually or partially.

Relevant live objects include:
- `agent_profiles`
- `payment_partners`
- `partner_services`
- `partner_confirmations`
- `public_agent_directory`
- `service_requests`
- `business_partners`
- Existing service request, partner, receipt, dispute and event records

### Specific compatibility issues

1. Live `public_agent_directory` does not contain `payment_networks`, `is_online`, `public_phone` or `public_email`, although branch code/migration expects those fields.
2. Branch migration `20261101133000_mfa_public_directory_online_presence.sql` adds directory fields and changes synchronization behavior. Do not replay it wholesale.
3. Live `service_requests` CHECK constraint requires `demo_only = true`; customer INSERT RLS also requires `demo_only = true`. This is a hard blocker for any non-demo service-request workflow. Do not remove or weaken the constraint without a separately approved design.
4. No `mfa_agent_payment_methods` or `mfa_agent_payment_method_events` tables existed at audit time.
5. Provider/admin RLS policies and broad grants need dependency-aware review. Some inspected provider/admin policies were role-only and did not themselves enforce AAL2.
6. Do not use blanket REVOKE statements before mapping all app reads/writes and column grants.
7. Existing public directory sync function and triggers must be compared against branch definitions before modifying.
8. Legacy DEMO defaults/checks remain in schema. Audited row counts were zero for the listed DEMO categories, but no cleanup was authorized.

### Mandatory migration process

- Verify current branch head and exact migration files.
- Confirm a recoverable backup/PITR restore point and perform a restore drill.
- Export live table/column definitions, constraints, indexes, triggers, functions, policies, grants and migration history.
- Compare every candidate migration object-by-object against live state, including manually applied SQL.
- Identify app consumers and data dependencies.
- Prepare additive, idempotent, narrowly scoped reconciliation migrations with rollback notes.
- Test against a disposable schema/database snapshot.
- Run RLS adversarial and grants tests.
- Obtain explicit owner approval before any live database execution.
- Never drop/recreate tables or replay the entire migration folder to resolve drift.

**Backup/restore remains UNVERIFIED.** ACTIVE_HEALTHY project status is not proof of a backup.

---

## 7. Security and access-control requirements

- Use Supabase SSR cookie-based sessions and server-side authorization.
- Keep roles in trusted database profiles; ignore client-provided role claims.
- Require Super Admin + AAL2 for sensitive administrative actions.
- Verify authorization inside SECURITY DEFINER RPCs as well as in UI/server action boundaries.
- SECURITY DEFINER functions must use a fixed safe `search_path`, minimal ownership and minimal EXECUTE grants.
- Keep private functions in a non-exposed schema where appropriate.
- RLS must be enabled for every new exposed table.
- Use least-privilege table and column grants; RLS does not replace grants.
- Agent ownership must derive from `agent_profiles.user_id = auth.uid()`.
- Customer records must be scoped to the authenticated requester.
- Audit, trust, status and commission histories must be append-only.
- Never trust client-supplied reviewer identity, verification state, visibility flag or ownership ID.
- Do not expose private provider credentials, account identifiers, evidence or reviewer notes to public/customer queries.
- Never commit `.env`, service-role keys, provider secrets, encryption keys or credentials.
- Public directory must expose only consented and safe fields.

### Known review gaps

- Full adversarial RLS tests have not been confirmed.
- Some live provider/admin policies require AAL2 review.
- Table/column grants need dependency-aware least-privilege review.
- No verified restore drill.
- No encryption/key-management decision for private payment identifiers.
- No confirmed customer notification pipeline.

---

## 8. DEMO removal and product truthfulness

The product direction is to remove DEMO experiences from MFA. Completed UI-level work recorded:
- `/my-requests` replaced with a Help & Support redirect; legacy customer request workspace removed.
- `/transactions` replaced with an inactive/unavailable notice; old customer transaction workspace removed.
- Fake bank-transfer route disabled and redirected to a not-available notice.
- Customer dashboard/services and `docs/MFA_DEMO_REMOVAL_AUDIT_V1.md` updated.
- Support tickets use the existing `support_tickets` table.

Important distinction:
- UI demo removal is not the same as database cleanup.
- The live schema still has DEMO defaults/checks.
- Four audited DEMO row counts were zero at the time of inspection.
- Do not delete rows, change defaults, alter constraints or rewrite migration history without a separate inventory, backup and explicit approval.
- No fake provider success, test payment, fabricated receipt or simulated customer transaction may be shown as real.

---

## 9. Route and module inventory for developer review

| Area | Route / code area | Current understanding |
|---|---|---|
| Public home | `/` | Public platform entry |
| Public information | `/about`, `/services`, `/partners`, `/advertising` | Informational; distinguish available from not-enabled services |
| Agent directory | `/agents` | Verified agent discovery; schema compatibility needs review |
| Agent application | `/become-agent` | Application/registration entry |
| Customer registration | `/register` | Customer registration |
| Customer portal | `/customer` | Role-protected customer dashboard |
| Customer settings | `/customer/settings` | Read-only profile settings |
| Login | `/login` | Authentication entry |
| Help/support | `/help` | Ticket submission and customer ticket list |
| Agent portal | `/agent` | Agent workspace |
| Admin | `/admin` | Super Admin workspace; AAL2 |
| Agent trust admin | `/admin/agent-trust` | Trust/capital/commission administration; AAL2 |
| Transactions | `/transactions` | Inactive/unavailable notice; not payment execution |
| Auth callback | `src/app/auth/callback/route.ts` | Code exchange and role-based redirect |
| Admin server actions | `src/app/admin/actions.ts` | Reviewed agent application review action(s) |

The source inventory at the time of review found one Next.js route handler, no `src/app/api/**/route.ts` provider endpoints and no `supabase/functions/**` Edge Functions. Re-check the current branch tree before relying on this as a current count.

---

## 10. API, partner and integration blueprint

There is no verified provider API surface in the reviewed branch. The auth callback is not a payment API. The agent tracking client component is not a server action.

Before building integrations, define:
- Provider catalogue contract and country/service capability model.
- Provider onboarding and approval workflow.
- Agent method declaration and verification workflow.
- Customer-safe method discovery contract.
- Partner API authentication, secret storage and rotation.
- Signed webhook verification, replay protection and idempotency.
- Provider callback event audit and reconciliation.
- Explicit sandbox vs production environment separation.
- Failure, timeout, duplicate callback and dispute handling.
- Data retention, privacy and country-specific compliance.
- Clear non-payment fallback when a provider is unavailable.

Do not create payment execution, receipt confirmation or settlement claims until the owner separately approves a compliant business model and provider contracts. Any future provider integration must remain outside MFA custody and must not connect CFG or JAKAY ledgers without separate architecture and authorization.

---

## 11. Testing and release acceptance checklist

### Automated code checks
- [ ] Confirm exact branch and commit SHA.
- [ ] Install dependencies from lockfile.
- [ ] Run TypeScript typecheck.
- [ ] Run ESLint.
- [ ] Run tracking-only SQL safety assertions.
- [ ] Run production build.
- [ ] Inspect GitHub Actions for the exact commit.
- [ ] Review changed files for accidental secrets, DEMO UI, unsafe financial claims or unrelated edits.

### Database and security checks
- [ ] Verify backup/PITR and restore drill.
- [ ] Reconcile live schema and migration history.
- [ ] Run disposable-database migration tests.
- [ ] Run RLS adversarial tests for customer, agent, admin and anonymous roles.
- [ ] Verify AAL2 enforcement for sensitive writes.
- [ ] Verify table and column grants.
- [ ] Test concurrent assignment/exposure limits.
- [ ] Verify immutable audit/history tables.
- [ ] Verify all V1 safety invariants remain enforced.

### Product/browser checks
- [ ] Customer registration, login and role routing.
- [ ] Customer can only see own profile and support tickets.
- [ ] Support ticket insert and admin status updates work against the actual schema/RLS.
- [ ] Agent can only edit own permitted fields.
- [ ] Agent verification cannot be self-approved.
- [ ] Public directory only exposes verified/consented safe data.
- [ ] Admin routes reject non-admin and non-AAL2 sessions.
- [ ] Mobile layout works on Android-sized screens.
- [ ] Unavailable services are clearly marked Not Enabled/Pending Verification.
- [ ] No fake demo success, transaction, receipt or payment state appears.

### Release gates
- [ ] Owner approves scope and reviewed diff.
- [ ] Owner separately approves any migration.
- [ ] Owner separately approves merge to main.
- [ ] Owner separately approves preview/production actions as appropriate.
- [ ] Legal, privacy, financial-services and country-specific compliance review is complete before any live financial service.

No test should be reported as passed unless it was actually executed against the named commit/environment.

---

## 12. Prioritized developer roadmap

### P0 — Stabilize and reconcile (before new payment-method implementation)
1. Verify current branch head, PR state and changed files.
2. Re-run code checks on exact current commit and record results.
3. Confirm backup/restore capability and test restore.
4. Finish read-only live schema/migration/grant inventory.
5. Reconcile public directory code with live schema without replaying the old migration wholesale.
6. Review role/AAL2 enforcement and grants for provider/admin tables.
7. Verify support-ticket schema/RLS with authenticated customer and admin tests.
8. Remove remaining misleading DEMO-facing labels/flows without deleting database history.

### P1 — Complete core customer/agent/admin workflows
1. Complete customer profile and support lifecycle, including notifications.
2. Implement agent-assigned service coordination only after resolving the `service_requests.demo_only` constraint through an approved design.
3. Complete Admin provider catalogue and approval workspace.
4. Complete agent payment-method metadata management (Phase A).
5. Build a safe customer-facing verified-method projection.
6. Complete public-directory consent, online status and payment-network display compatibly with live schema.
7. Add browser/mobile and adversarial security coverage.

### P2 — External integrations (separately approved)
1. Provider sandbox integrations one provider/country at a time.
2. Signed webhook and callback processing.
3. Provider reconciliation and operational monitoring.
4. Private account identifiers only after encryption/key management approval.
5. Production integrations only after provider contracts, legal review, security assessment and owner authorization.

### P3 — Operational scale
1. Country representative administration and localized compliance.
2. Multi-language expansion and accessibility.
3. Agent performance/trust analytics and reporting.
4. Operational support escalation and service-level monitoring.
5. Disaster recovery and periodic access/security reviews.

---

## 13. Existing handoff and audit documents

These documents contain detailed evidence and should be read alongside this master blueprint:

1. `docs/MFA_DEMO_REMOVAL_AUDIT_V1.md` — UI-level DEMO removal scope and caveats.
2. `docs/MFA_AGENT_TRUST_CAPITAL_COMMISSION_SECURITY_REPORT_V1.md` — Trust/Capital/Commission security review.
3. `docs/MFA_AGENT_TRUST_CAPITAL_COMMISSION_TEST_REPORT_V1.md` — recorded test scope and unrun tests.
4. `docs/MFA_BACKUP_RECOVERY_RUNBOOK_V1.md` — backup/recovery procedures and requirements.
5. `MFA_REPOSITORY_AUDIT_V1.md` — repository audit.
6. `MFA_IMPLEMENTATION_PLAN_V1.md` — implementation plan.
7. `docs/MFA_DATABASE_RECONCILIATION_PAYMENT_METHODS_V1_DRAFT.md` — live schema, migration drift and pre-migration audit.
8. `docs/MFA_AGENT_PAYMENT_METHODS_V1_IMPLEMENTATION_CANDIDATE_DO_NOT_RUN.md` — metadata-only payment-method design; private identifiers blocked.
9. `docs/MFA_PROVIDER_ACCESS_PATH_INVENTORY_V1.md` — provider access path inventory.
10. `docs/MFA_PUBLIC_DIRECTORY_SCHEMA_COMPATIBILITY_FINDING_V1.md` — directory schema mismatch.
11. `docs/MFA_PROVIDER_AND_TRANSACTION_ACCESS_AUDIT_V1_ADDENDUM.md` — provider and tracking access review.
12. `docs/MFA_API_SQL_FUNCTION_AND_PROVIDER_DEPENDENCY_AUDIT_V1.md` — route/API/SQL/provider dependency inventory.

If a named file is absent from the current branch, do not invent it or silently skip it: locate its actual branch/path or record it as missing.

---

## 14. Handoff instructions to the receiving developer

1. Start by reading this document and every existing report listed above.
2. Confirm the exact feature branch head, PR status and current repository tree.
3. Do not assume this document overrides live code or live database state; inspect both.
4. Produce a gap register showing each item as Implemented, Partially Implemented, Blocked, Not Started or Verified.
5. Preserve existing approved modules and business logic. Make additive changes; do not rebuild already-working modules.
6. Keep all work on a feature branch and submit a reviewable PR with migration/test evidence.
7. Keep documentation-only work separate from application code and database execution.
8. Stop and request owner approval before destructive changes, live SQL/migrations, main merge, production deployment or any capability involving actual customer funds.

### Final handoff status

MFA has a substantial application foundation and Agent Trust, Capital & Commission V1 implementation, plus customer registration, role routing and support-ticket workflow foundations. It is **not yet fully complete or production-ready**. Key outstanding gates are database reconciliation, verified backup/restore, live RLS/grants testing, public directory compatibility, provider catalogue and agent payment-method workflows, support end-to-end validation, customer notifications, service-request redesign, provider integrations and full browser/mobile QA.

**No database migration, schema change, data cleanup, production deployment or live payment capability is authorized by this blueprint.**
