-- 0001_schema.sql — tables, constraints, indexes, timestamps
-- Run in order: 0001 → 0002 → 0003 → 0004, then seed.sql.

create extension if not exists pgcrypto with schema extensions;

-- Internal helpers live in a schema that is NOT exposed through the Data API.
create schema if not exists private;

-- ── Helpers ────────────────────────────────────────────────────────────────

-- 256-bit URL-safe token for personal invitation links.
create or replace function private.generate_token()
returns text
language sql
volatile
security definer
set search_path = ''
as $$
  select rtrim(translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/', '-_'), '=');
$$;

-- Unambiguous alphabet (no 0/O/1/I). 32 symbols, so byte % 32 is unbiased.
create or replace function private.random_code(p_length int)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea := extensions.gen_random_bytes(p_length);
  v_out text := '';
begin
  for i in 0 .. p_length - 1 loop
    v_out := v_out || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
  end loop;
  return v_out;
end;
$$;

create or replace function private.generate_code()
returns text
language sql
volatile
set search_path = ''
as $$ select private.random_code(8); $$;

create or replace function private.generate_reference(p_prefix text)
returns text
language sql
volatile
set search_path = ''
as $$ select p_prefix || '-' || private.random_code(6); $$;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ── Event settings (single row) ────────────────────────────────────────────

create table public.event_settings (
  id smallint primary key default 1 check (id = 1),
  baby_name text not null check (char_length(baby_name) between 1 and 60),
  baby_full_name text not null check (char_length(baby_full_name) between 1 and 160),
  birth_date date,
  event_title text not null check (char_length(event_title) between 1 and 160),
  baptism_date date not null,
  baptism_time time,
  church_name text not null check (char_length(church_name) between 1 and 160),
  church_address text not null check (char_length(church_address) between 1 and 300),
  church_map_url text check (church_map_url is null or church_map_url ~ '^https?://'),
  reception_venue text check (char_length(reception_venue) <= 160),
  reception_address text check (char_length(reception_address) <= 300),
  reception_time time,
  reception_map_url text check (reception_map_url is null or reception_map_url ~ '^https?://'),
  event_description text check (char_length(event_description) <= 2000),
  parents_message text check (char_length(parents_message) <= 2000),
  bible_verse text check (char_length(bible_verse) <= 600),
  bible_verse_ref text check (char_length(bible_verse_ref) <= 80),
  dress_code text check (char_length(dress_code) <= 600),
  schedule jsonb not null default '[]'::jsonb check (jsonb_typeof(schedule) = 'array'),
  photo_auto_approve boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Guests ─────────────────────────────────────────────────────────────────

create table public.guest_invitations (
  id uuid primary key default gen_random_uuid(),
  token text not null unique default private.generate_token(),
  invitation_code text not null unique default private.generate_code(),
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  email text check (email is null or char_length(email) <= 254),
  contact_number text check (contact_number is null or char_length(contact_number) <= 32),
  max_attendees int not null default 2 check (max_attendees between 1 and 20),
  invitation_status text not null default 'pending'
    check (invitation_status in ('pending', 'attending', 'declined')),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index guest_invitations_status_idx on public.guest_invitations (invitation_status);

create table public.guest_rsvps (
  id uuid primary key default gen_random_uuid(),
  -- unique: one RSVP per invitation, so re-submitting updates instead of duplicating
  invitation_id uuid not null unique references public.guest_invitations (id) on delete cascade,
  respondent_name text not null check (char_length(respondent_name) between 1 and 120),
  attendance_status text not null check (attendance_status in ('attending', 'declined')),
  attendee_count int not null default 0 check (attendee_count between 0 and 20),
  additional_guest_names text[] not null default '{}' check (cardinality(additional_guest_names) <= 19),
  dietary_restrictions text check (char_length(dietary_restrictions) <= 300),
  message text check (char_length(message) <= 1000),
  reference_number text not null unique default private.generate_reference('RSVP'),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (attendance_status = 'attending' and attendee_count >= 1)
    or (attendance_status = 'declined' and attendee_count = 0)
  )
);

-- ── Godparents ─────────────────────────────────────────────────────────────

create table public.godparent_invitations (
  id uuid primary key default gen_random_uuid(),
  token text not null unique default private.generate_token(),
  invitation_code text not null unique default private.generate_code(),
  godparent_name text not null check (char_length(godparent_name) between 1 and 120),
  email text check (email is null or char_length(email) <= 254),
  contact_number text check (contact_number is null or char_length(contact_number) <= 32),
  personal_message text check (char_length(personal_message) <= 2000),
  portrait_url text check (portrait_url is null or portrait_url ~ '^(https?://|/)'),
  show_on_site boolean not null default true,
  invitation_status text not null default 'pending'
    check (invitation_status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index godparent_invitations_status_idx on public.godparent_invitations (invitation_status);

create table public.godparent_rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null unique references public.godparent_invitations (id) on delete cascade,
  respondent_name text not null check (char_length(respondent_name) between 1 and 120),
  response_status text not null check (response_status in ('accepted', 'declined')),
  message text check (char_length(message) <= 1000),
  reference_number text not null unique default private.generate_reference('GP'),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Photobooth ─────────────────────────────────────────────────────────────

create table public.photobooth_photos (
  id uuid primary key default gen_random_uuid(),
  guest_name text check (char_length(guest_name) <= 80),
  storage_path text not null unique check (storage_path ~ '^uploads/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index photobooth_photos_approved_idx on public.photobooth_photos (is_approved, created_at desc);

-- ── Gifts ──────────────────────────────────────────────────────────────────

create table public.gift_items (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  description text check (char_length(description) <= 600),
  category text not null default 'Baby Essentials'
    check (category in ('Baby Essentials', 'Clothing', 'Toys & Learning', 'Books', 'Keepsakes')),
  image_url text check (image_url is null or image_url ~ '^(https?://|/)'),
  product_url text check (product_url is null or product_url ~ '^https?://'),
  price numeric(10, 2) check (price is null or price >= 0),
  gift_status text not null default 'available'
    check (gift_status in ('available', 'reserved', 'fulfilled')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gift_items_status_idx on public.gift_items (gift_status);

create table public.gift_contributions (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 1 and 120),
  gift_item_id uuid references public.gift_items (id) on delete set null,
  message text check (char_length(message) <= 1000),
  contribution_status text not null default 'pledged'
    check (contribution_status in ('pledged', 'received')),
  created_at timestamptz not null default now()
);

create index gift_contributions_gift_item_idx on public.gift_contributions (gift_item_id);

create table public.payment_options (
  id uuid primary key default gen_random_uuid(),
  payment_method text not null check (char_length(payment_method) between 1 and 80),
  account_name text check (char_length(account_name) <= 120),
  qr_image_url text check (qr_image_url is null or qr_image_url ~ '^(https?://|/)'),
  instructions text check (char_length(instructions) <= 1000),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Admins & rate limiting ─────────────────────────────────────────────────

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table private.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count int not null default 0,
  primary key (key, window_start)
);

-- ── updated_at triggers ────────────────────────────────────────────────────

create trigger set_updated_at before update on public.event_settings
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.guest_invitations
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.guest_rsvps
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.godparent_invitations
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.godparent_rsvps
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.gift_items
  for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.payment_options
  for each row execute function private.set_updated_at();
