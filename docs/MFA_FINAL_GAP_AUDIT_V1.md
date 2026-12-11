# MFA FINAL GAP AUDIT V1 — CURRENT BRANCH & LIVE PROJECT

**Audit date:** 2026-12-11  
**Repository:** `MKONDE/Money-flow-agency`  
**Working branch:** `feature/agent-trust-capital-commission-v1`  
**PR:** #2 — open, Draft, unmerged  
**PR base branch:** `feature/mfa-foundation-audit-v1` (not `main`)  
**Audit type:** Read-only repository, PR, Supabase project, migration-history and security review  
**Commit reviewed:** `f57dd883f7a0898c0eea69ab4bcad1ac0fdf713f` (master handoff blueprint commit)

> This is an evidence-based gap register, not a production-readiness certificate. No database writes, DDL, migrations, data cleanup, grants, RLS changes, merges or production deployments were performed during this audit.

---

## 1. Executive result

MFA has a substantial foundation: public website, agent application and portal, customer registration and portal, role-aware routing, support-ticket UI, Admin workspace, Agent Trust/Capital/Commission, CFG Supply activation gate, direct-agent referral calculations, country representation foundations and tracking-only transaction safeguards.

It is **not complete or production-ready**. The most important remaining blockers are:

1. Public agent directory queries fields that are absent from the live directory table; query errors are not surfaced to the user.
2. Migration history remains unreconciled: 13 live migration records versus 18 branch migration files, with missing original SQL artifacts and differently timestamped variants.
3. Supabase security checks currently report three warnings: leaked-password protection disabled; authenticated execution of SECURITY DEFINER `agent_update_service_request`; authenticated execution of SECURITY DEFINER `mfa_review_agent_application`.
4. Backup/PITR and restore drill remain unverified.
5. Customer/agent/admin end-to-end, RLS adversarial, concurrency and mobile accessibility tests are not evidenced for the current head.
6. Agent payment-method management and provider approval UI are not implemented; only provider catalogue foundations and legacy agent network labels exist.
7. Customer notifications and full customer-to-agent service fulfilment workflow are incomplete.
8. No provider API endpoints or Supabase Edge Functions exist; no live provider integrations are evidenced.
9. PR #2 is still Draft and its branch has diverged from its base.

---

## 2. Current GitHub / PR evidence

| Check | Current finding |
|---|---|
| PR state | #2 open, Draft, unmerged |
| PR head | `f57dd883f7a0898c0eea69ab4bcad1ac0fdf713f` |
| PR base | `feature/mfa-foundation-audit-v1` |
| Compare result | Diverged: 192 commits ahead, 6 behind the PR base |
| GitHub Actions for reviewed head | No pull-request workflow run returned for this exact SHA |
| Combined commit status | One Vercel status context reports `success`; this is not evidence that GitHub Actions typecheck/lint/build passed |
| Production | No production release authorization |

The earlier historical report that the branch was 281/282 commits ahead of another base is superseded by the current comparison above. Do not merge or rebase automatically. Review the six commits on the base side and the 192-commit feature history first.

---

## 3. Supabase live project and migration findings

### Current project status

The dedicated Supabase project `money-flow-agency` (`cabmexujxoosoymsahou`, EU Central, PostgreSQL 17) currently reports **ACTIVE_HEALTHY**. This means database tools can connect; it does not prove a verified backup or successful restore.

### Migration history

- Live migration history: **13 records**.
- Branch migration directory: **18 SQL files**.
- Four exact timestamp-version matches were previously identified.
- Nine live versions have no exact same-version filename on the branch.
- Three historical live versions have no clearly named source migration file: send/receive requests, request workflow FK indexes and agent request status RPC.
- Several public-directory and RLS consolidation migrations have differently timestamped branch variants; equivalence has not been established.
- The agent application review RPC has a live migration-history record but no exact source migration file at the original version.

**Status: BLOCKED.** Never replay the 18 branch migrations in order against the live project. Recover original SQL where possible, compare actual object definitions and reconcile one object/version at a time.

### Live directory schema mismatch

Current live `agent_profiles` includes fields such as `payment_networks` and `is_online`. The live `public_agent_directory` table still contains only:

