-- MFA AAL2 privileged-access policy remediation draft.
-- DOCUMENTATION / TEST FIXTURE ONLY. This file is deliberately outside supabase/migrations.
-- Do not apply to any live project until migration history, backup/PITR and owner approval are verified.
-- Every Admin-only branch requires BOTH AAL2 and the Super Admin profile role.
-- Participant, owner, published and approved branches are preserved.

-- agent_profiles: owner remains able to read own row; Admin branch requires AAL2.
drop policy if exists agent_profiles_admin_or_owner_read on public.agent_profiles;
create policy agent_profiles_admin_or_owner_read on public.agent_profiles
for select to authenticated
using (
  user_id = (select auth.uid())
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

-- agent_service_listings: only AAL2 Super Admin may administer all rows.
drop policy if exists agent_listings_admin_all on public.agent_service_listings;
create policy agent_listings_admin_all on public.agent_service_listings
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

-- Published listings and owner access remain; only the Admin override gains AAL2.
drop policy if exists agent_listings_read_published on public.agent_service_listings;
create policy agent_listings_read_published on public.agent_service_listings
for select to authenticated
using (
  (is_published = true and review_status = 'approved')
  or exists (
    select 1 from public.agent_profiles ap
    where ap.id = agent_service_listings.agent_id
      and ap.user_id = (select auth.uid())
  )
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

drop policy if exists verification_admin_insert on public.agent_verification_events;
create policy verification_admin_insert on public.agent_verification_events
for insert to authenticated
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists verification_admin_read on public.agent_verification_events;
create policy verification_admin_read on public.agent_verification_events
for select to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists audit_admin_read on public.audit_logs;
create policy audit_admin_read on public.audit_logs
for select to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists partners_admin_all on public.business_partners;
create policy partners_admin_all on public.business_partners
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists confirmations_admin_all on public.partner_confirmations;
create policy confirmations_admin_all on public.partner_confirmations
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

-- Requester and assigned-agent visibility is retained; Admin visibility requires AAL2.
drop policy if exists confirmations_participant_read on public.partner_confirmations;
create policy confirmations_participant_read on public.partner_confirmations
for select to authenticated
using (
  exists (
    select 1 from public.service_requests sr
    where sr.id = partner_confirmations.request_id
      and (
        sr.requester_id = (select auth.uid())
        or exists (
          select 1 from public.agent_profiles ap
          where ap.id = sr.assigned_agent_id
            and ap.user_id = (select auth.uid())
        )
        or (
          (select auth.jwt() ->> 'aal') = 'aal2'
          and (select private.current_mfa_role()) = 'super_admin'
        )
      )
  )
);

drop policy if exists partner_services_admin_all on public.partner_services;
create policy partner_services_admin_all on public.partner_services
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists partner_services_read_enabled on public.partner_services;
create policy partner_services_read_enabled on public.partner_services
for select to authenticated
using (
  enabled = true
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

drop policy if exists payment_partners_admin_all on public.payment_partners;
create policy payment_partners_admin_all on public.payment_partners
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists payment_partners_read_approved on public.payment_partners;
create policy payment_partners_read_approved on public.payment_partners
for select to authenticated
using (
  approval_status = 'approved'
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

drop policy if exists receipts_admin_all on public.receipt_records;
create policy receipts_admin_all on public.receipt_records
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists receipts_participant_read on public.receipt_records;
create policy receipts_participant_read on public.receipt_records
for select to authenticated
using (
  exists (
    select 1 from public.service_requests sr
    where sr.id = receipt_records.request_id
      and (
        sr.requester_id = (select auth.uid())
        or exists (
          select 1 from public.agent_profiles ap
          where ap.id = sr.assigned_agent_id
            and ap.user_id = (select auth.uid())
        )
        or (
          (select auth.jwt() ->> 'aal') = 'aal2'
          and (select private.current_mfa_role()) = 'super_admin'
        )
      )
  )
);

drop policy if exists disputes_admin_update on public.service_disputes;
create policy disputes_admin_update on public.service_disputes
for update to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists disputes_participant_read on public.service_disputes;
create policy disputes_participant_read on public.service_disputes
for select to authenticated
using (
  opened_by = (select auth.uid())
  or exists (
    select 1
    from public.service_requests sr
    join public.agent_profiles ap on ap.id = sr.assigned_agent_id
    where sr.id = service_disputes.request_id
      and ap.user_id = (select auth.uid())
  )
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

drop policy if exists request_events_admin_all on public.service_request_events;
create policy request_events_admin_all on public.service_request_events
for all to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists request_events_visible_participants on public.service_request_events;
create policy request_events_visible_participants on public.service_request_events
for select to authenticated
using (
  exists (
    select 1 from public.service_requests sr
    where sr.id = service_request_events.request_id
      and (
        sr.requester_id = (select auth.uid())
        or exists (
          select 1 from public.agent_profiles ap
          where ap.id = sr.assigned_agent_id
            and ap.user_id = (select auth.uid())
        )
        or (
          (select auth.jwt() ->> 'aal') = 'aal2'
          and (select private.current_mfa_role()) = 'super_admin'
        )
      )
  )
);

drop policy if exists service_requests_admin_update on public.service_requests;
create policy service_requests_admin_update on public.service_requests
for update to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists service_requests_customer_read on public.service_requests;
create policy service_requests_customer_read on public.service_requests
for select to authenticated
using (
  requester_id = (select auth.uid())
  or exists (
    select 1 from public.agent_profiles ap
    where ap.id = service_requests.assigned_agent_id
      and ap.user_id = (select auth.uid())
  )
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

drop policy if exists tickets_admin_update on public.support_tickets;
create policy tickets_admin_update on public.support_tickets
for update to authenticated
using (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
)
with check (
  (select auth.jwt() ->> 'aal') = 'aal2'
  and (select private.current_mfa_role()) = 'super_admin'
);

drop policy if exists tickets_requester_read on public.support_tickets;
create policy tickets_requester_read on public.support_tickets
for select to authenticated
using (
  requester_id = (select auth.uid())
  or (
    (select auth.jwt() ->> 'aal') = 'aal2'
    and (select private.current_mfa_role()) = 'super_admin'
  )
);

-- Intentionally unchanged:
-- * agent_profiles_owner_update, agent_listings_owner_insert/update
-- * customer/agent INSERT event policies and customer dispute INSERT
-- * support_tickets requester INSERT
-- * demo_only=true request INSERT guard
-- * already-AAL2 country offices, representatives, locations and presence policies
-- * mfa_review_agent_application RPC (already checks AAL2 + super_admin)
-- * agent_update_service_request RPC (verified-agent/assignment/demo-only workflow)
