\set ON_ERROR_STOP 1
-- grab sample token/code as superuser
select token as gtoken, invitation_code as gcode from public.guest_invitations limit 1 \gset
select token as ptoken from public.godparent_invitations limit 1 \gset
select id as giftid from public.gift_items order by sort_order limit 1 \gset

select set_config('t.g', :'gtoken', false);
set role anon;
select set_config('request.headers', '{"x-forwarded-for":"1.1.1.1"}', false);

-- anon cannot read private tables
do $$ begin
  begin perform * from public.guest_invitations; raise exception 'FAIL: anon read guest_invitations';
  exception when insufficient_privilege then raise notice 'ok: guest_invitations denied'; end;
  begin perform * from public.guest_rsvps; raise exception 'FAIL: anon read guest_rsvps';
  exception when insufficient_privilege then raise notice 'ok: guest_rsvps denied'; end;
  begin perform * from public.gift_contributions; raise exception 'FAIL';
  exception when insufficient_privilege then raise notice 'ok: gift_contributions denied'; end;
  begin insert into public.gift_items(name) values ('x'); raise exception 'FAIL: anon insert gift';
  exception when insufficient_privilege then raise notice 'ok: gift insert denied'; end;
  begin insert into public.celebrant_photos(image_url) values ('/x.jpg'); raise exception 'FAIL: anon insert celebrant photo';
  exception when insufficient_privilege then raise notice 'ok: celebrant photo insert denied'; end;
end $$;

-- public reads
select count(*) as events from public.event_settings;
select count(*) as gifts from public.gift_items;
select count(*) as payments from public.payment_options;
select count(*) as celebrant_photos from public.celebrant_photos;

-- lookups
select (public.get_guest_invitation('NOPE-NOPE')) is null as invalid_code_null;
select public.get_guest_invitation(:'gcode')->>'guest_name' as by_code;
select public.get_guest_invitation(lower(substr(:'gcode',1,4)) || '-' || lower(substr(:'gcode',5))) ->>'guest_name' as by_dashed_lower_code;

-- validation failures
do $$ begin
  begin perform public.submit_guest_rsvp(current_setting('t.g'), 'A', 'bad', '0917 000 0000', 'attending', 1, '{}', null);
    raise exception 'FAIL: bad email accepted';
  exception when sqlstate '22023' then raise notice 'ok: %', sqlerrm; end;
  begin perform public.submit_guest_rsvp(current_setting('t.g'), 'A', 'a@b.co', '0917 000 0000', 'attending', 5, '{}', null);
    raise exception 'FAIL: over max accepted';
  exception when sqlstate '22023' then raise notice 'ok: %', sqlerrm; end;
  begin perform public.submit_guest_rsvp(current_setting('t.g'), 'A', 'a@b.co', '0917 000 0000', 'attending', 2, '{}', null);
    raise exception 'FAIL: missing guest names accepted';
  exception when sqlstate '22023' then raise notice 'ok: %', sqlerrm; end;
  begin perform public.submit_guest_rsvp('wrongtoken', 'A', 'a@b.co', '0917 000 0000', 'declined', 0, '{}', null);
    raise exception 'FAIL: wrong token accepted';
  exception when sqlstate 'P0002' then raise notice 'ok: %', sqlerrm; end;
end $$;
-- happy path + update keeps same reference, no duplicate
select public.submit_guest_rsvp(:'gtoken', 'Ana Cruz', 'Ana@Example.com', '+63 917 000 0000', 'attending', 2, array['Ben Cruz'], 'See you!') ->> 'reference_number' as ref1 \gset
select public.submit_guest_rsvp(:'gtoken', 'Ana Cruz', 'ana@example.com', '+63 917 000 0000', 'declined', 0, '{}', 'Sorry') ->> 'reference_number' as ref2 \gset
select :'ref1' = :'ref2' as same_reference, :'ref1' ~ '^RSVP-[A-Z2-9]{6}$' as ref_format;
select public.get_guest_invitation(:'gtoken')->'rsvp'->>'attendance_status' as now_status;

