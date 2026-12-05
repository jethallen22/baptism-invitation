-- 0005_drop_dietary.sql — the RSVP form no longer asks for dietary restrictions.
-- Drops the column and recreates the two guest RPCs without it.
-- Deploy the matching frontend at the same time: the old one still calls the 9-argument RPC.

begin;

drop function if exists public.submit_guest_rsvp(text, text, text, text, text, int, text[], text, text);

alter table public.guest_rsvps drop column if exists dietary_restrictions;

create or replace function public.get_guest_invitation(p_key text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv public.guest_invitations;
  v_rsvp public.guest_rsvps;
begin
  perform private.check_rate_limit('lookup', 40, 600);
  if p_key is null or char_length(p_key) not between 6 and 64 then
    return null;
  end if;

  select * into v_inv from public.guest_invitations
  where token = p_key or invitation_code = private.normalize_code(p_key)
  limit 1;
  if not found then
    return null; -- never raise here: a raise would roll back the rate-limit counter
  end if;

  select * into v_rsvp from public.guest_rsvps where invitation_id = v_inv.id;

  return json_build_object(
    'token', v_inv.token,
    'guest_name', v_inv.guest_name,
    'email', v_inv.email,
    'contact_number', v_inv.contact_number,
    'max_attendees', v_inv.max_attendees,
    'status', v_inv.invitation_status,
    'rsvp', case when v_rsvp.id is null then null else json_build_object(
      'respondent_name', v_rsvp.respondent_name,
      'attendance_status', v_rsvp.attendance_status,
      'attendee_count', v_rsvp.attendee_count,
      'additional_guest_names', v_rsvp.additional_guest_names,
      'message', v_rsvp.message,
      'reference_number', v_rsvp.reference_number,
      'submitted_at', v_rsvp.submitted_at,
      'updated_at', v_rsvp.updated_at
    ) end
  );
end;
$$;

create function public.submit_guest_rsvp(
  p_token text,
  p_full_name text,
  p_email text,
  p_contact_number text,
  p_attendance_status text,
  p_attendee_count int,
  p_additional_guest_names text[],
  p_message text
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv public.guest_invitations;
  v_name text;
  v_email text;
  v_phone text;
  v_count int;
  v_guests text[] := '{}';
  v_guest text;
  v_ref text;
begin
  perform private.check_rate_limit('rsvp', 20, 600);

  select * into v_inv from public.guest_invitations where token = p_token;
  if not found then
    raise exception 'This invitation link is not valid.' using errcode = 'P0002';
  end if;

  v_name := private.require_text(p_full_name, 120, 'Full name');
  v_email := private.require_email(p_email);
  v_phone := private.require_phone(p_contact_number);

  if p_attendance_status not in ('attending', 'declined') then
    raise exception 'Please choose whether you can attend.' using errcode = '22023';
  end if;

  if p_attendance_status = 'attending' then
    v_count := coalesce(p_attendee_count, 0);
    if v_count < 1 or v_count > v_inv.max_attendees then
      raise exception 'Number of attendees must be between 1 and %.', v_inv.max_attendees using errcode = '22023';
    end if;
    foreach v_guest in array coalesce(p_additional_guest_names, '{}') loop
      v_guest := private.clean_text(v_guest, 120);
      if v_guest is not null then
        v_guests := v_guests || v_guest;
      end if;
    end loop;
    if cardinality(v_guests) <> v_count - 1 then
      raise exception 'Please list the names of your % additional guest(s).', v_count - 1 using errcode = '22023';
    end if;
  else
    v_count := 0;
  end if;

  insert into public.guest_rsvps as r (
    invitation_id, respondent_name, attendance_status, attendee_count,
    additional_guest_names, message
  ) values (
    v_inv.id, v_name, p_attendance_status, v_count, v_guests,
    private.clean_text(p_message, 1000)
  )
  on conflict (invitation_id) do update set
    respondent_name = excluded.respondent_name,
    attendance_status = excluded.attendance_status,
    attendee_count = excluded.attendee_count,
    additional_guest_names = excluded.additional_guest_names,
    message = excluded.message
  returning r.reference_number into v_ref;

  update public.guest_invitations
  set email = v_email, contact_number = v_phone, invitation_status = p_attendance_status
  where id = v_inv.id;

  return json_build_object('reference_number', v_ref, 'status', p_attendance_status, 'attendee_count', v_count);
end;
$$;

-- Postgres grants EXECUTE to PUBLIC on every new function; lock it down like 0003 does.
revoke all on function public.submit_guest_rsvp(text, text, text, text, text, int, text[], text) from public;
grant execute on function public.submit_guest_rsvp(text, text, text, text, text, int, text[], text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