`id, brand_name, description, country_code, region, city, services, languages, logo_url, synced_at`.

It does **not** contain:
- `is_online`
- `payment_networks`
- `public_phone`
- `public_email`

The branch's `src/app/agents/page.tsx` selects all four missing fields. It does not check the Supabase query's `error`; an error can therefore be rendered as an empty directory state. Migration `20261101133000_mfa_public_directory_online_presence.sql` adds those fields and changes the sync trigger, but must not be replayed wholesale because live schema and migration history differ.

**Status: BLOCKED / confirmed application-schema incompatibility.**

### Legacy DEMO constraints

The live database still contains DEMO defaults/checks, including:
- `partner_services.demo_available DEFAULT true`
- `partner_confirmations.confirmation_type DEFAULT 'demo'`
- `service_requests.demo_only` constraint requiring `true`, with customer INSERT RLS also requiring `true`

Earlier read-only counts for four audited DEMO row categories returned zero. This does not authorize changing defaults, checks, rows or migration history. Customer-facing DEMO UI removal and database cleanup are separate workstreams.

### Backup and recovery

Backup/PITR availability and a completed restore drill remain **UNVERIFIED**. Do not run live DDL or migration reconciliation until the owner can verify a recoverable backup and a tested restore path.

---

## 4. Current Supabase security warnings

A fresh Supabase security issue query returned three warning findings:

| Finding | Current status | Required action |
|---|---|---|
| Leaked password protection disabled | Confirmed warning | Owner/admin must enable the Auth setting in the Supabase dashboard and verify it. |
| `public.agent_update_service_request(...)` executable by authenticated and SECURITY DEFINER | Confirmed warning | Compare live function body/ACL with branch migration `20261101134000`; confirm whether SECURITY INVOKER hardening is safe and fully equivalent before a separate approved migration. |
| `public.mfa_review_agent_application(...)` executable by authenticated and SECURITY DEFINER | Confirmed warning | The reviewed server action checks user, AAL2 and Super Admin; the RPC body was previously reported to repeat those checks. Keep authorization inside the function, verify exact live body and grants, and include adversarial tests. Do not blindly revoke EXECUTE and break the application. |

Additional controls still requiring evidence:
- Table and column grants must be reviewed with all app call sites; RLS alone does not neutralize TRUNCATE or overly broad table privileges.
- Provider/admin policies must consistently require Super Admin + AAL2 for sensitive writes.
- Client-side audit inserts must not be treated as authoritative evidence unless actor and event data are derived and verified server-side.
- Private payment identifiers remain blocked until server-side encryption/key management, masking, access logging, rotation and recovery are selected and tested.

All inspected public tables had RLS enabled in the current catalog result. RLS enabled is not proof that policies and grants are correct.

---

## 5. Module-by-module completion matrix

Legend: **Implemented** = source/UI or database foundation exists; **Partial** = some workflow exists but material gaps remain; **Blocked** = dependency/security/schema gate prevents reliable use; **Not started** = no implementation evidenced; **Unverified** = cannot claim working without tests.

