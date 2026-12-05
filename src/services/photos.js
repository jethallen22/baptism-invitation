import { supabase } from '../lib/supabase'

export const PHOTO_BUCKET = 'photobooth'
const SIGNED_URL_SECONDS = 60 * 60

export async function uploadPhoto(blob, guestName) {
  const path = `uploads/${crypto.randomUUID()}.jpg`
  const { error: uploadError } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (uploadError) throw uploadError

  const { data, error } = await supabase.rpc('register_photo', { p_guest_name: guestName || null, p_storage_path: path })
  if (error) throw error
  return { path, ...data }
}

export async function withSignedUrls(rows) {
  if (!rows.length) return []
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(rows.map((r) => r.storage_path), SIGNED_URL_SECONDS)
  if (error) throw error
  const byPath = new Map(data.map((d) => [d.path, d.signedUrl]))
  return rows.map((r) => ({ ...r, url: byPath.get(r.storage_path) })).filter((r) => r.url)
}

// RLS returns only approved photos to guests.
export async function listApprovedPhotos({ limit = 60 } = {}) {
  const { data, error } = await supabase
    .from('photobooth_photos')
    .select('id, guest_name, storage_path, created_at')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return withSignedUrls(data)
}