-- godparent
select public.submit_godparent_rsvp(:'ptoken', 'Sam', 'sam@example.com', '09170000000', 'accepted', 'Honored') ->> 'reference_number' ~ '^GP-' as gp_ok;
select count(*) as public_godparents from public.get_public_godparents();

-- gift contribution reserves
select public.submit_gift_contribution('Ana', :'giftid', 'For Elias') ->> 'ok' as gift_ok;
select gift_status from public.gift_items where id = :'giftid';

-- photo: must exist in storage, path pattern enforced
do $$ begin
  begin perform public.register_photo('x', 'uploads/../../etc.jpg'); raise exception 'FAIL';
  exception when sqlstate '22023' then raise notice 'ok: bad path rejected'; end;
  begin perform public.register_photo('x', 'uploads/00000000-0000-0000-0000-000000000000.jpg'); raise exception 'FAIL';
  exception when sqlstate 'P0002' then raise notice 'ok: missing object rejected'; end;
end $$;
-- anon storage insert: good path ok, bad path denied
insert into storage.objects(bucket_id, name) values ('photobooth', 'uploads/11111111-1111-1111-1111-111111111111.jpg');
do $$ begin
  begin insert into storage.objects(bucket_id, name) values ('photobooth', 'evil/x.jpg'); raise exception 'FAIL';
  exception when insufficient_privilege then raise notice 'ok: bad storage path denied'; end;
  begin insert into storage.objects(bucket_id, name) values ('gift-images', 'x.jpg'); raise exception 'FAIL';
  exception when insufficient_privilege then raise notice 'ok: anon gift-images write denied'; end;
end $$;
select public.register_photo('Guest', 'uploads/11111111-1111-1111-1111-111111111111.jpg') ->> 'is_approved' as photo_approved;
select count(*) as visible_objects from storage.objects where bucket_id='photobooth';

-- rate limit: lookups 40 per 10 min from one IP
select set_config('request.headers', '{"x-forwarded-for":"9.9.9.9, 10.0.0.1"}', false);
do $$ declare i int; begin
  for i in 1..40 loop perform public.get_guest_invitation('ZZZZZZZZ'); end loop;
  begin perform public.get_guest_invitation('ZZZZZZZZ'); raise exception 'FAIL: no rate limit';
  exception when sqlstate 'PT429' then raise notice 'ok: rate limited after 40'; end;
end $$;
reset role;

-- admin path
insert into auth.users(id, email) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'admin@example.com'), ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'user@example.com');
insert into public.admins(user_id) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
set role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', false);
select count(*) as nonadmin_sees_invites from public.guest_invitations;
select count(*) as nonadmin_admin_rows from public.admins;
do $$ begin
  insert into public.celebrant_photos(image_url) values ('/x.jpg'); raise exception 'FAIL: non-admin insert celebrant photo';
  exception when insufficient_privilege then raise notice 'ok: non-admin celebrant photo insert denied';
end $$;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', false);
select count(*) as admin_sees_invites from public.guest_invitations;
insert into public.guest_invitations(guest_name) values ('Created by admin') returning length(token) as token_len, invitation_code;
update public.event_settings set baby_name = 'Elias' returning updated_at > created_at as updated_at_bumped;
select count(*) as admin_sees_all_photos from public.photobooth_photos;
insert into public.celebrant_photos(image_url, caption) values ('https://x.supabase.co/a.jpg', 'First smile') returning caption as admin_added_celebrant_photo;
do $$ begin
  insert into public.celebrant_photos(image_url) values ('javascript:alert(1)'); raise exception 'FAIL: bad image_url accepted';
  exception when check_violation then raise notice 'ok: bad celebrant image_url rejected';
end $$;
reset role;
