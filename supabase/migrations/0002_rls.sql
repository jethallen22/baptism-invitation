-- 0002_rls.sql — grants and Row Level Security
-- Model: anon may read only non-private tables; everything private is admin-only.
-- Guests reach their own invitation only through the SECURITY DEFINER RPCs in 0003.

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- Private helpers: callable only where needed.
revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;
-- Column defaults run as the inserting role (admins insert invitations).
grant execute on function private.generate_token(), private.generate_code(),
  private.random_code(int), private.generate_reference(text) to authenticated;
revoke all on private.rate_limits from public, anon, authenticated;

-- Explicit table grants (do not rely on project-level defaults).
revoke all on all tables in schema public from anon, authenticated;
grant select on public.event_settings, public.gift_items, public.payment_options,
  public.photobooth_photos to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

alter table public.event_settings enable row level security;
alter table public.guest_invitations enable row level security;
alter table public.guest_rsvps enable row level security;
alter table public.godparent_invitations enable row level security;
alter table public.godparent_rsvps enable row level security;
alter table public.photobooth_photos enable row level security;
alter table public.gift_items enable row level security;
alter table public.gift_contributions enable row level security;
alter table public.payment_options enable row level security;
alter table public.admins enable row level security;

-- event_settings: public read, admin update
create policy "event settings are public" on public.event_settings
  for select to anon, authenticated using (true);
create policy "admins update event settings" on public.event_settings
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins insert event settings" on public.event_settings
  for insert to authenticated with check ((select private.is_admin()));

-- admin-only tables
create policy "admins manage guest invitations" on public.guest_invitations
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins manage guest rsvps" on public.guest_rsvps
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins manage godparent invitations" on public.godparent_invitations
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins manage godparent rsvps" on public.godparent_rsvps
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins manage gift contributions" on public.gift_contributions
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- photobooth: approved photos public, admins see and manage all
create policy "approved photos are public" on public.photobooth_photos
  for select to anon, authenticated using (is_approved);
create policy "admins manage photos" on public.photobooth_photos
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- gifts: public read, admin write
create policy "gift items are public" on public.gift_items
  for select to anon, authenticated using (true);
create policy "admins manage gift items" on public.gift_items
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- payment options: active ones public, admin manage all
create policy "active payment options are public" on public.payment_options
  for select to anon, authenticated using (is_active);
create policy "admins manage payment options" on public.payment_options
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- admins: a signed-in user may see only their own row (used by the dashboard guard).
-- No insert/update/delete policy: admins are added in the SQL editor only.
create policy "users see own admin row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));
