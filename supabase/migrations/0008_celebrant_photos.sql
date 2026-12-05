-- Photos of the celebrant for the homepage gallery, managed in Admin → Gallery.
-- Images live in the public site-assets bucket; anyone can read the list, only admins can change it.
begin;

create table if not exists public.celebrant_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null check (image_url ~ '^(https?://|/)'),
  alt_text text check (char_length(alt_text) <= 200),
  caption text check (char_length(caption) <= 80),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists celebrant_photos_sort_idx on public.celebrant_photos (sort_order, created_at);

revoke all on public.celebrant_photos from anon, authenticated;
grant select on public.celebrant_photos to anon;
grant select, insert, update, delete on public.celebrant_photos to authenticated;

alter table public.celebrant_photos enable row level security;

drop policy if exists "celebrant photos are public" on public.celebrant_photos;
create policy "celebrant photos are public" on public.celebrant_photos
  for select to anon, authenticated using (true);
drop policy if exists "admins manage celebrant photos" on public.celebrant_photos;
create policy "admins manage celebrant photos" on public.celebrant_photos
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

commit;

notify pgrst, 'reload schema';
