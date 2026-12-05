-- seed.sql — placeholder content. Edit everything later in Admin → Event Settings / Gifts / Payments.
-- Safe to re-run: event settings are upserted; sample rows are only added when tables are empty.

insert into public.event_settings (
  id, baby_name, baby_full_name, birth_date, event_title,
  baptism_date, baptism_time, church_name, church_address,
  reception_venue, reception_address, reception_time,
  event_description, parents_message, bible_verse, bible_verse_ref, dress_code, schedule
) values (
  1,
  'Elias',
  'Elias Matthew Reyes',
  '2026-08-12',
  'The Baptism of Elias',
  '2027-02-20',
  '10:00',
  'Sanctuary of St. Joseph',
  'Poblacion, Your City',
  'The Garden Pavilion',
  'Riverside District, Your City',
  '12:00',
  'With grateful hearts, we invite you to celebrate a special milestone in our little one''s life as he receives the sacrament of baptism.',
  'From the moment we first held you, our hearts have been full. As you begin your journey of faith, we pray you grow in kindness, courage and love — surrounded always by the people gathered here for you.',
  'The LORD bless thee, and keep thee: the LORD make his face shine upon thee, and be gracious unto thee.',
  'Numbers 6:24–25',
  'Garden semi-formal in soft neutrals — ivory, beige, sage or dusty blue. Comfortable shoes for the garden reception.',
  '[
    {"time": "09:30", "title": "Arrival & Welcome", "description": "Guests gather at the church."},
    {"time": "10:00", "title": "Baptism Ceremony", "description": "The sacrament of baptism."},
    {"time": "11:15", "title": "Family Portraits", "description": "Photos with family and godparents."},
    {"time": "12:00", "title": "Reception Lunch", "description": "Lunch at the garden pavilion."},
    {"time": "13:30", "title": "Cake & Photobooth", "description": "Dessert, toasts and memories."},
    {"time": "15:00", "title": "Farewell", "description": "Thank you for celebrating with us."}
  ]'::jsonb
)
on conflict (id) do nothing;

insert into public.gift_items (name, description, category, price, sort_order)
select * from (values
  ('Organic Swaddle Set', 'Soft muslin swaddles for naps and cuddles.', 'Baby Essentials', 1800.00, 1),
  ('Baby Carrier', 'An ergonomic carrier for walks together.', 'Baby Essentials', 4500.00, 2),
  ('Linen Romper Set', 'Breathable rompers, 6–12 months.', 'Clothing', 1500.00, 3),
  ('Wooden Stacking Rings', 'A classic first toy for little hands.', 'Toys & Learning', 900.00, 4),
  ('Children''s Bible Storybook', 'Illustrated stories to read together at bedtime.', 'Books', 1200.00, 5),
  ('Engraved Keepsake Box', 'For his baptism candle, shell and first mementos.', 'Keepsakes', 2200.00, 6)
) as v(name, description, category, price, sort_order)
where not exists (select 1 from public.gift_items);

insert into public.payment_options (payment_method, account_name, qr_image_url, instructions, sort_order)
select * from (values
  ('GCash', 'Account name to be provided', '/images/qr-placeholder.svg',
   'Scan the QR code in your GCash app and add your name in the message so we can thank you.', 1),
  ('Bank Transfer', 'Account name to be provided', '/images/qr-placeholder.svg',
   'Scan the QR code with your banking app. Please include your name in the transfer notes.', 2)
) as v(payment_method, account_name, qr_image_url, instructions, sort_order)
where not exists (select 1 from public.payment_options);

-- One sample invitation of each kind so the RSVP flows can be tested. Delete before sending real invites.
insert into public.guest_invitations (guest_name, max_attendees, notes)
select 'Sample Guest Family', 3, 'Sample — delete before launch'
where not exists (select 1 from public.guest_invitations);

insert into public.godparent_invitations (godparent_name, personal_message, show_on_site)
select 'Sample Godparent',
  'You have been part of our story for so long. We can think of no one better to walk beside our son as he grows in faith.',
  false
where not exists (select 1 from public.godparent_invitations);