| Module | Status | Evidence / gap |
|---|---|---|
| Public website: Home/About/Services/Partners/Advertising | Implemented foundation | Pages exist; final legal copy, accessibility and browser QA remain. |
| Agent application / registration | Implemented foundation | Agent application and auth callback exist; live signup and verification tests not evidenced. |
| Agent dashboard | Partial | Profile, location, branding, presence, capital, guarantee, CFG Supply, referral, tracking and commission views exist; no payment-method manager. |
| Public agent directory | Blocked | Current frontend queries four columns absent from live directory schema and ignores query error. |
| Country representatives / offices | Partial | DB and Admin foundations exist; public visibility, admin workflow and audit provenance need end-to-end validation. |
| Customer registration | Implemented in code / Unverified at runtime | `/register` form exists; live auth, email confirmation and duplicate-account behavior not tested. |
| Customer dashboard | Partial | `/customer` and settings exist; some cards point to unavailable/incomplete workflows. Country/city are auth metadata, not normalized profile columns. |
| Role-based routing | Implemented in code / Unverified at runtime | Customer/agent/admin redirects use server-owned profile/agent records; test privilege escalation and stale sessions. |
| Help & Support customer form | Implemented in code / Unverified against live RLS | Uses existing `support_tickets`; insert success depends on live RLS and uniqueness. No current end-to-end test evidence. |
| Admin support queue | Partial | Status update UI exists; must verify Admin AAL2 and RLS for direct browser-client updates. Assignment ownership and customer notifications incomplete. |
| Agent Trust badges/history | Implemented in branch / DB verification pending | Tables, workflow and Admin UI exist; staging smoke and adversarial tests not run on current head. |
| Capital, float and guarantees | Implemented in branch / operational values pending | Declarations and documentary guarantee review exist; owner must configure currency-specific tiers; no funds collected. |
| CFG Supply activation gate | Implemented in branch / external proof manual | Minimum USD 50 equivalent verification workflow exists; no CFG API/database/wallet link. |
| Direct-agent referral commission | Implemented in branch / validation pending | One-level referral and immutable calculation records exist; remains non-payable and funded only from MFA company share. |
| Tracking-only transactions | Partial / DB safety locked | V1 safety constraints remain; customer creation and non-demo service workflow are not available as real transactions. |
| Disputes | Partial | Admin/agent foundations exist; customer ownership and RLS/browser tests need verification. |
| Escrow-ready metadata | Implemented as metadata only | No funds held or released; do not describe as live escrow. |
| Payment provider catalogue | Partial foundation | `payment_partners` and `partner_services` exist; full Admin catalogue approval UI and operational governance not evidenced. |
| Agent payment methods | Not started as a complete module | No dedicated method tables, events, agent UI or customer-safe verified-method selection. |
| Provider API integrations | Not started | No provider API route handlers or Supabase Edge Functions; current Edge Function inventory is empty. |
| Customer notifications | Not started | No complete notification store, delivery service or notification UI. |
| Agent-assigned service fulfilment | Blocked | Live `service_requests` constraints/RLS enforce demo_only=true. Needs separately approved tracking/service coordination redesign. |
| Image uploads | Partial | HTTPS logo URL supported; validated private Storage upload and policies not evidenced. |
| Mobile navigation | Implemented basic menu / QA pending | Header has responsive toggle and mobile nav; keyboard focus, Escape-to-close, focus return, screen-reader and mobile browser QA not evidenced. |
| CI / code quality | Unverified for current head | No GitHub Actions run returned for reviewed SHA. Historical passes apply to older SHAs only. |
| Backup / restore | Unverified | No verified restore point or restore drill evidence. |
| Production readiness | Not ready | Multiple release gates above remain open. |

---

## 6. Specific user-journey gaps and confirmed defects

### Public visitor
- Agent directory can silently show an empty state when its query fails due to missing live columns.
- Directory filtering currently covers agent/business name, country and city; service, language and supported network filtering is incomplete.
- Public country representative/office visibility needs final consent and role tests.

### Customer
- Customer can register and access a dashboard in source code, but live auth flow and RLS isolation have not been demonstrated.
- Country and city are held in Auth metadata, not normalized customer profile columns.
- Service Requests and Transaction Tracking are unavailable/inactive; the UI must not imply they are live.
- Customer dispute listing/ownership is not fully verified.
- Notifications are not implemented.
- Support form is present, but live insert, status visibility and admin response/notification cycle require end-to-end testing.

### Agent
- Agent has a broad dashboard but cannot manage verified payment methods.
- No provider-account verification or customer selection of an agent's verified method.
- Agent service fulfilment is constrained by legacy DEMO-only request schema.
- Agent profile/location/public directory sync is blocked by directory schema mismatch until reconciled.
- Evidence-file upload and secure document retention remain incomplete.

### Admin
- Agent Trust/Capital/Commission and CFG Supply review workspaces exist.
- No complete payment provider approval and per-country service management workflow.
- Support queue lacks full assignment/response/notification lifecycle.
- AAL2 must be enforced in DB policies/RPCs as well as page-level checks.
- Audit log provenance and immutability need adversarial tests.

---

## 7. API and integration inventory

