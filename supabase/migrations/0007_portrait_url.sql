-- Lets admins upload the celebrant portrait (stored in the public site-assets bucket).
-- event_settings is already public-read / admin-update, so no policy changes are needed.
alter table public.event_settings add column if not exists portrait_url text;

notify pgrst, 'reload schema';
