import { supabase } from '../lib/supabase'

// Photos of the celebrant for the homepage gallery, in display order.
export async function listCelebrantPhotos() {
  const { data, error } = await supabase.from('celebrant_photos').select('*').order('sort_order').order('created_at')
  if (error) throw error
  return data
}
