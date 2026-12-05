-- 0003_functions.sql — public RPCs for guests (SECURITY DEFINER, validated, rate-limited)
-- These are the ONLY way anon users touch invitation data. Each returns just the
-- caller's own invitation, identified by its unguessable token or code.

-- ── Rate limiting ──────────────────────────────────────────────────────────
-- Fixed window per client IP + action. PostgREST maps SQLSTATE PT429 to HTTP 429.
create or replace function private.check_rate_limit(p_action text, p_max int, p_window_seconds int)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := coalesce(nullif(trim(split_part(v_headers ->> 'x-forwarded-for', ',', 1)), ''), 'unknown');
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_count int;
begin
  insert into private.rate_limits as r (key, window_start, count)
  values (p_action || ':' || v_ip, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;

  if random() < 0.02 then
    delete from private.rate_limits where window_start < now() - interval '1 day';
  end if;

  if v_count > p_max then
    raise exception 'Too many requests. Please wait a few minutes and try again.' using errcode = 'PT429';
  end if;
end;
$$;

-- ── Validation helpers ─────────────────────────────────────────────────────
create or replace function private.clean_text(p_value text, p_max int)
returns text
language sql
immutable
set search_path = ''
as $$ select nullif(left(trim(regexp_replace(coalesce(p_value, ''), '[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g')), p_max), ''); $$;

create or replace function private.require_text(p_value text, p_max int, p_label text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare v text := private.clean_text(p_value, p_max + 1);
begin
  if v is null then raise exception '% is required.', p_label using errcode = '22023'; end if;
  if char_length(v) > p_max then raise exception '% is too long.', p_label using errcode = '22023'; end if;
  return v;
end;
$$;

create or replace function private.require_email(p_value text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare v text := lower(private.require_text(p_value, 254, 'Email address'));
begin
  if v !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Please enter a valid email address.' using errcode = '22023';
  end if;
  return v;
end;
$$;

create or replace function private.require_phone(p_value text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare v text := private.require_text(p_value, 32, 'Contact number');
begin
  if v !~ '^\+?[0-9()\-\s.]{7,32}$' then
    raise exception 'Please enter a valid contact number.' using errcode = '22023';
  end if;
  return v;
end;
$$;

-- Invitation keys: a 43-char token, or an 8-char code typed with or without a dash.
create or replace function private.normalize_code(p_key text)
returns text
language sql
immutable
set search_path = ''
as $$ select upper(regexp_replace(coalesce(p_key, ''), '[^A-Za-z0-9]', '', 'g')); $$;

revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.generate_token(), private.generate_code(),
  private.random_code(int), private.generate_reference(text) to authenticated;

-- ── Guest invitation ───────────────────────────────────────────────────────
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
      'dietary_restrictions', v_rsvp.dietary_restrictions,
      'message', v_rsvp.message,
      'reference_number', v_rsvp.reference_number,
      'submitted_at', v_rsvp.submitted_at,
      'updated_at', v_rsvp.updated_at
    ) end
  );
end;
$$;

create or replace function public.submit_guest_rsvp(
  p_token text,
  p_full_name text,
  p_email text,
  p_contact_number text,
  p_attendance_status text,
  p_attendee_count int,
  p_additional_guest_names text[],
  p_dietary_restrictions text,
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
    additional_guest_names, dietary_restrictions, message
  ) values (
    v_inv.id, v_name, p_attendance_status, v_count, v_guests,
    case when p_attendance_status = 'attending' then private.clean_text(p_dietary_restrictions, 300) end,
    private.clean_text(p_message, 1000)
  )
  on conflict (invitation_id) do update set
    respondent_name = excluded.respondent_name,
    attendance_status = excluded.attendance_status,
    attendee_count = excluded.attendee_count,
    additional_guest_names = excluded.additional_guest_names,
    dietary_restrictions = excluded.dietary_restrictions,
    message = excluded.message
  returning r.reference_number into v_ref;

  update public.guest_invitations
  set email = v_email, contact_number = v_phone, invitation_status = p_attendance_status
  where id = v_inv.id;

  return json_build_object('reference_number', v_ref, 'status', p_attendance_status, 'attendee_count', v_count);
end;
$$;

-- ── Godparent invitation ───────────────────────────────────────────────────
create or replace function public.get_godparent_invitation(p_key text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv public.godparent_invitations;
  v_rsvp public.godparent_rsvps;
begin
  perform private.check_rate_limit('lookup', 40, 600);
  if p_key is null or char_length(p_key) not between 6 and 64 then
    return null;
  end if;

  select * into v_inv from public.godparent_invitations
  where token = p_key or invitation_code = private.normalize_code(p_key)
  limit 1;
  if not found then
    return null;
  end if;

  select * into v_rsvp from public.godparent_rsvps where invitation_id = v_inv.id;

  return json_build_object(
    'token', v_inv.token,
    'godparent_name', v_inv.godparent_name,
    'personal_message', v_inv.personal_message,
    'email', v_inv.email,
    'contact_number', v_inv.contact_number,
    'status', v_inv.invitation_status,
    'rsvp', case when v_rsvp.id is null then null else json_build_object(
      'respondent_name', v_rsvp.respondent_name,
      'response_status', v_rsvp.response_status,
      'message', v_rsvp.message,
      'reference_number', v_rsvp.reference_number,
      'submitted_at', v_rsvp.submitted_at,
      'updated_at', v_rsvp.updated_at
    ) end
  );
end;
$$;

create or replace function public.submit_godparent_rsvp(
  p_token text,
  p_full_name text,
  p_email text,
  p_contact_number text,
  p_response_status text,
  p_message text
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv public.godparent_invitations;
  v_name text;
  v_email text;
  v_phone text;
  v_ref text;
begin
  perform private.check_rate_limit('rsvp', 20, 600);

  select * into v_inv from public.godparent_invitations where token = p_token;
  if not found then
    raise exception 'This invitation link is not valid.' using errcode = 'P0002';
  end if;

  v_name := private.require_text(p_full_name, 120, 'Full name');
  v_email := private.require_email(p_email);
  v_phone := private.require_phone(p_contact_number);

  if p_response_status not in ('accepted', 'declined') then
    raise exception 'Please choose a response.' using errcode = '22023';
  end if;

  insert into public.godparent_rsvps as r (invitation_id, respondent_name, response_status, message)
  values (v_inv.id, v_name, p_response_status, private.clean_text(p_message, 1000))
  on conflict (invitation_id) do update set
    respondent_name = excluded.respondent_name,
    response_status = excluded.response_status,
    message = excluded.message
  returning r.reference_number into v_ref;

  update public.godparent_invitations
  set email = v_email, contact_number = v_phone, invitation_status = p_response_status
  where id = v_inv.id;

  return json_build_object('reference_number', v_ref, 'status', p_response_status);
end;
$$;

-- Names/portraits for the homepage. No contact data, no declined godparents.
create or replace function public.get_public_godparents()
returns table (godparent_name text, portrait_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select godparent_name, portrait_url
  from public.godparent_invitations
  where show_on_site and invitation_status <> 'declined'
  order by created_at;
$$;

-- ── Gifts ──────────────────────────────────────────────────────────────────
create or replace function public.submit_gift_contribution(
  p_guest_name text,
  p_gift_item_id uuid,
  p_message text
)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  perform private.check_rate_limit('gift', 10, 600);
  v_name := private.require_text(p_guest_name, 120, 'Your name');

  if p_gift_item_id is not null then
    perform 1 from public.gift_items where id = p_gift_item_id for update;
    if not found then
      raise exception 'That gift is no longer on the list.' using errcode = 'P0002';
    end if;
    update public.gift_items set gift_status = 'reserved'
    where id = p_gift_item_id and gift_status = 'available';
  end if;

  insert into public.gift_contributions (guest_name, gift_item_id, message)
  values (v_name, p_gift_item_id, private.clean_text(p_message, 1000));

  return json_build_object('ok', true);
end;
$$;

-- ── Photobooth ─────────────────────────────────────────────────────────────
-- Called after the browser uploads to storage (bucket "photobooth", path uploads/<uuid>.<ext>).
create or replace function public.register_photo(p_guest_name text, p_storage_path text)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_approved boolean;
  v_id uuid;
begin
  perform private.check_rate_limit('photo', 30, 600);

  if p_storage_path is null or p_storage_path !~ '^uploads/[0-9a-f-]{36}\.(jpg|png|webp)$' then
    raise exception 'Invalid photo path.' using errcode = '22023';
  end if;
  perform 1 from storage.objects where bucket_id = 'photobooth' and name = p_storage_path;
  if not found then
    raise exception 'Photo upload not found.' using errcode = 'P0002';
  end if;

  select coalesce((select photo_auto_approve from public.event_settings where id = 1), true) into v_approved;

  insert into public.photobooth_photos (guest_name, storage_path, is_approved)
  values (private.clean_text(p_guest_name, 80), p_storage_path, v_approved)
  on conflict (storage_path) do nothing
  returning id into v_id;

  return json_build_object('id', v_id, 'is_approved', v_approved);
end;
$$;

-- Lock down execution: Postgres grants EXECUTE to PUBLIC by default.
revoke all on function public.get_guest_invitation(text) from public;
revoke all on function public.submit_guest_rsvp(text, text, text, text, text, int, text[], text, text) from public;
revoke all on function public.get_godparent_invitation(text) from public;
revoke all on function public.submit_godparent_rsvp(text, text, text, text, text, text) from public;
revoke all on function public.get_public_godparents() from public;
revoke all on function public.submit_gift_contribution(text, uuid, text) from public;
revoke all on function public.register_photo(text, text) from public;

grant execute on function public.get_guest_invitation(text) to anon, authenticated;
grant execute on function public.submit_guest_rsvp(text, text, text, text, text, int, text[], text, text) to anon, authenticated;
grant execute on function public.get_godparent_invitation(text) to anon, authenticated;
grant execute on function public.submit_godparent_rsvp(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.get_public_godparents() to anon, authenticated;
grant execute on function public.submit_gift_contribution(text, uuid, text) to anon, authenticated;
grant execute on function public.register_photo(text, text) to anon, authenticated;
