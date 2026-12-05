-- 0006_drop_gift_price.sql — gifts no longer carry a price anywhere in the app.
-- Deletes any prices already saved. Deploy the matching frontend at the same time:
-- the old admin form still sends a price when saving a gift.

alter table public.gift_items drop column if exists price;

notify pgrst, 'reload schema';
