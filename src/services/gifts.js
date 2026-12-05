import { supabase } from '../lib/supabase'

export async function listGifts({ limit } = {}) {
  let query = supabase.from('gift_items').select('*').order('sort_order').order('created_at')
  if (limit) query = query.eq('gift_status', 'available').limit(limit)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function listPaymentOptions() {
  const { data, error } = await supabase
    .from('payment_options')
    .select('id, payment_method, account_name, qr_image_url, instructions')
    .order('sort_order')
  if (error) throw error
  return data
}

export async function submitGiftContribution({ guestName, giftItemId, message }) {
  const { error } = await supabase.rpc('submit_gift_contribution', {
    p_guest_name: guestName,
    p_gift_item_id: giftItemId || null,
    p_message: message || null,
  })
  if (error) throw error
}