The prior focused source inventory found:
- One Next.js route handler: `src/app/auth/callback/route.ts`.
- No `src/app/api/**/route.ts` provider endpoints in the reviewed branch tree.
- No `supabase/functions/**` Edge Functions in the branch; current live Supabase Edge Function inventory is empty.
- One actual server-action module: `src/app/admin/actions.ts`.
- Agent tracking UI is a client component, not a server action.
- `/partners` is informational; it is not a partner API.

Therefore the following are **not implemented/evidenced**:
- Provider API authentication and credentials vault.
- Signed provider webhooks/callback receiver.
- Provider transaction confirmation or settlement reconciliation.
- Idempotency and replay protection for provider events.
- Customer payment-method discovery endpoint.
- Provider status monitoring, operational alerts and failover.
- Actual payment execution, funds transfer, custody, escrow release or payout.

Do not create or advertise a live integration until the provider contract, security model, country scope and owner approval are documented.

---

## 8. Prioritized closure plan

### P0 — blockers before any migration or staging sign-off
1. Recover original missing migration SQL and complete object-by-object reconciliation.
2. Verify Supabase backup/PITR and perform restore drill.
3. Reconcile public directory columns/function/trigger with current live schema; fix UI query error handling.
4. Resolve the three Supabase security warnings through reviewed, separately approved actions.
5. Confirm live support-ticket RLS, Admin AAL2 and customer ownership.
6. Review all direct browser-client writes and table/column grants; do not use blanket revokes.
7. Run typecheck, lint, build and SQL static validation against the exact current commit.

### P1 — finish core platform workflows
1. Complete customer profile data model and account settings.
2. Complete support ticket assignment, response, notifications and escalation.
3. Design service coordination independently of DEMO-only legacy tables; preserve no-money-movement boundary.
4. Complete Admin provider catalogue approval and country/service controls.
5. Implement metadata-only agent payment methods and a safe customer projection after schema/security approval.
6. Complete directory filters, consent, public fields and mobile accessibility.
7. Add image/document upload with private Storage policies and validation.

### P2 — controlled external integrations
1. One provider/country sandbox at a time.
2. Signed webhook and idempotency design.
3. Provider reconciliation and failure monitoring.
4. Private account identifiers only after encryption/KMS approval and tests.
5. Production integrations only after legal, provider, security, operational and owner approvals.

---

## 9. Test evidence ledger

| Test | Current evidence |
|---|---|
| TypeScript | Historical pass on older commit only; not verified for reviewed head. |
| ESLint | Historical pass on older commit only; not verified for reviewed head. |
| Next.js production build | Historical pass on older commit only; not verified for reviewed head. |
| SQL migration static validation | CI workflow contains parser/safety checks; no current PR workflow run returned for reviewed head. |
| Database SQL smoke test | Script exists; not evidenced as run against isolated migrated staging DB. |
| RLS adversarial tests | Not run / no evidence. |
| Concurrent assignment/exposure tests | Not run / no evidence. |
| Browser customer/agent/admin journeys | Not run / no evidence. |
| Android/mobile accessibility | Not run / no evidence. |
| Backup/restore | Not run / unverified. |
| Provider sandbox tests | Not applicable yet; no integration endpoints. |

Do not reuse an older successful run as proof for the current head. Attach run IDs and commit SHA for every future passed test.

---

## 10. Safety invariants that must remain locked

- `simulation_only = true`
- `funds_held = false`
- `release_executed = false`
- Commission `payable = false)
- No MFA Coin or wallet.
- No CFG database, wallet, treasury or ledger connection.
- No JAKAY PESA/JKG database or ledger connection.
- No real customer deposits, withdrawals, payment execution, custody, escrow holding/release or payouts.
- No false provider success, fake transaction or fabricated receipt.
- No production deployment, main merge, live migration or destructive cleanup without separate owner approval.

---

## 11. Final assessment

**Current maturity:** Substantial feature-branch foundation; several workflows partially implemented; critical schema, security and validation gates remain.

**Ready for developer handoff?** Yes — as an audit-led completion task, with this gap register and the Master Completion & Developer Handoff Blueprint. The receiving developer must not treat the system as production-ready.

**Ready for production?** No.

**Next recommended execution order:** P0 read-only reconciliation and test evidence first; then fix confirmed code defects on the existing feature branch; then implement P1 workflows. Keep database migrations, merge and deployment behind separate owner approval.
