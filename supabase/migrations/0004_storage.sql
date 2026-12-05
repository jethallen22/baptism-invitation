-- 0004_storage.sql — buckets and storage policies
-- photobooth: PRIVATE. Guests may only create new files under uploads/<uuid>.<ext>;
--             anyone may read a file only once its row is approved (gallery uses signed URLs);
--             only admins may list, replace or delete.
-- gift-images, site-assets: public read via public URL, admin-only writes.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photobooth', 'photobooth', false, 8388608, array['image/jpeg', 'image/png', 'image/webp']),
  ('gift-images', 'gift-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('site-assets', 'site-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "guests upload photobooth photos" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'photobooth'
    and name ~ '^uploads/[0-9a-f-]{36}\.(jpg|png|webp)$'
  );

create policy "approved photobooth photos are readable" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'photobooth'
    and exists (
      select 1 from public.photobooth_photos p
      where p.storage_path = storage.objects.name and p.is_approved
    )
  );

create policy "admins manage photobooth photos" on storage.objects
  for all to authenticated
  using (bucket_id = 'photobooth' and (select private.is_admin()))
  with check (bucket_id = 'photobooth' and (select private.is_admin()));

create policy "admins manage public assets" on storage.objects
  for all to authenticated
  using (bucket_id in ('gift-images', 'site-assets') and (select private.is_admin()))
  with check (bucket_id in ('gift-images', 'site-assets') and (select private.is_admin()));
