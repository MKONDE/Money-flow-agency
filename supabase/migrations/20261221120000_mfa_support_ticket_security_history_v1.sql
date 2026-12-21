-- MFA support ticket security and immutable history V1.
-- Additive branch migration only. Do not apply to a live database without a reviewed
-- backup/restore point and an explicitly approved migration window.
-- This migration does not enable payment, custody, escrow or money movement.

begin;

-- Keep existing support_tickets rows and identifiers. The column already exists in
-- the foundation migration; ADD IF NOT EXISTS makes this safe for branch replay.
alter table public.support_tickets
  add column if not exists assigned_to uuid references auth.users(id) on delete set null;

create index if not exists support_tickets_assigned_to_status_idx
  on public.support_tickets(assigned_to, status, created_at desc);

create table if not exists public.support_ticket_events (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.support_tickets(id) on delete restrict,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('created','status_changed','assigned','status_and_assignment_changed')),
  old_status text,
  new_status text,
  old_assigned_to uuid,
  new_assigned_to uuid,
  created_at timestamptz not null default now()
);

create index if not exists support_ticket_events_ticket_created_idx
  on public.support_ticket_events(ticket_id, created_at asc);

alter table public.support_ticket_events enable row level security;

-- Remove broad table-level write grants from the original foundation migration.
-- Customer inserts are restricted to the four permitted fields.
revoke insert, update, delete, truncate, references, trigger
  on public.support_tickets from anon, authenticated;
grant select on public.support_tickets to authenticated;
grant insert (reference_code, requester_id, subject, description)
  on public.support_tickets to authenticated;
grant update (status, assigned_to)
  on public.support_tickets to authenticated;

drop policy if exists tickets_requester_read on public.support_tickets;
drop policy if exists tickets_requester_insert on public.support_tickets;
drop policy if exists tickets_admin_update on public.support_tickets;
drop policy if exists support_tickets_customer_read_v1 on public.support_tickets;
drop policy if exists support_tickets_agent_assigned_read_v1 on public.support_tickets;
drop policy if exists support_tickets_admin_read_aal2_v1 on public.support_tickets;
drop policy if exists support_tickets_customer_insert_v1 on public.support_tickets;
drop policy if exists support_tickets_admin_update_aal2_v1 on public.support_tickets;

create policy support_tickets_customer_read_v1 on public.support_tickets
for select to authenticated
using (requester_id = (select auth.uid()));

create policy support_tickets_agent_assigned_read_v1 on public.support_tickets
for select to authenticated
using (
  assigned_to = (select auth.uid())
  and exists (
    select 1 from public.agent_profiles ap
    where ap.user_id = (select auth.uid()) and ap.status = 'verified'
  )
);

create policy support_tickets_admin_read_aal2_v1 on public.support_tickets
for select to authenticated
using (
  (select private.current_mfa_role()) = 'super_admin'
  and (select auth.jwt()->>'aal') = 'aal2'
);

create policy support_tickets_customer_insert_v1 on public.support_tickets
for insert to authenticated
with check (
  requester_id = (select auth.uid())
  and status = 'new'
  and assigned_to is null
  and partner_id is null
);

create policy support_tickets_admin_update_aal2_v1 on public.support_tickets
for update to authenticated
using (
  (select private.current_mfa_role()) = 'super_admin'
  and (select auth.jwt()->>'aal') = 'aal2'
)
with check (
  (select private.current_mfa_role()) = 'super_admin'
  and (select auth.jwt()->>'aal') = 'aal2'
);

-- Enforce the same controls at the database boundary, including direct API calls.
create or replace function private.mfa_guard_support_ticket_write_v1()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin boolean :=
    (select private.current_mfa_role()) = 'super_admin'
    and (select auth.jwt()->>'aal') = 'aal2';
begin
  if tg_op = 'INSERT' then
    if auth.uid() is null
       or new.requester_id is distinct from auth.uid()
       or new.status is distinct from 'new'
       or new.assigned_to is not null
       or new.partner_id is not null then
      raise exception 'Customer may create only an unassigned new support ticket for their own account'
        using errcode = '42501';
    end if;
    return new;
  end if;

  if not v_admin then
    raise exception 'Super Admin AAL2 is required to update support tickets'
      using errcode = '42501';
  end if;

  if (to_jsonb(new) - 'status' - 'assigned_to' - 'updated_at')
     is distinct from
     (to_jsonb(old) - 'status' - 'assigned_to' - 'updated_at') then
    raise exception 'Only support status and assignment may be changed'
      using errcode = '42501';
  end if;

  if new.assigned_to is not null and not exists (
    select 1 from public.agent_profiles ap
    where ap.user_id = new.assigned_to and ap.status = 'verified'
  ) then
    raise exception 'Support can only be assigned to a verified MFA agent'
      using errcode = '22023';
  end if;

  if new.status is distinct from old.status and not (
    (old.status = 'new' and new.status in ('assigned','in_progress','closed'))
    or (old.status = 'assigned' and new.status in ('in_progress','resolved','closed'))
    or (old.status = 'in_progress' and new.status in ('resolved','closed'))
    or (old.status = 'resolved' and new.status = 'closed')
  ) then
    raise exception 'Invalid support ticket status transition'
      using errcode = '22023';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.mfa_guard_support_ticket_write_v1() from public, anon, authenticated;

drop trigger if exists mfa_guard_support_ticket_write_v1 on public.support_tickets;
create trigger mfa_guard_support_ticket_write_v1
before insert or update on public.support_tickets
for each row execute function private.mfa_guard_support_ticket_write_v1();

-- SECURITY DEFINER is limited to this trigger path; clients receive no execute grant.
create or replace function private.mfa_record_support_ticket_event_v1()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_type text;
begin
  if tg_op = 'INSERT' then
    insert into public.support_ticket_events
      (ticket_id, actor_id, event_type, new_status, new_assigned_to)
    values
      (new.id, auth.uid(), 'created', new.status, new.assigned_to);
    return new;
  end if;

  if new.status is distinct from old.status
     and new.assigned_to is distinct from old.assigned_to then
    v_type := 'status_and_assignment_changed';
  elsif new.status is distinct from old.status then
    v_type := 'status_changed';
  elsif new.assigned_to is distinct from old.assigned_to then
    v_type := 'assigned';
  else
    return new;
  end if;

  insert into public.support_ticket_events
    (ticket_id, actor_id, event_type, old_status, new_status, old_assigned_to, new_assigned_to)
  values
    (new.id, auth.uid(), v_type, old.status, new.status, old.assigned_to, new.assigned_to);

  return new;
end;
$$;

revoke all on function private.mfa_record_support_ticket_event_v1() from public, anon, authenticated;

drop trigger if exists mfa_record_support_ticket_event_v1 on public.support_tickets;
create trigger mfa_record_support_ticket_event_v1
after insert or update on public.support_tickets
for each row execute function private.mfa_record_support_ticket_event_v1();

-- Event history is append-only from the API perspective. Only the trigger writes it.
revoke all on public.support_ticket_events from public, anon, authenticated;
grant select on public.support_ticket_events to authenticated;

drop policy if exists support_ticket_events_participant_read_v1 on public.support_ticket_events;
create policy support_ticket_events_participant_read_v1 on public.support_ticket_events
for select to authenticated
using (
  exists (
    select 1 from public.support_tickets st
    where st.id = support_ticket_events.ticket_id
      and (
        st.requester_id = (select auth.uid())
        or (
          st.assigned_to = (select auth.uid())
          and exists (
            select 1 from public.agent_profiles ap
            where ap.user_id = (select auth.uid()) and ap.status = 'verified'
          )
        )
        or (
          (select private.current_mfa_role()) = 'super_admin'
          and (select auth.jwt()->>'aal') = 'aal2'
        )
      )
  )
);

commit;
